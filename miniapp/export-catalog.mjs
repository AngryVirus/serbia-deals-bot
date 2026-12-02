import fs from 'node:fs/promises';
import {catalogRows} from './catalog.mjs';
const input=process.argv[2],output=process.argv[3];
if(!input||!output)throw Error('Usage: node miniapp/export-catalog.mjs INPUT OUTPUT');
const snapshot=JSON.parse(await fs.readFile(input,'utf8'));
const offers=snapshot.sources.flatMap(s=>catalogRows(s.offers,s.source));
const data={schema:1,fetchedAt:snapshot.fetchedAt,license:'Serbian Open Data License',sources:snapshot.sources.map(s=>({alias:s.source.alias,name:s.source.name,date:s.date,count:offers.filter(o=>o.source===s.source.alias).length,url:`https://data.gov.rs/sr/datasets/${s.source.id}/`})),failures:snapshot.failures||[],offers};
await fs.writeFile(output+'.tmp',JSON.stringify(data,null,2)+'\n');await fs.rename(output+'.tmp',output);
console.log(JSON.stringify({offers:offers.length,ingredients:[...new Set(offers.map(o=>o.ingredient))].length,sources:data.sources.map(s=>({alias:s.alias,count:s.count,date:s.date}))}));
