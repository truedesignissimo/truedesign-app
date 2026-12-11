import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import meshes from './straight-meshes.json';

describe('CAD Abisko: elementi rettilinei',()=>{
 it('comprende le varianti con i tre materiali e le misure della scheda',()=>{
  const widths:Record<string,number>={ '1000':.71,'2000':1.61,'3000':2,'1L00':.71,'1C00':.71,'1R00':.71,L140:1.41,C140:1.41,R140:1.41,L160:1.61,C160:1.61,R160:1.61};
  for(const [code,parts] of Object.entries(meshes)){
   const xs=parts.flatMap(part=>part.p.filter((_,i)=>i%3===0));
   expect(Math.max(...xs)-Math.min(...xs),code).toBeCloseTo(widths[code],1);
   expect(parts.map(part=>part.role),code).toEqual(expect.arrayContaining(['seat','wood','metal']));
  }
  expect(Object.keys(meshes)).toHaveLength(12);
 });
});

describe('CAD Abisko: elementi curvi e tavolini',()=>{
 it('estrae le quattro geometrie curve e i quattro tavolini originali',async()=>{
  const {default:models}=await import('./special-meshes.json');
  const widths:Record<string,number>={ '90CV':1.32,'45CV':1.12,'90CX':1.27,'45CX':1.37,CXT25:.25,'3P00':2.1,'5P0R':1.1,TCX0:.70,TCV0:.72,TCS0:.60,TCC0:.48};
  for(const [code,parts] of Object.entries(models)){
   let min=Infinity,max=-Infinity;
   for(const part of parts)for(let i=0;i<part.p.length;i+=3){min=Math.min(min,part.p[i]);max=Math.max(max,part.p[i]);}
   expect(Math.abs((max-min)-widths[code]),code).toBeLessThan(.08);
   expect(parts.map(part=>part.role),code).toEqual(expect.arrayContaining((code.startsWith('T')||code==='CXT25')?['wood','metal']:['seat','wood','metal']));
  }
  expect(Object.keys(models)).toHaveLength(11);
 });
 it('ha un contorno CAD utilizzabile per ciascun elemento',async()=>{
  const {default:models}=await import('./special-meshes.json');
  const {default:outlines}=await import('./footprints.json');
  for(const code of [...Object.keys(meshes),...Object.keys(models)]){
   const outline=outlines[code as keyof typeof outlines];
   expect(outline?.outline.length,code).toBeGreaterThan(3);
  }
 });
});

describe('AB 3000',()=>{
 it('richiede una nuova versione delle geometrie 3D con AB3000',()=>{
  const viewer=readFileSync(new URL('./viewer.tsx',import.meta.url),'utf8');
  expect(viewer).toMatch(/fetch\(['"]\/apps\/configuratore-3d\/abisko\/meshes\?v=ab3000['"]/);
 });

 it('allunga AB 2000 a 200 cm preservando la larghezza dei braccioli',()=>{
  const original=meshes['2000'].filter(part=>part.role==='seat').map(part=>part.p.filter((_,i)=>i%3===0));
  const longer=meshes['3000'].filter(part=>part.role==='seat').map(part=>part.p.filter((_,i)=>i%3===0));
  expect(original.length).toBe(longer.length);
  for(let i=0;i<original.length;i++){const w=Math.max(...original[i])-Math.min(...original[i]),next=Math.max(...longer[i])-Math.min(...longer[i]);if(w<.25)expect(next).toBeCloseTo(w,4);}
  const xs=meshes['3000'].flatMap(part=>part.p.filter((_,i)=>i%3===0));
  expect(Math.max(...xs)-Math.min(...xs)).toBeCloseTo(2,1);
 });
});
