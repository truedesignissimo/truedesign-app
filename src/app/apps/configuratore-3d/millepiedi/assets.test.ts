import {describe,it,expect} from 'vitest';
import meshes from './data/meshes.json';
import footprints from './data/footprints.json';
import {CATALOG} from './catalog';
import {BEAMS,tableMount} from './table-mount';
import {worldPose,mountingHeight,type Piece} from './domain';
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

describe('Fissaggio dei tavolini alla trave CAD',()=>{
 const beamParts:Record<string,number>={'2000':2,'3000':0,'2L00':2,'3L00':2,'2C00':2,'3C00':2};
 const library=meshes as MeshLibrary;
 const extents=(points:number[],axis:number)=>[Math.min(...points.filter((_,i)=>i%3===axis)),Math.max(...points.filter((_,i)=>i%3===axis))];
 for(const [code,index] of Object.entries(beamParts)){
  it(`usa la faccia reale della trave di ${code}, anche dopo una rotazione`,()=>{
   const beam=BEAMS[code],points=library[code][index].p;
   expect(extents(points,0)).toEqual([beam.minX,beam.maxX]);
   expect(extents(points,1)).toEqual([beam.minY,beam.maxY]);
   expect(extents(points,2)).toEqual([beam.minZ,beam.maxZ]);
   const host:Piece={id:'host',code,x:2,z:3,rotation:90};
   for(const tableCode of ['TF0R','TLOR','TL3R','TL4R'])for(const side of [1,-1] as const){
    const table:Piece={id:'table',code:tableCode,hostId:host.id,x:0,z:0,rotation:0,side};
    const mount=tableMount(table,host)!;
    const plate=library[tableCode][0].p;
    expect(extents(plate,0)[0]).toBe(0);
    const [minY,maxY]=extents(plate,1);
    expect((minY+maxY)/2+mountingHeight(table,[host,table])).toBeCloseTo((beam.minY+beam.maxY)/2,5);
    const pose=worldPose(table,[host,table]);
    expect(pose.x).toBeCloseTo(2-mount.local[1],5);
    expect(pose.z).toBeCloseTo(3+mount.local[0],5);
    if(tableCode==='TF0R'){
     expect(mount.local[1]).toBe(beam.maxZ);
     expect(mount.local[0]-.033).toBeGreaterThan(beam.frontMin);
     expect(mount.local[0]+.033).toBeLessThan(beam.frontMax);
    }else{
     expect(mount.local[0]).toBe(side===1?beam.maxX:beam.minX);
     expect(mount.local[1]).toBeCloseTo((beam.minZ+beam.maxZ)/2,5);
    }
   }
  });
 }
});
