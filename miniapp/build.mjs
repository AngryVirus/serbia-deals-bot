import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),out=path.join(root,'dist');
await fs.mkdir(path.join(out,'data'),{recursive:true});
for(const file of ['index.html','style.css','app.js','planner.js','pantry.js','recipes.js','more-recipes.js','icon.svg','manifest.webmanifest'])await fs.copyFile(path.join(root,file),path.join(out,file));
await fs.copyFile(path.join(root,'data/catalog.json'),path.join(out,'data/catalog.json'));
console.log('Static Mini App built in '+out);
