import {stores} from './stores.js';
import {ingredients,recipes,recipeById,defaults,cookingMethods} from './recipes.js';
export const money=cents=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(cents/100)+' RSD';
export function day(now=new Date()) {return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
export function currentPrice(o,today=day()) {
 const age=(Date.parse(today)-Date.parse(o.date))/86400000;
 if(!Number.isFinite(age)||age<0||age>2||!Number.isSafeInteger(o.regular)||o.regular<=0)return null;
 return Number.isSafeInteger(o.discount)&&o.discount>0&&o.discount<o.regular&&o.begin&&o.end&&o.begin<=today&&today<=o.end?o.discount:o.regular;
}
export function normalizeProfile(input={}){
 const p={...defaults,...input};
 const int=(v,a,b,d)=>Number.isFinite(Number(v))?Math.min(b,Math.max(a,Math.round(Number(v)))):d;
 p.adults=int(p.adults,1,6,2);p.children=int(p.children,0,6,0);p.days=int(p.days,1,7,7);p.budget=int(p.budget,500,100000,7000);p.maxMinutes=int(p.maxMinutes,15,60,45);
 p.diet=['any','vegetarian','vegan'].includes(p.diet)?p.diet:'any';
 p.allergens=Array.isArray(p.allergens)?p.allergens.filter(x=>['gluten','milk','egg','nuts','soy','fish'].includes(x)):[];
 p.excluded=Array.isArray(p.excluded)?[...new Set(p.excluded.filter(k=>Object.hasOwn(ingredients,k)))]:[];
 p.stores=Array.isArray(p.stores)?p.stores.filter(x=>stores.some(s=>s.id===x)):defaults.stores;
 p.meals=Array.isArray(p.meals)?['breakfast','lunch','dinner'].filter(x=>p.meals.includes(x)):defaults.meals;
 p.methods=Array.isArray(p.methods)?Object.keys(cookingMethods).filter(k=>p.methods.includes(k)):Object.keys(cookingMethods);
 p.shopping=p.shopping==='single'?'single':'multiple';
 p.pantry=Object.fromEntries(Object.entries(p.pantry||{}).filter(([k,v])=>ingredients[k]&&Number.isFinite(+v)&&+v>0).map(([k,v])=>[k,Math.min(100000,+v)]));
 return p;
}
export function allowed(r,p){
 return r.methods.every(m=>(p.methods||defaults.methods).includes(m))&&r.minutes<=p.maxMinutes&&Object.keys(r.items).every(k=>{
  const i=ingredients[k];return !(p.excluded||[]).includes(k)&&!i.allergens?.some(a=>p.allergens.includes(a))&&(p.diet==='any'||!i.animal)&&(p.diet!=='vegan'||(!i.vegetarian&&!i.allergens?.some(a=>['milk','egg'].includes(a))));
 });
}
export const portions=p=>p.adults+p.children*0.65;
export function demands(plan,p){
 const totals={};
 for(const slot of plan){const r=recipeById[slot.recipe];if(!r)continue;for(const [k,v] of Object.entries(r.items))totals[k]=(totals[k]||0)+Math.ceil(v*portions(p));}
 return Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,Math.ceil(v)]));
}
export function createPricer(catalog,p,today=day()){
 const byIngredient={};
 for(const o of catalog.offers||[]){const price=currentPrice(o,today);if(!p.stores.includes(o.source)||price===null||!ingredients[o.ingredient]||!Number.isFinite(o.amount)||o.amount<=0)continue;
  (byIngredient[o.ingredient]||=[]).push({...o,price,storeKey:o.source+'|'+o.format});
 }
 const stores=[...new Set(Object.values(byIngredient).flat().map(o=>o.storeKey))];
 const cache=new Map();
 function line(key,required,store=null){
  const need=Math.max(0,required-(p.pantry[key]||0));
  if(!need)return {key,required,need:0,cost:0,pantry:required,leftover:0,offer:null};
  const ck=[key,need,store].join('|');let picked=cache.get(ck);
  if(picked===undefined){
   picked=null;
   for(const o of byIngredient[key]||[]){if(store&&o.storeKey!==store)continue;const packs=Math.ceil(need/o.amount),cost=packs*o.price;
    if(!picked||cost<picked.cost||(cost===picked.cost&&packs*o.amount<picked.packs*picked.offer.amount))picked={offer:o,packs,cost,leftover:packs*o.amount-need};
   }cache.set(ck,picked);
  }
  return {key,required,need,pantry:Math.min(required,p.pantry[key]||0),...(picked||{cost:null,offer:null,packs:null,leftover:0})};
 }
 function basket(totals,store=null){const lines=Object.entries(totals).map(([k,n])=>line(k,n,store));return {lines,total:lines.reduce((s,l)=>s+(l.cost||0),0),missing:lines.filter(l=>l.need&&l.cost===null).length,store};}
 return totals=>{
  if(p.shopping!=='single')return basket(totals);
  const choices=stores.map(s=>basket(totals,s)).sort((a,b)=>a.missing-b.missing||a.total-b.total);
  return choices[0]||basket(totals);
 };
}
export function pricePlan(plan,profile,catalog,today=day()){
 const p=normalizeProfile(profile),basket=createPricer(catalog,p,today)(demands(plan,p));
 return {...basket,complete:basket.missing===0,withinBudget:basket.missing===0&&basket.total<=p.budget*100};
}
export function mealAvailability(profile){
 const p=normalizeProfile(profile),pool=recipes.filter(r=>allowed(r,p));
 const counts=Object.fromEntries(p.meals.map(meal=>[meal,pool.filter(r=>r.meal===(meal==='breakfast'?'breakfast':'main')).length]));
 return {counts,missing:p.meals.filter(meal=>!counts[meal])};
}
export function generatePlan(profile,catalog,seed=0,today=day()){
 const p=normalizeProfile(profile);
 if(!p.stores.length)throw Error('Выберите хотя бы один магазин.');
 if(!p.methods.length)throw Error('Выберите хотя бы один способ приготовления.');
 if(!p.meals.length)throw Error('Выберите хотя бы один приём пищи.');
 const pool=recipes.filter(r=>allowed(r,p)),pricer=createPricer(catalog,p,today);
 const missing=mealAvailability(p).missing;if(missing.length){const names={breakfast:'завтрака',lunch:'обеда',dinner:'ужина'};const error=Error('Пока мало рецептов для '+missing.map(m=>names[m]).join(', ')+'. Проверьте способы готовки, время и питание.');error.code='recipe_coverage';throw error;}
 let best=null;
 for(let attempt=0;attempt<6;attempt++){
  let plan=[],uses={},totals={};
  for(let d=0;d<p.days;d++)for(const meal of p.meals){
   const candidates=pool.filter(r=>r.meal===(meal==='breakfast'?'breakfast':'main'));
   let choice=null;
   for(const r of candidates){
    const next={...totals};for(const [k,v] of Object.entries(r.items))next[k]=(next[k]||0)+Math.ceil(v*portions(p));
    const quote=pricer(Object.fromEntries(Object.entries(next).map(([k,v])=>[k,Math.ceil(v)])));
    const hash=[...r.id].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,(seed+1)*17+attempt*239+d*97+meal.length);
    const repeat=(uses[r.id]||0)*(attempt<3?25000:9000);
    const sameDay=plan.some(s=>s.day===d&&s.recipe===r.id)?80000:0;
    const score=quote.missing*1e8+quote.total+repeat+sameDay+(hash%13000);
    if(!choice||score<choice.score)choice={r,next,score};
   }
   totals=choice.next;uses[choice.r.id]=(uses[choice.r.id]||0)+1;plan.push({day:d,meal,recipe:choice.r.id});
  }
  const quote=pricer(demands(plan,p));const repeat=Object.values(uses).reduce((s,n)=>s+Math.max(0,n-2),0);
  const score=quote.missing*1e9+Math.max(0,quote.total-p.budget*100)*100+repeat*20000+quote.total;
  if(!best||score<best.score)best={plan,score};
 }
 return best.plan;
}
export function replacement(plan,index,profile,catalog,today=day()){
 const p=normalizeProfile(profile),slot=plan[index];if(!slot)return null;
 const candidates=recipes.filter(r=>r.id!==slot.recipe&&r.meal===(slot.meal==='breakfast'?'breakfast':'main')&&allowed(r,p));
 const ranked=candidates.map(r=>{const next=plan.map((s,i)=>i===index?{...s,recipe:r.id}:s),q=pricePlan(next,p,catalog,today);return {next,score:q.missing*1e9+Math.max(0,q.total-p.budget*100)*100+q.total+plan.filter(s=>s.recipe===r.id).length*30000};}).sort((a,b)=>a.score-b.score);
 return ranked[0]?.next||null;
}
export function replaceWith(plan,index,recipeId,profile){
 const p=normalizeProfile(profile),slot=plan[index],r=recipeById[recipeId];
 if(!slot||!r||!allowed(r,p)||r.meal!==(slot.meal==='breakfast'?'breakfast':'main'))return null;
 return plan.map((s,i)=>i===index?{...s,recipe:recipeId}:s);
}
export function shoppingText(quote){return quote.lines.filter(l=>l.need>0).map(l=>`${ingredients[l.key].name}: ${l.need} ${ingredients[l.key].unit}${l.offer?` — ${l.packs} уп. × ${l.offer.name} · ${l.offer.format} · ${money(l.cost)}`:' — цену уточнить'}`).join('\n');}

// Suggest only explicit changes to dislikes; never relax allergies or diet.
export function exclusionSuggestions(profile){
 const p=normalizeProfile(profile),missing=mealAvailability(p).missing;
 if(!missing.length||!p.excluded.length)return [];
 const pool=recipes.filter(r=>allowed(r,{...p,excluded:[]}));
 let sets=[[]];
 for(const meal of [...new Set(missing.map(m=>m==='breakfast'?'breakfast':'main'))]){
  const options=pool.filter(r=>r.meal===meal).map(r=>p.excluded.filter(k=>Object.hasOwn(r.items,k)));
  const unique=new Map();
  for(const a of sets)for(const b of options){const keys=[...new Set([...a,...b])].sort();unique.set(keys.join(','),keys);}
  sets=[...unique.values()].sort((a,b)=>a.length-b.length);
 }
 return sets.filter(keys=>keys.length&&!mealAvailability({...p,excluded:p.excluded.filter(k=>!keys.includes(k))}).missing.length).slice(0,3).map(keys=>({keys,counts:mealAvailability({...p,excluded:p.excluded.filter(k=>!keys.includes(k))}).counts}));
}

export function pantryMatches(profile){
 const p=normalizeProfile(profile);
 return recipes.filter(r=>allowed(r,p)).map(r=>{
  const needs=Object.entries(r.items).map(([key,n])=>({key,missing:Math.max(0,Math.ceil(n*portions(p))-(p.pantry[key]||0))}));
  return {recipe:r,missing:needs.filter(n=>n.missing),matched:needs.filter(n=>p.pantry[n.key]>0).length};
 }).filter(x=>x.matched>0).sort((a,b)=>a.missing.length-b.missing.length||b.matched-a.matched||a.recipe.minutes-b.recipe.minutes);
}
