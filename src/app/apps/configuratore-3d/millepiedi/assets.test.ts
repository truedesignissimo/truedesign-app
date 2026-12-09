import {describe,it,expect} from 'vitest';
import meshes from './data/meshes.json';
import footprints from './data/footprints.json';
import {CATALOG} from './catalog';
import type {MeshLibrary} from '../render-assets';
describe('Millepiedi: asset CAD e proiezioni',()=>{
 it('ogni elemento disponibile ha mesh originali e sagoma coerente con gli ingombri',()=>{
  const library=meshes as MeshLibrary;
  expect(Object.keys(library).sort()).toEqual(CATALOG.map(p=>p.code).sort());
  for(const product of CATALOG){
   const data=library[product.code],plan=footprints[product.code as keyof typeof footprints];
   expect(data.length,product.code).toBeGreaterThan(0);
   let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity,maxY=-Infinity;
   for(const part of data){expect(part.p.every(Number.isFinite),product.code).toBe(true);expect(part.i.length%3).toBe(0);
    expect(part.i.every(i=>Number.isInteger(i)&&i>=0&&i<part.p.length/3),product.code).toBe(true);
    for(let i=0;i<part.p.length;i+=3){minX=Math.min(minX,part.p[i]);maxX=Math.max(maxX,part.p[i]);minZ=Math.min(minZ,part.p[i+2]);maxZ=Math.max(maxZ,part.p[i+2]);maxY=Math.max(maxY,part.p[i+1]);}
   }
   expect(maxX-minX).toBeCloseTo(plan.width,3);expect(maxZ-minZ).toBeCloseTo(plan.depth,3);expect(maxY).toBeCloseTo(plan.yMax,4);
   expect(Math.abs(Math.min(...plan.outline.map(p=>p[0]))-minX)).toBeLessThan(.003);
   expect(Math.abs(Math.max(...plan.outline.map(p=>p[1]))-maxZ)).toBeLessThan(.003);
  }
 });
 it('conserva il foro della panca circolare nel disegno 2D',()=>{
  expect(footprints['5P0R'].holes).toHaveLength(1);
  expect(footprints['5P0R'].holes[0].length).toBeGreaterThan(8);
 });
});
