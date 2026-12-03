import {normalize,packageMeasure} from '../serverless/tgcloud/lib/domain.js';
import {ingredients} from './recipes.js';

// Deliberately narrow: unknown food, processed meals, pet food and ambiguous sizes
// never become a priced recipe ingredient. Source unit fields are not sale bases.
const rules={
 oats:[/\bovsene pahuljice\b/,/cokol|voc|mix|mesav/],
 rice:[/\bpirinac\b/,/kas|gotov|terijaki|pilet|mlek|sos|galet|nudl/],
 pasta:[/\btestenina\b/,/punjen|gotov|sos|lazanj|svez|spana|integral/],
 bread:[/\bhleb\b/,/prez|mrv|beli luk|punjen|slatk|suv|tostiran|pita|kaj|brasno|mix |seme|semen|protein|prote|fitnes|energ|snaga|tonus|trikst|bez glut|glute|dijet|chie|bakin|mestemacher|enerdz/],
 lentils:[/\bsocivo\b/,/gotov|supa|sos|brasno/],
 potato:[/\bkrompir\b/,/pire|zacin|pomfrit|cips|smrzn|pecen|mladi|past|pire|obrok|pita|krisk|mini|zacin|tex|smrz|start/],
 carrot:[/\bsargarepa\b/,/sok|kas|salat|mesav|zamrz|smrzn|rezan|grasak|graš|pouch|frikom|mesav|smrz/],
 onion:[/\bcrni luk\b/,/prah|granul|sus|przen|zacin/],
 tomato:[/\bparadajz\b/,/sos|sok|pas|pelat|seckan|sus|konz|supa|pire|namaz|kuvan|tomatino|oljust|drobljen|nudle|skus|harin|perec|gauda|sit |sir|pringl/],
 pepper:[/\bpaprika\b/,/pavlac|pavlak|mleven|tucan|ljut|zacin|ajvar|pecen|punjen|filet|kis|tegla|sos|sus|mix|mesav|cips|maslin|preliv|krastav|slatk|cer[ij]|sir|pringl|hrust|mirod|nudle|belolucen|cepkan/],
 cabbage:[/\bkupus\b/,/kis|riban|salat|sarma/],
 apple:[/\bjabuk[ae]\b/,/sok|kas|pire|sirce|cips|sus|kompot|strudl|caj|nektar|dzem|pouch|rolnic|palacin|miks|mix|pite|karam|palac/],
 banana:[/\bbanan[ae]\b/,/sok|kas|pire|cips|sus|cokol|keks|jogurt|puding|mlek|nektar|vafl|ukus|protein|top|grask/],
 mushroom:[/\bsampinjon\w*\b/,/marin|konz|seckan|sos|supa|pica|testen|sir|sirom/],
 chicken:[/\bpilec\w* (?:mini )?file\b/,/marin|dim|pohov|panir|gotov|sos|salat|sunka|prsa|crevu|kulen|sunk|vir/],
 egg:[/\bjaja\b/,/cokol|testen|prah|prepel|boj/],
 milk:[/\bmleko\b/,/kiselo|cokol|kokos|soj|badem|ovas|ovs|pirinc|kafu|prah|kondenz|mac|telo|odoj|beb|hipp|nan|aptamil|coko|pavlod|derm|kozic|maska|aquav|eco spf|sunc|posle|nakon|kosil|baby|vit |pumpa|becut|set /],
 yogurt:[/\bjogurt\b/,/voc|jagod|cokol|sumsk|soja|napitak|ayran|duo|dez|visnj|breskv|malin|karam|van|protein|tzatz|med|ovsen|prot|pouch|dodoni|zott|badem|pistac|kajsij|biskv|unikat|divine|malag|proactive|vita pro|probio|gulon|taros/],
 cheese:[/\b(?:beli sir|sir beli|feta|sir feta)\b/,/biljn|namaz|pita|roll|spanac|kroket/],
 oil:[/\bsuncokretovo ulje\b/,/mesavin/],
 salt:[/^(?:(?:morska|kuhinjska|jodirana|sitna|krupna|himalajska|tuzlanska) )*(?:so|soli)\b/,/kupk|masin|sud|zacin|mesav|solja|dezodor|somat|henkel|stoc|kalij/],
 flour:[/\bbrasno\b/,/kukuruz|heljd|ovsen|raz|integral|grah|\bint\b|pizz|kolac|keks|mesav|smes|palent|pecivo|pekar|tost|soj|badem|kokos|pirin|kvas|prah za|bio|sprem|puding|krem/],
 buckwheat:[/\bheljda\b/,/palent|kukur|brasn|pahulj|kolac|keks|napitak|mesav|smes|instant|kasa za|kas|kore|gibanic|med|spagete|tester|makar|prziv/],
 beans:[/\bpasulj\b/,/cili|\bsa\b|kobas|sunk|slanin|konz|kuvan|bonduelle|tegla|gotov|salat|supa|sos|pastet|pelat|\dx\d|\bx\d|kom\b|pasta|zacin|smrzn|posn|prebran|mix|texas|alu|tegl|sa /],
 zucchini:[/\btikvic\w*\b/,/tikves|vino|sok|kis|konz|sus|mesav|smrzn|zamrz|kuvan|pire|sos|mini|grilov|pohovan|cvet|secen|rezan|kroket|nun/],
 spinach:[/\bspanac\b/,/briket|smrzn|zamrz|kuvan|pire|sos|pelat|supa|kremast|pita|tost|baby|rolnic|roll|kasic|testen|sir|kas|doub/],
 sourCream:[/\b(?:kisela )?pavlaka\b/,/slatk|za kuvanj|za kolac|sprej|uht|biljn|veget|sos|namaz|kreme|soja|kokos|dezert\w*|tort|slag|sladoled|krastav|mirod|maslin|paradaj|parad/],
 cucumber:[/\bkrastav\w*\b/,/kis\w*|sirc|mariniran|konz|sos|salat|sok|kutij|korn|6-9|6 9|mar|amfis|cerio|dijam|podrav|umk|pik|kis|sir|krastavci|pavlak|med/],
 butter:[/\bmaslac\b|\bputer\b/,/bundev|lesnik|orah|namaz|biljn|margarin|kakao|kreme|kolac|sprej|kroasan|keks|bombon|cokolad|slan|bademov|susamov|kokos|kokic|kifl|bakl|baget|hrust|micro|herb|zacin|biber|tartuf|limun|malin|vanil|parmez|klement|estrag|mors|cimet|pistac|lesnik|bundev|sol|bel luk|slan|mekan/]
};
const forbidden=/\b(?:hrana|mack|ps[aei]|dog|cat|sapun|sampon|krema|kupka|posuda|solja|igracka|zacinska|seme|keks|kekse|smoothie|smuti|kakao|kikirik\w*|kiselis|so tasty|boom box|namaz|tortilj\w*|konzerv|mesano|smesa|dezert\w*|bombon|kolac|pauc|krem|sladoled|sok|napitak|pudin|gotov|sos|spf\w*|nivea|derm\w*|pavlod\w*|kos[aeu]\w*|coko|choco|cips|chips|kroket\w*|vafl\w*|losion|gel|deo|kupanj\w*|tus|zubn\w*|glade|boj[ae]|kos[ae]|sunc[ae]|sun|pran\w*|sredst\w*)\b/;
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
