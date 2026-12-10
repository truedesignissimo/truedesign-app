// Contorni planimetrici ricavati dai componenti strutturali del CAD originale.
import fs from 'node:fs';
import {project} from '../code/project-outline.mjs';
const models={...JSON.parse(fs.readFileSync(new URL('./straight-meshes.json',import.meta.url))),...JSON.parse(fs.readFileSync(new URL('./special-meshes.json',import.meta.url)))};
const footprints={};
for(const [code,parts] of Object.entries(models)){
 const base=parts.filter(p=>p.role==='wood');
 if(!base.length)throw Error(`Base assente per ${code}`);
 footprints[code]=project(base);
 console.log(`${code}: ${footprints[code].outline.length} punti`);
}
fs.writeFileSync(new URL('./footprints.json',import.meta.url),JSON.stringify(footprints));
