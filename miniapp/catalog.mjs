import {normalize,packageMeasure} from '../serverless/tgcloud/lib/domain.js';
import {ingredients} from './recipes.js';

// Deliberately narrow: unknown food, processed meals, pet food and ambiguous sizes
// never become a priced recipe ingredient. Source unit fields are not sale bases.
const rules={
 oats:[/\bovsene pahuljice\b/,/cokol|voc|mix|mesav/],
 rice:[/\bpirinac\b/,/kas|gotov|terijaki|pilet|mlek|sos|galet|nudl/],
 pasta:[/\btestenina\b/,/punjen|gotov|sos|lazanj|svez|spana|integral/],
 bread:[/\bhleb\b/,/prez|mrv|beli luk|punjen|slatk|suv|tostiran/],
 lentils:[/\bsocivo\b/,/gotov|supa|sos|brasno/],
 potato:[/\bkrompir\b/,/pire|zacin|pomfrit|cips|smrzn|pecen|mladi/],
 carrot:[/\bsargarepa\b/,/sok|kas|salat|mesav|zamrz|smrzn|rezan/],
 onion:[/\bcrni luk\b/,/prah|granul|sus|przen|zacin/],
 tomato:[/\bparadajz\b/,/sos|sok|pas|pelat|seckan|sus|konz|supa|pire|namaz|kuvan|tomatino|oljust|drobljen/],
 pepper:[/\bpaprika\b/,/mleven|tucan|ljut|zacin|ajvar|pecen|punjen|filet|kis|tegla|sos|sus|mix|mesav/],
 cabbage:[/\bkupus\b/,/kis|riban|salat|sarma/],
 apple:[/\bjabuk[ae]\b/,/sok|kas|pire|sirce|cips|sus|kompot|strudl|caj|nektar|dzem/],
 banana:[/\bbanan[ae]\b/,/sok|kas|pire|cips|sus|cokol|keks|jogurt|puding|mlek|nektar/],
 mushroom:[/\bsampinjon\w*\b/,/marin|konz|seckan|sos|supa|pica|testen/],
 chicken:[/\bpilec\w* (?:mini )?file\b/,/marin|dim|pohov|panir|gotov|sos|salat|sunka|prsa/],
 egg:[/\bjaja\b/,/cokol|testen|prah|prepel|boj/],
 milk:[/\bmleko\b/,/kiselo|cokol|kokos|soj|badem|ovas|ovs|pirinc|kafu|prah|kondenz|mac|telo|odoj|beb|hipp|nan|aptamil/],
 yogurt:[/\bjogurt\b/,/voc|jagod|cokol|sumsk|soja|napitak|ayran|duo|dez|visnj|breskv|malin/],
 cheese:[/\b(?:beli sir|sir beli|feta|sir feta)\b/,/biljn|namaz/],
 oil:[/\bsuncokretovo ulje\b/,/mesavin/],
 salt:[/^(?:(?:morska|kuhinjska|jodirana|sitna|krupna|himalajska|tuzlanska) )*(?:so|soli)\b/,/kupk|masin|sud|zacin|mesav|solja|dezodor/]
};
const forbidden=/\b(?:hrana|mack|ps[aei]|dog|cat|sapun|sampon|krema|kupka|posuda|solja|igracka|zacinska|seme)\b/;
export function classify(offer){
 const n=normalize(offer.name);
 if(forbidden.test(n)||/\b(?:cca|ca|rinfuz|rinfuza|dzak)\b/.test(n))return null;
 for(const [key,[include,exclude]] of Object.entries(rules)){
  if(!include.test(n)||exclude.test(n))continue;
  let measure=packageMeasure(offer.name);
  if(key==='egg'){
   const counts=[...String(offer.name).matchAll(/\b(\d{1,2})\s*(?:kom(?:ada)?\b|\/\s*1\b)/gi)].map(m=>+m[1]);
   if(!counts.length||counts.some(c=>c!==counts[0])||counts[0]>60)return null;
   measure={kind:'pieces',amount:counts[0]};
  }
  const kind=ingredients[key].unit==='г'?'weight':ingredients[key].unit==='мл'?'volume':'pieces';
  if(!measure||measure.kind!==kind)return null;
  // Reject very small sachets, seasoning quantities and implausible packages.
  if(kind==='weight'&&(measure.amount<(key==='salt'?100:150)||measure.amount>10000))return null;
  if(kind==='volume'&&(measure.amount<200||measure.amount>5000))return null;
  return {ingredient:key,amount:measure.amount};
 }
 return null;
}
export function catalogRows(offers,source){
 return offers.flatMap(o=>{
  const match=classify(o);if(!match)return [];
  // Only this feed's explicitly reviewed dry lentils are currently mapped.
  // Canned lentils with an unknown drained weight cannot replace dry grams.
  if(match.ingredient==='lentils'&&source.alias!=='lidl')return [];
  return [{...match,source:source.alias,store:source.name,format:o.format,name:o.name,regular:o.regular,discount:o.discount,begin:o.begin,end:o.end,date:o.date}];
 });
}
