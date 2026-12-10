import {describe,it,expect} from 'vitest';
import meshes from './meshes.json';
import outlines from './outlines.json';
import {CATALOG} from './domain';
describe('modelli Code',()=>{
 it('ha geometrie e profili per i moduli presenti nel modello originale',()=>{
  for(const product of CATALOG.filter(p=>p.code!=='120RO')){
   const parts=meshes[product.code as keyof typeof meshes];
   expect(parts.length,product.code).toBeGreaterThan(0);
   expect(parts.some(p=>p.role==='seat'),product.code).toBe(true);
   expect(outlines[product.code as keyof typeof outlines].length,product.code).toBeGreaterThan(3);
  }
 });
 it('separa tavolini e struttura in materiali distinti',()=>{
  for(const code of ['TL3R','TL4R'] as const)expect(meshes[code].map(p=>p.role)).toEqual(expect.arrayContaining(['table','metal']));
 });
});
