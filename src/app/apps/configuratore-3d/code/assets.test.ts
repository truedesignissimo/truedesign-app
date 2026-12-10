import {describe,it,expect} from 'vitest';
import meshes from './meshes.json';
import outlines from './outlines.json';
import profiles from './profiles.json';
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
 it('usa in pianta le dimensioni effettive del modello CAD senza deformare la sagoma',()=>{
  for(const product of CATALOG.filter(p=>p.code!=='120RO')){
   const mesh=meshes[product.code as keyof typeof meshes].find(p=>p.role==='seat')!;
   const outline=outlines[product.code as keyof typeof outlines];
   const xs=mesh.p.filter((_,i)=>i%3===0),zs=mesh.p.filter((_,i)=>i%3===2);
   expect(Math.max(...outline.map(p=>p[0]))-Math.max(...xs),product.code).toBeCloseTo(0,2);
   expect(Math.min(...outline.map(p=>p[1]))-Math.min(...zs),product.code).toBeCloseTo(0,2);
  }
 });
 it('ricava dal CAD anche le proiezioni di schienali e tavolini',()=>{
  for(const code of ['60BR','75BR','60BA','80BA','TL3R','TL4R'] as const){
   expect(profiles[code].length,code).toBeGreaterThan(10);
   const parts=meshes[code].filter(p=>p.role===(code.startsWith('TL')?'table':'seat'));
   const xs=parts.flatMap(part=>part.p.filter((_,i)=>i%3===0));
   expect(Math.max(...profiles[code].map(p=>p[0]))-Math.max(...xs),code).toBeCloseTo(0,2);
  }
 });
});
