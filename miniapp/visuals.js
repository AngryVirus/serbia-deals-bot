import {foodPhotos} from './food-photos.js';
// Recipe-specific illustrations. Only the recipe's own ingredients are drawn.
// These are illustrative serving suggestions, not photographs.
const cache=new Map();
const shapes={
 sausage:'<ellipse rx="23" ry="17" fill="#ac6155"/><ellipse cy="-2" rx="21" ry="16" fill="#da9987"/><g fill="#f5d5b7"><circle cx="-9" cy="-6" r="3"/><circle cx="9" cy="2" r="4"/><circle cx="-4" cy="7" r="3"/></g>',
 cucumber:'<ellipse rx="20" ry="14" fill="#537c47"/><ellipse cy="-1" rx="17" ry="11" fill="#c4d499"/><path d="m-8-2 4 3m6-5 3 4m2 2 4-2" stroke="#f8f1ce" stroke-width="3"/>',
 butter:'<path d="m-17-10 28-2 7 8-5 17-29-3Z" fill="#edcc7b"/>',
 apple:'<path d="M-24 7Q-17-20 22-10L26-4Q1-7-18 14Z" fill="#bb4b43"/><path d="M-20 8Q-12-16 21-7L17-1Q-1-3-16 12Z" fill="#fff1d4"/><path d="m-3 1 2-6 4 3Z" fill="#885c3d"/>',
 banana:'<ellipse rx="17" ry="14" fill="#d8b86e"/><ellipse cy="-2" rx="16" ry="13" fill="#fff0b3"/><path d="m0-8 3 5 5 3-6 2-2 6-3-5-5-3 6-2Z" fill="#dfc98e"/><circle cy="-1" r="2" fill="#b59760"/>',
 potato:'<path d="m-20-12 27-5 16 17-9 18-27 0-12-15Z" fill="#b57b3a"/><path d="m-20-15 27-5 16 17-10 15-26 0-12-12Z" fill="#edca79"/><path d="m-12-11 17-3 10 9-3 5-20-1Z" fill="#f6df9b"/><path d="m-12 5 4 1m15-13 3 1" stroke="#ac783c" stroke-width="2"/>',
 mushroom:'<path d="m-6-1-3 20q10 5 18 0L5-1" fill="#eedbc4"/><path d="M-23 1C-20-30 20-30 23 1Q0 12-23 1" fill="#9b7055"/><path d="M-18-2C-13-23 11-25 18-5" fill="#c29b78"/><path d="M-20 1Q0 11 20 1" stroke="#70513f" stroke-width="3" fill="none"/><path d="m-4 9-1 7" stroke="#c5a98a" stroke-width="2"/>',
 tomato:'<path d="M-21-5Q-1-24 22-5L1 19Z" fill="#b84632"/><path d="M-17-5Q0-19 18-5L1 14Z" fill="#f17a50"/><path d="m-9-4 7 3m9-4-6 3m-1 5 1 4" stroke="#ffd39b" stroke-width="3" stroke-linecap="round"/>',
 carrot:'<ellipse cy="3" rx="15" ry="12" fill="#bd652f"/><ellipse rx="15" ry="12" fill="#f09b48"/><ellipse rx="8" ry="6" fill="#f8bb64"/><path d="m-2-5 2 4 5 1-4 2-1 4-2-4-4-2Z" fill="#e68a3c"/>',
 cabbage:'<path d="M-26-4q25-15 47 1M-21 5q17-9 44-2M-18 14q12-10 36-4M-14-15q11-4 28 0" stroke="#b8c885" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-22-6q19-10 39 0M-14 12q16-7 28-2" stroke="#e2e6b0" stroke-width="2" fill="none"/>',
 onion:'<path d="M-20-9Q-23 18 1 19 26 17 21-10M-13-7Q-14 12 1 12 18 11 14-7M-6-5q0 10 7 10 8 0 7-10" stroke="#c7a9a2" stroke-width="4" fill="none" stroke-linecap="round"/>',
 pepper:'<path d="M-15-15C-29-4-20 21-6 18c10 14 30-2 25-15C28-14 6-25-2-15Z" fill="none" stroke="#c95335" stroke-width="9"/><path d="M-15-16q-10 10-2 23M3-17q13-4 17 9" stroke="#f39259" stroke-width="3" fill="none" stroke-linecap="round"/>',
 cheese:'<path d="m-15-13 25-3 9 8-1 23-26 4-9-9Z" fill="#d5c5a9"/><path d="m-15-13 25-3 9 8-26 5Z" fill="#fffdf0"/><path d="m-15-13 8 10-1 22-9-9Z" fill="#efe5cf"/><path d="m-7-3 26-5-1 23-26 4Z" fill="#f9f2dc"/><g fill="#dacbaa"><circle cx="1" cy="7" r="2"/><circle cx="10" cy="2" r="1.5"/><circle cx="10" cy="12" r="2"/></g>',
 chicken:'<path d="M-24-9q9-17 26-10l22 14q7 16-6 24L-7 20q-21-2-17-29" fill="#a96c43"/><path d="M-23-12q11-14 26-9L22-6q7 14-6 20l-24 2q-16-3-15-28" fill="#d89a5d"/><path d="m-14-10 23-2m-26 12 29-2m-25 12 27-3" stroke="#a66a3d" stroke-width="3" fill="none" stroke-linecap="round"/>',
 egg:'<path d="M-27-6q7-22 27-16 25-5 29 19 6 22-17 27-23 8-38-5-11-11-1-25" fill="#fffaf0" stroke="#dfd6bd" stroke-width="1"/><circle cx="3" cy="1" r="13" fill="#efb22f"/><path d="M-3-6q7-5 13 1" stroke="#ffdc6a" stroke-width="3" stroke-linecap="round" fill="none"/>',
 bread:'<path d="M-27-16Q-5-33 24-15L26 22-26 23Z" fill="#a96938"/><path d="M-22-13Q-4-25 19-13L20 17-21 18Z" fill="#eacb8e"/><g fill="#bd965e"><circle cx="-12" cy="-2" r="2"/><circle cx="6" cy="-8" r="2.5"/><circle cx="1" cy="9" r="2"/><circle cx="12" cy="4" r="1.5"/></g>',
 rice:'<ellipse rx="9" ry="3" fill="#faf0d1"/><path d="M-4 0h8" stroke="#d9c6a2" stroke-width=".8"/>',
 oats:'<ellipse rx="8" ry="5" fill="#dcc497" stroke="#bfa16f" stroke-width=".7"/><path d="M-4 0h8" stroke="#f4e6c8" stroke-width="1.5"/>',
 lentils:'<ellipse cy="1" rx="6" ry="4.5" fill="#876239"/><ellipse rx="6" ry="4" fill="#b29257"/><path d="M-2-1h4" stroke="#d3b071" stroke-width="1.4"/>',
 pasta:'<path d="m-15-8 27 2 4 14-28-2Z" fill="#e1aa4e" stroke="#bd7c32" stroke-width="1"/><path d="m-11-5 22 2m-20 3 22 2m-20 2 20 2" stroke="#f9d77d" stroke-width="2"/><ellipse cx="-12" cy="-1" rx="3" ry="6" fill="#b87931"/>'
};
const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(id){let seed=[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function shape(key,x,y,size=1,angle=0,boiled=false){
 const glyph=key==='egg'&&boiled?'<ellipse rx="23" ry="30" fill="#fff9e9" stroke="#d9ceb6" stroke-width="1.5"/><ellipse cy="3" rx="14" ry="18" fill="#eeb740"/><ellipse cy="2" rx="10" ry="13" fill="#f5ca62"/>':shapes[key];
 return glyph?`<g data-ingredient="${key}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${size})">${glyph}</g>`:'';
}
export function dishPresentation(r){
 const name=r.name||'';
 if(/суп|похлёб/i.test(name))return 'soup';
 if(/Густой йогурт/i.test(name))return 'glass';
 if(/чашечки|корзиночки/i.test(name))return 'cups';
 if(/оладьи|котлеты|тефтели|лепёшка/i.test(name))return 'patties';
 if(/бутерброды|на хлебе|^Хлеб с/i.test(name))return 'toast';
 if(/^Перцы с/i.test(name))return 'peppers';
 if(/запеканка|крамбл|Запечённая овсянка/i.test(name))return 'bake';
 if(/Омлет|Скрэмбл/i.test(name))return 'omelette';
 if(/Пюре/i.test(name))return 'puree';
 if((r.items.oats||r.items.rice)&&r.meal==='breakfast')return 'porridge';
 if(r.methods.includes('bake'))return 'roast';
 if(r.methods.includes('fry'))return 'pan';
 if(r.methods.includes('stew'))return 'stew';
 return 'plate';
}
export function dishArt(recipe){
 const photo=foodPhotos[recipe?.id];
 if(photo)return `<svg class="food-photo" viewBox="${photo.col*384} ${photo.row*1024/3} 384 ${1024/3}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-recipe-art="${escape(recipe.id)}"><image href="./assets/food/sheet-${photo.sheet}.webp" width="1536" height="1024"/></svg>`;
 // The calculation screen uses an empty plate, never a generic food-filled dish.
 if(!recipe?.items)return '<svg viewBox="0 0 360 280" aria-hidden="true"><ellipse cx="180" cy="150" rx="110" ry="100" fill="#fffaf0" stroke="#d8ccba" stroke-width="3"/><ellipse cx="180" cy="150" rx="85" ry="77" fill="#f3ecdf" stroke="#e6ddcf" stroke-width="2"/></svg>';
 if(cache.has(recipe.id))return cache.get(recipe.id);
 const r=recipe,random=rng(r.id),kind=dishPresentation(r),items=r.items;
 const baseGrain=['rice','oats','pasta','lentils'].find(k=>items[k]);
 const raw=r.methods.length===1&&r.methods[0]==='raw',boiled=r.methods.includes('boil')&&!r.methods.includes('fry');
 const ceramic=kind==='roast'||kind==='bake',pan=kind==='pan'||kind==='omelette'||kind==='stew';
 let svg='<svg viewBox="0 0 360 280" aria-hidden="true" data-recipe-art="'+escape(r.id)+'" data-presentation="'+kind+'"><ellipse cx="184" cy="241" rx="110" ry="13" fill="#283d33" fill-opacity=".08"/>';
 // Utensils and vessels distinguish preparation, not only ingredient colour.
 if(ceramic){svg+='<rect x="48" y="44" width="264" height="190" rx="43" fill="#254d64"/><rect x="55" y="48" width="250" height="176" rx="38" fill="#63899a"/><rect x="70" y="60" width="220" height="150" rx="29" fill="#efe4cc"/><path d="M48 101H35v69h13m264-69h13v69h-13" fill="none" stroke="#31566a" stroke-width="9"/>';}
 else if(pan){svg+='<path d="m82 179-57 42q-9 6-2 17l7 9 67-48" fill="#715a44"/><circle cx="183" cy="139" r="105" fill="#414b48"/><circle cx="183" cy="136" r="95" fill="#5a6258"/><circle cx="183" cy="135" r="84" fill="#ded0a7"/>';}
 else if(kind==='glass'){svg+='<path d="M111 59h138l-17 155q-53 29-104 0Z" fill="#d4e0dc" stroke="#a5b9b5" stroke-width="2"/><path d="m122 82 12 123q47 23 90 0l14-123Z" fill="#f7edcf"/><ellipse cx="180" cy="82" rx="58" ry="18" fill="#fff6dd"/><path d="m131 101 10 92" stroke="#ffffff" stroke-opacity=".63" stroke-width="6" stroke-linecap="round"/>';}
 else {svg+='<path d="m72 62 35-27 198 164-33 29Z" fill="#d5c7b0"/><path d="m82 59 201 164m-187-173 201 165" stroke="#eee4d2" stroke-width="2"/><circle cx="180" cy="138" r="108" fill="#e0d8c7"/><circle cx="180" cy="133" r="106" fill="#fffdf5"/><circle cx="180" cy="133" r="91" fill="#ede7d6"/><circle cx="180" cy="133" r="84" fill="#f9f3e3"/>';}
 let base='';
 if(kind==='soup'){const color=items.tomato?'#cd7848':items.mushroom?'#c3ac88':items.lentils?'#ca9c58':'#dec68f';base=`<circle cx="180" cy="133" r="81" fill="${color}"/><path d="M116 109q3-30 44-43" stroke="#fff3cd" stroke-opacity=".53" stroke-width="3" fill="none"/>`;}
 else if(['porridge','puree','bake'].includes(kind)){const color=items.lentils?'#c8ac72':items.oats?'#dac7a1':'#f1e5c4';base=ceramic?`<rect x="78" y="68" width="204" height="134" rx="24" fill="${color}"/>`:`<circle cx="180" cy="133" r="79" fill="${color}"/>`;if(items.milk||items.yogurt)base+='<path d="M123 144q13 44 66 43" stroke="#fff9e5" stroke-width="6" fill="none" stroke-linecap="round"/>';}
 else if(kind==='omelette')base='<path d="M104 134q-3-63 71-70 73-6 89 63 12 55-70 75-71 10-90-68" fill="#d7a340"/><path d="M111 128q7-55 65-58 62-3 81 57 3 52-62 65-66 4-84-64" fill="#efd16e"/>';
 else if(items.yogurt&&!items.pasta)base='<circle cx="180" cy="133" r="78" fill="#fdf9e9"/><path d="M121 139q12 46 69 44" stroke="#e6dbc0" stroke-width="3" fill="none"/>';
 svg+=base;
 // Grains use different shapes and quantities; they are never added to grain-free dishes.
 if(baseGrain&&!['patties','toast','cups','glass','peppers'].includes(kind)){
  const count=baseGrain==='pasta'?28:kind==='soup'?25:65;
  for(let i=0;i<count;i++){const a=random()*Math.PI*2,radius=Math.sqrt(random())*69;svg+=shape(baseGrain,180+Math.cos(a)*radius,133+Math.sin(a)*radius,baseGrain==='pasta'?.67:.7+random()*.3,random()*180);}
 }
 const mains=Object.keys(items).filter(k=>shapes[k]&&!['oil','salt',baseGrain].includes(k));
 let drawn=new Set(baseGrain?[baseGrain]:[]);
 if(kind==='toast'){
  svg+=shape('bread',144,131,1.5,-15)+shape('bread',217,143,1.5,10);drawn.add('bread');
 }else if(kind==='patties'||kind==='cups'){
  const fill=items.chicken?'#c18b52':items.lentils?'#aa8448':items.carrot?'#d79f4e':'#d5ad69';
  for(const [x,y,a] of [[144,103,-15],[211,119,18],[164,172,-8]]){
   svg+=`<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cy="5" rx="38" ry="31" fill="#9b6c3b"/><ellipse rx="38" ry="30" fill="${fill}"/><ellipse cy="-3" rx="31" ry="23" fill="none" stroke="#efcc8b" stroke-width="2"/>`;
   if(kind==='cups')svg+='<path d="m-35 4 6 29q27 12 56 0l7-29" fill="#dbc8a7"/><path d="m-22 13 3 15m17-12v15m18-15-1 12" stroke="#b69a75" stroke-width="2"/>';
   svg+='</g>';
  }
  for(const k of ['egg','oats','rice','chicken','onion','lentils'])if(items[k])drawn.add(k);
 }else if(kind==='peppers'){
  for(const [x,y,a] of [[137,132,-15],[218,132,15]]){
   svg+=`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-32-40q32-15 64 0l-8 69q-22 25-48 0Z" fill="#b64e32"/><path d="M-25-35q27-12 50 0l-7 60q-16 20-36 0Z" fill="#e8bc6e"/><path d="M-4-45q4-17 16-10" fill="none" stroke="#5f7d47" stroke-width="6"/></g>`;
  }
  drawn.add('pepper');
 }
 const visible=mains.filter(k=>!drawn.has(k)&&!(kind==='omelette'&&k==='egg'));
 // Fruit is arranged as a recognisable fan; vegetables stay chopped or wedged.
 const fruit=visible.filter(k=>['apple','banana'].includes(k));
 fruit.forEach((key,j)=>{const n=key==='banana'?5:4;for(let i=0;i<n;i++){const x=(fruit.length===2?128+j*95:150)+i*(fruit.length===2?7:13),y=92+i*11;svg+=shape(key,x,y,key==='banana'?.85:1, key==='apple'?-20+i*10:10+i*12);}drawn.add(key);});
 const garnish=visible.filter(k=>!fruit.includes(k));
 garnish.forEach((key,j)=>{
  const count=key==='bread'?2:key==='egg'?2:key==='chicken'?3:key==='cabbage'?7:4;
  for(let i=0;i<count;i++){
   let x,y,a=random()*130-65;
   if(kind==='toast'){x=145+(i%2)*70+random()*10;y=107+j*27+Math.floor(i/2)*34;}
   else if(kind==='glass'){x=157+i*15;y=74+random()*8;}
   else {const angle=(j/garnish.length)*Math.PI*2+i*.72+random()*.3,radius=(fruit.length?46:22)+i*11;x=180+Math.cos(angle)*Math.min(radius,64);y=133+Math.sin(angle)*Math.min(radius,64);}
   const scale=key==='egg'?.8:key==='bread'?.75:key==='chicken'?.9:key==='mushroom'?.8:key==='cabbage'?.8:.72;
   svg+=shape(key,x,y,kind==='toast'?scale*.75:scale,a,boiled);drawn.add(key);
  }
 });
 if(items.yogurt&&['pasta','potato'].some(k=>items[k])&&!['soup','bake'].includes(kind))svg+='<path data-ingredient="yogurt" d="M126 160q22-9 34 0t35 0 34 0" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/>';
 // Tiny raw components beside shaped patties make their filling identifiable.
 if(['patties','cups'].includes(kind))for(const key of ['apple','banana','chicken','lentils','carrot','potato','mushroom','cabbage'].filter(k=>items[k]).slice(0,3))svg+=shape(key,114+random()*125,203,.48,random()*35);
 svg+='</svg>';cache.set(r.id,svg);return svg;
}
