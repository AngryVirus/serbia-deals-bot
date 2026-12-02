import {ingredients} from './recipes.js';

export const pantryCategories = [
  {id:'grains',name:'Крупы и хлеб',keys:['oats','rice','pasta','bread','lentils']},
  {id:'vegetables',name:'Овощи и грибы',keys:['potato','carrot','onion','tomato','pepper','cabbage','mushroom']},
  {id:'fruit',name:'Фрукты',keys:['apple','banana']},
  {id:'dairy',name:'Молочные продукты',keys:['milk','yogurt','cheese']},
  {id:'protein',name:'Мясо и яйца',keys:['chicken','egg']},
  {id:'basics',name:'Для готовки',keys:['oil','salt']},
];

export function unitsFor(key) {
  const base=ingredients[key].unit;
  return base==='г'?[['г',1],['кг',1000]]:base==='мл'?[['мл',1],['л',1000]]:[['шт.',1]];
}

export function pantryAmount(key,draft) {
  const units=unitsFor(key),factor=units.find(([unit])=>unit===draft.unit)?.[1];
  const number=value=>typeof value==='string'&&!value.trim()?NaN:Number(String(value).replace(',','.'));
  const amount=number(draft.amount),packs=draft.mode==='packs'?number(draft.packs):1;
  const total=amount*factor*packs;
  if(!factor||!Number.isFinite(total)||amount<=0||packs<=0||total>100000||Math.abs(total-Math.round(total))>1e-7)
    throw Error('Укажите положительное количество: до 100 000 '+ingredients[key].unit+'. Итог должен быть целым в '+ingredients[key].unit);
  return Math.round(total);
}

export function pantryDraft(key,total,stored) {
  if(stored)try{if(pantryAmount(key,stored)===total)return {...stored};}catch{}
  return {mode:'amount',amount:String(total|| (key==='egg'?6:500)),unit:ingredients[key].unit,packs:'1'};
}

export function pantryLabel(key,total,stored) {
  if(stored?.mode==='packs')try{if(pantryAmount(key,stored)===total)return `${stored.packs} уп. × ${stored.amount} ${stored.unit}`;}catch{}
  return `${new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(total)} ${ingredients[key].unit}`;
}

// Small, consistent vector product illustrations; decorative beside product names.
export function productArt(key) {
  const shapes={
    oats:'<path d="M22 19h36l5 42H17Z" fill="#e6be84"/><path d="M24 25h32v29H24Z" fill="#fff3d7"/><path d="M40 29v21m0-12-8-5m8 12 8-5" stroke="#aa7b35" stroke-width="3"/>',
    rice:'<path d="M22 18h36l6 44H16Z" fill="#e0c9a0"/><rect x="24" y="29" width="32" height="24" rx="7" fill="#fff9eb"/><g fill="#bba57e"><ellipse cx="33" cy="38" rx="2" ry="5" transform="rotate(30 33 38)"/><ellipse cx="45" cy="43" rx="2" ry="5" transform="rotate(-35 45 43)"/><ellipse cx="35" cy="47" rx="2" ry="4"/></g>',
    pasta:'<rect x="19" y="17" width="42" height="47" rx="7" fill="#df9e4e"/><rect x="24" y="27" width="32" height="28" rx="5" fill="#fff1c9"/><path d="m30 34 8 6-8 6m14-13 8 6-8 7" fill="none" stroke="#d99836" stroke-width="5"/>',
    bread:'<path d="M15 47C7 25 35 13 59 23c17 7 14 35-2 38H26c-9-1-12-6-11-14" fill="#d99d59"/><path d="m29 27-5 12m20-16-5 14m19-10-5 13" stroke="#f9dab0" stroke-width="5" stroke-linecap="round"/>',
    lentils:'<path d="M20 20h40l4 42H16Z" fill="#c78159"/><rect x="23" y="28" width="34" height="26" rx="7" fill="#f9e4c8"/><g fill="#a97745"><ellipse cx="31" cy="36" rx="4" ry="3"/><ellipse cx="45" cy="36" rx="4" ry="3"/><ellipse cx="38" cy="45" rx="4" ry="3"/><ellipse cx="50" cy="46" rx="3" ry="3"/></g>',
    potato:'<ellipse cx="32" cy="43" rx="20" ry="16" transform="rotate(-30 32 43)" fill="#cfaa72"/><ellipse cx="54" cy="45" rx="15" ry="20" transform="rotate(25 54 45)" fill="#e5c695"/><g fill="#a98453"><circle cx="25" cy="39" r="2"/><circle cx="37" cy="48" r="2"/><circle cx="54" cy="39" r="2"/><circle cx="59" cy="52" r="2"/></g>',
    carrot:'<path d="M28 24c-7 0-12 9-7 16l35 26-7-39c-2-8-13-11-21-3" fill="#e78e40"/><path d="m34 24-3-13m9 13 6-13" stroke="#6d9151" stroke-width="5" stroke-linecap="round"/><path d="m29 38 8-4m1 15 7-4" stroke="#c76d29" stroke-width="3"/>',
    onion:'<path d="M38 20c-6 10-23 13-23 29 0 24 50 24 50 0 0-16-17-19-23-29" fill="#d5b47d"/><path d="M38 20c-17 24-14 40 2 45m2-45c17 24 14 40-2 45" stroke="#f3d8a7" stroke-width="3" fill="none"/><path d="m39 22-4-12m5 12 6-12" stroke="#8c9a58" stroke-width="3"/>',
    tomato:'<circle cx="40" cy="44" r="24" fill="#d96c51"/><path d="m40 27-13-8 8 13-15 1 16 5 5-12 10 11-2-15-9 5" fill="#5b8051"/><path d="M24 43q-2 9 5 13" fill="none" stroke="#eeaa8c" stroke-width="4" stroke-linecap="round"/>',
    pepper:'<path d="M40 28c-23-15-35 20-20 34 7 7 13 2 20 2s13 5 20-2c15-14 3-49-20-34" fill="#d96c51"/><path d="M40 30q-7-13 3-19" fill="none" stroke="#61864f" stroke-width="6"/><path d="M29 34q-8 10-3 20" fill="none" stroke="#eea68a" stroke-width="4"/>',
    cabbage:'<circle cx="40" cy="43" r="25" fill="#9bb282"/><path d="M16 39q25 4 24 29m23-34q-26 8-23 33M28 20q-8 20 12 31m11-29q9 21-11 29" stroke="#d7e1b6" fill="none" stroke-width="3"/>',
    mushroom:'<path d="m33 40-5 25h25l-6-25" fill="#ead9be"/><path d="M10 41c3-37 57-37 60 0-11 10-48 10-60 0" fill="#ba9175"/><path d="M21 32q4-9 14-11" stroke="#e5c9b2" stroke-width="4" fill="none" stroke-linecap="round"/>',
    apple:'<path d="M40 28C10 9 6 57 28 65c6 2 9-2 12-2s6 4 12 2C74 57 70 9 40 28" fill="#c66c58"/><path d="m40 28 3-17" stroke="#806449" stroke-width="4"/><path d="M43 21q3-18 19-10-4 14-19 10" fill="#769553"/><path d="M24 36q-5 7-2 13" stroke="#e9ad93" stroke-width="4" fill="none"/>',
    banana:'<path d="M19 19q6 38 42 19l5-10C69 70 9 77 12 27Z" fill="#e8c267"/><path d="M18 28q3 35 43 17" stroke="#c9a147" stroke-width="3" fill="none"/><path d="m16 24 2-9m46 18 3-10" stroke="#8a794f" stroke-width="5"/>',
    milk:'<path d="m25 27 8-13h22l5 13v39H25Z" fill="#fffaf0" stroke="#c5d0df" stroke-width="2"/><path d="M25 27h35v24H25Z" fill="#98b1d8"/><path d="m33 14 8 13h19l-5-13Z" fill="#c1d1e9"/><path d="M43 34c-12 14-3 17 0 17s12-3 0-17" fill="#fff"/>',
    yogurt:'<path d="m22 25 7 40h24l7-40" fill="#faf8f1" stroke="#c5d0df" stroke-width="2"/><path d="m25 36 4 19h24l4-19Z" fill="#a9bbd6"/><ellipse cx="41" cy="25" rx="22" ry="7" fill="#c8d3e3"/><ellipse cx="41" cy="24" rx="16" ry="4" fill="#fff"/>',
    cheese:'<path d="m15 42 34-24 17 13v30H15Z" fill="#efe1b2"/><path d="m15 42 51-11v30H15Z" fill="#f9efce"/><g fill="#d7c68e"><circle cx="29" cy="51" r="4"/><circle cx="54" cy="46" r="5"/><circle cx="43" cy="31" r="3"/></g>',
    chicken:'<path d="M19 49C9 31 32 15 49 24c12 6 22 23 13 34-10 13-34 8-43-9" fill="#e2b5a0"/><path d="M27 32q12-8 23 7m-29 3q15-4 29 9" stroke="#f6d7c4" stroke-width="4" fill="none"/>',
    egg:'<path d="M37 61C4 67 12 19 29 17c15-2 29 38 8 44" fill="#e5cba5"/><path d="M54 65C27 67 34 26 49 25c15-1 28 39 5 40" fill="#f7e6ca"/>',
    oil:'<path d="M33 12h15v17l10 9v28H23V38l10-9Z" fill="#d9b45c"/><path d="M30 42h21v15H30Z" fill="#f8edc9"/><path d="M31 11h19v9H31Z" fill="#7e9157"/><path d="M41 44c-12 13 12 13 0 0" fill="#a0a45b"/>',
    salt:'<path d="M27 23h26l7 43H20Z" fill="#e1e7eb"/><rect x="25" y="16" width="30" height="12" rx="5" fill="#91a1b2"/><path d="M28 40h24v17H28Z" fill="#fff"/><g fill="#637b92"><circle cx="33" cy="21" r="1.5"/><circle cx="40" cy="21" r="1.5"/><circle cx="47" cy="21" r="1.5"/></g>',
  };
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="69" rx="25" ry="4" fill="#202b4309"/>${shapes[key]||shapes.rice}</svg>`;
}
