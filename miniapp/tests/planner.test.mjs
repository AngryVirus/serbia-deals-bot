import test from 'node:test';
import assert from 'node:assert/strict';
import {ingredients,defaults,recipeById,recipes,cookingMethods} from '../recipes.js';
import {generatePlan,pricePlan,createPricer,currentPrice,allowed,normalizeProfile,replacement,replaceWith,demands} from '../planner.js';
import {classify,catalogRows} from '../catalog.mjs';
const today='2026-12-02';
const offers=Object.keys(ingredients).map((k,i)=>({id:String(i),ingredient:k,amount:k==='egg'?10:1000,source:'lidl',format:'Lidl',regular:10000,date:today,name:k}));
const catalog={offers};
test('family portions buy the sum of rounded quantities shown in each recipe',()=>{
 const p={...defaults,adults:1,children:1};
 const plan=[{day:0,meal:'breakfast',recipe:'eggs-tomato'},{day:1,meal:'breakfast',recipe:'eggs-tomato'}];
 assert.equal(demands(plan,p).egg,8);
});
test('shopping buys whole packs, and an item marked as at home is not bought',()=>{
 const without=createPricer(catalog,{...defaults},today)({rice:1400});
 assert.equal(without.lines[0].need,1400);assert(without.total>0);
 const withPantry=createPricer(catalog,{...defaults,pantry:{rice:1}},today)({rice:1400});
 assert.equal(withPantry.lines[0].need,0);assert.equal(withPantry.total,0);
});
test('unknown and expired prices are not zero-cost coverage or a budget success',()=>{
 const plan=[{day:0,meal:'breakfast',recipe:'oats-apple'}];
 const q=pricePlan(plan,defaults,{offers:[]},today);assert.equal(q.complete,false);assert.equal(q.withinBudget,false);assert.equal(q.missing,3);
 assert.equal(currentPrice({...offers[0],date:'2026-11-29'},today),null);
 assert.equal(currentPrice({...offers[0],date:'2026-12-03'},today),null);
});
test('promotion activates only between inclusive begin/end dates',()=>{
 const o={...offers[0],discount:7000,begin:'2026-12-01',end:'2026-12-02'};
 assert.equal(currentPrice(o,today),7000);assert.equal(currentPrice({...o,begin:'2026-12-03'},today),10000);assert.equal(currentPrice({...o,end:'2026-12-01'},today),10000);
});
test('one-store quote does not combine different formats within a retailer',()=>{
 const rows=[{...offers[0],ingredient:'rice',format:'Maxi',source:'maxi',regular:1000},{...offers[0],ingredient:'milk',format:'Tempo',source:'maxi',regular:1000}];
 const p={...defaults,shopping:'single'};const q=createPricer({offers:rows},p,today)({rice:100,milk:100});assert.equal(q.missing,1);
});
test('allergen and vegan filters remain enforced in generation and replacement',()=>{
 const p=normalizeProfile({...defaults,diet:'vegan',allergens:['gluten'],maxMinutes:45});
 const plan=generatePlan(p,catalog,0,today);assert.equal(plan.length,21);
 for(const s of plan){const r=recipeById[s.recipe];assert(allowed(r,p));for(const k of Object.keys(r.items))assert(!ingredients[k].animal&&!ingredients[k].vegetarian&&!ingredients[k].allergens?.includes('gluten'));}
 const next=replacement(plan,0,p,catalog,today);if(next)assert(allowed(recipeById[next[0].recipe],p));
});
test('insufficient recipe coverage is explicit, not silently relaxed',()=>{
 assert.throws(()=>generatePlan({...defaults,diet:'vegan',allergens:['gluten'],maxMinutes:15},catalog,0,today),/мало рецептов/);
 assert.throws(()=>generatePlan({...defaults,stores:[]},catalog,0,today),/магазин/);
});
test('very low budget never fabricates affordability',()=>{
 const expensive={offers:offers.map(o=>({...o,regular:1000000}))};
 const plan=generatePlan({...defaults,budget:500},expensive,0,today);const q=pricePlan(plan,{...defaults,budget:500},expensive,today);assert.equal(q.complete,true);assert.equal(q.withinBudget,false);
});
test('stored invalid settings are bounded and sanitized',()=>{
 const p=normalizeProfile({adults:Infinity,children:-4,budget:'bad',pantry:{rice:-1,milk:NaN,evil:100},meals:'bad',stores:['unknown']});
 assert.equal(p.adults,2);assert.equal(p.children,0);assert.equal(p.budget,7000);assert.deepEqual(p.pantry,{});assert.deepEqual(p.stores,[]);
});
test('product mapping rejects sauces, pet food, bakery salt, canned tomatoes and uncertain weights',()=>{
 for(const name of ['Kuvani paradajz Tomatino 1.03kg','Paradajz oljusteni Gustona 400g','Kifla kim I morska so Kircanski 100g','Mleko za mačke 2x200ml','SVEŽE POVRĆE PAPRIKA CRVENA DŽAK CCA 6 KG','Suncokretovo ulje 500g','Jogurt jagoda 400g','Pileći file dimljeni 500g','Pirinac 500g 1kg'])assert.equal(classify({name}),null,name);
 assert.deepEqual(classify({name:'Ovsene pahuljice MK16 500g'}),{ingredient:'oats',amount:500});
 assert.deepEqual(classify({name:'Jaja M 10/1 MK20 10kom.'}),{ingredient:'egg',amount:10});
 assert.equal(classify({name:'Jaja M 10/1 15kom.'}),null);
 assert.equal(catalogRows([{name:'Socivo Gustona 400g'}],{alias:'maxi'}).length,0);
});
test('available pantry can cover missing prices without inventing purchases',()=>{
 const q=createPricer({offers:[]},{...defaults,pantry:{rice:500}},today)({rice:200});assert.equal(q.missing,0);assert.equal(q.total,0);assert.equal(q.lines[0].need,0);
});

test('every recipe has explicit valid methods and mixed cooking needs every method',()=>{
 for(const r of recipes){assert(r.methods.length>0);assert(r.methods.every(m=>cookingMethods[m]));}
 assert(!allowed(recipeById['chicken-pasta'],normalizeProfile({...defaults,methods:['boil','stew']})));
 assert(allowed(recipeById['chicken-potato'],normalizeProfile({...defaults,methods:['bake']})));
});
test('oven-only generation and replacements do not introduce frying or boiling',()=>{
 const p=normalizeProfile({...defaults,methods:['bake']});
 const plan=generatePlan(p,catalog,0,today);
 assert(plan.every(s=>recipeById[s.recipe].methods.every(m=>m==='bake')));
 const index=plan.findIndex(s=>s.meal==='lunch'),next=replacement(plan,index,p,catalog,today);
 assert(next);assert(next.every(s=>recipeById[s.recipe].methods.every(m=>m==='bake')));
 assert.throws(()=>generatePlan({...defaults,methods:[]},catalog,0,today),/способ/);
 assert.equal(normalizeProfile({}).methods.length,5);
});

test('expanded collection is valid and covers simple one-method meals',()=>{
 assert(recipes.length>=100);assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 for(const r of recipes){assert(r.steps.length>=2,r.id);for(const [key,n] of Object.entries(r.items)){assert(ingredients[key],key);assert(n>0,r.id);}}
 for(const methods of [['boil'],['fry'],['bake'],['raw'],['stew']]){
  const p=normalizeProfile({...defaults,methods,maxMinutes:45});const plan=generatePlan(p,catalog,0,today);
  assert.equal(plan.length,21);assert(plan.every(s=>allowed(recipeById[s.recipe],p)));
 }
 const veganBoiled=normalizeProfile({...defaults,diet:'vegan',methods:['boil']});
 assert.equal(generatePlan(veganBoiled,catalog,0,today).length,21);
});

test('new vegan breakfasts support raw, baked and stewed full-week plans',()=>{
 for(const method of ['raw','bake','stew']){
  const p=normalizeProfile({...defaults,diet:'vegan',allergens:['milk','egg'],methods:[method],maxMinutes:45});
  const plan=generatePlan(p,catalog,0,today);
  assert.equal(plan.length,21,method);
  for(const slot of plan){
   const recipe=recipeById[slot.recipe];
   assert(allowed(recipe,p),recipe.id);
   assert.deepEqual(recipe.methods,[method]);
   for(const key of Object.keys(recipe.items))assert(!ingredients[key].animal&&!ingredients[key].vegetarian,key);
  }
  const next=replacement(plan,0,p,catalog,today);
  assert(next,method);assert(allowed(recipeById[next[0].recipe],p));
 }
});


test('disliked foods stay excluded from generated menus and chosen replacements',()=>{
 const p=normalizeProfile({...defaults,excluded:['mushroom','onion','unknown','mushroom']});
 assert.deepEqual(p.excluded,['mushroom','onion']);
 const plan=generatePlan(p,catalog,0,today);
 for(const slot of plan)assert(Object.keys(recipeById[slot.recipe].items).every(k=>!p.excluded.includes(k)));
 const lunch=plan.findIndex(s=>s.meal==='lunch');
 const blocked=recipes.find(r=>r.meal==='main'&&r.items.mushroom);
 assert.equal(replaceWith(plan,lunch,blocked.id,p),null);
 const good=recipes.find(r=>r.meal==='main'&&allowed(r,p)&&r.id!==plan[lunch].recipe);
 const next=replaceWith(plan,lunch,good.id,p);
 assert.equal(next[lunch].recipe,good.id);assert.equal(plan[lunch].recipe===good.id,false);
 assert.equal(replaceWith(plan,0,good.id,p),null,'main cannot replace breakfast');
 assert.equal(replaceWith(plan,-1,good.id,p),null);
});

test('recovery suggestions restore all meals without relaxing allergies or diet',async()=>{
 const {exclusionSuggestions,mealAvailability}=await import('../planner.js');
 const p=normalizeProfile({...defaults,diet:'vegan',allergens:['gluten'],excluded:Object.keys(ingredients),maxMinutes:60});
 const suggestions=exclusionSuggestions(p);assert.ok(suggestions.length);
 for(const {keys} of suggestions){const recovered={...p,excluded:p.excluded.filter(k=>!keys.includes(k))};assert.equal(mealAvailability(recovered).missing.length,0);for(const k of keys){assert.ok(!ingredients[k].animal&&!ingredients[k].vegetarian);assert.ok(!ingredients[k].allergens?.includes('gluten'));}}
 assert.deepEqual(exclusionSuggestions({...p,methods:[]}),[]);
});

test('new store preferences persist and a store without prices is never free',()=>{
 for(const store of ['aman','metro','matijevic','mixmarkt'])assert.deepEqual(normalizeProfile({...defaults,stores:[store]}).stores,[store]);
 const p={...defaults,stores:['mixmarkt']};const q=pricePlan([{day:0,meal:'breakfast',recipe:'oats-apple'}],p,catalog,today);
 assert.ok(q.missing>0);assert.equal(q.complete,false);assert.equal(q.withinBudget,false);
});

test('bread and ready-to-eat sausage produce sandwiches with quantity-aware pantry matching',async()=>{
 const {pantryMatches}=await import('../planner.js');
 const p={...defaults,adults:1,children:0,pantry:{bread:100,sausage:70}};
 const matches=pantryMatches(p);assert.equal(matches[0].recipe.id,'sausage-sandwich');assert.deepEqual(matches[0].missing,[]);
 assert.ok(pantryMatches({...p,pantry:{sausage:70}}).find(x=>x.recipe.id==='sausage-sandwich').missing.some(x=>x.key==='bread'));
 assert.ok(!pantryMatches({...p,excluded:['sausage']}).some(x=>x.recipe.items.sausage));
 assert.ok(!pantryMatches({...p,allergens:['soy']}).some(x=>x.recipe.items.sausage));
 assert.ok(!pantryMatches({...p,diet:'vegetarian'}).some(x=>x.recipe.items.sausage));
});
