import test from 'node:test';
import assert from 'node:assert/strict';
import {pantryAmount,pantryDraft,pantryLabel,pantryCategories,matchesProduct,productArt} from '../pantry.js';
import {ingredients} from '../recipes.js';

test('packages and partial packages convert to the planner base unit',()=>{
 assert.equal(pantryAmount('rice',{mode:'packs',amount:'500',packs:'2',unit:'г'}),1000);
 assert.equal(pantryAmount('milk',{mode:'packs',amount:'1.5',packs:'0.5',unit:'л'}),750);
 assert.equal(pantryAmount('egg',{mode:'packs',amount:'10',packs:'0.5',unit:'шт.'}),5);
 assert.equal(pantryAmount('rice',{mode:'amount',amount:'0,25',unit:'кг'}),250);
});
test('invalid or mismatched quantities cannot silently alter pantry totals',()=>{
 for(const draft of [
  {mode:'amount',amount:'',unit:'г'},
  {mode:'amount',amount:'-2',unit:'г'},
  {mode:'amount',amount:'1',unit:'л'},
  {mode:'packs',amount:'1000',packs:'101',unit:'г'},
  {mode:'packs',amount:'500',packs:'0',unit:'г'},
 ])assert.throws(()=>pantryAmount('rice',draft));
 assert.throws(()=>pantryAmount('egg',{mode:'amount',amount:'1.5',unit:'шт.'}));
});
test('legacy amounts restore and only consistent package descriptions are shown',()=>{
 const saved={mode:'packs',amount:'500',unit:'г',packs:'2'};
 assert.deepEqual(pantryDraft('rice',1000,saved),saved);
 assert.equal(pantryLabel('rice',1000,saved),'2 уп. × 500 г');
 assert.equal(pantryDraft('rice',250,saved).amount,'250');
 assert.equal(pantryLabel('rice',250,saved),'250 г');
 assert.equal(pantryDraft('milk',750).amount,'750');
});
test('categories cover each product once',()=>{
 const keys=pantryCategories.flatMap(c=>c.keys);
 assert.equal(keys.length,new Set(keys).size);
 assert.deepEqual([...keys].sort(),Object.keys(ingredients).sort());
});

test('search supports synonyms, Serbian scripts, diacritics and empty queries',()=>{
 for(const [key,q] of [['potato','картошка'],['milk','млеко'],['mushroom','šampinjoni'],['mushroom','sampinjoni'],['oats','овсянка'],['oil','подсолнечное масло']])assert(matchesProduct(key,q),q);
 assert(matchesProduct('rice','  '));assert(!matchesProduct('rice','гречка'));assert(!matchesProduct('milk','рис'));
 for(const key of Object.keys(ingredients))assert(productArt(key).includes('<svg'));
});
