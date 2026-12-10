import {describe,it,expect} from 'vitest';
import {intersects,polygon,remove,rotate,type Piece} from './domain';
import {examples,examplePieces,randomExample} from './examples';

describe('esempi Code della scheda tecnica',()=>{
 it('comprende tutte e quattro le configurazioni e gli accessori indicati',()=>{
  expect(examples.map(e=>e.number)).toEqual([1,2,3,4]);
  const expected=[
   {seats:{'75TR':1,'75SQ':2,'75RE':3},backs:1,tables:2},
   {seats:{'75TR':1,'75SQ':1,'75RE':2,'80RO':1},backs:1,tables:0},
   {seats:{'75TR':1,'75SQ':2,'75RE':2},backs:1,tables:1},
   {seats:{'75TR':1,'75SQ':2,'75RE':1,'80RO':1},backs:1,tables:1},
  ];
  for(const [index,example] of examples.entries()){
   const counts:Record<string,number>={};for(const p of example.pieces)counts[p.code]=(counts[p.code]??0)+1;
   expect(counts).toEqual(expected[index].seats);
   expect(example.pieces.filter(p=>p.back)).toHaveLength(expected[index].backs);
   expect(example.pieces.filter(p=>p.table)).toHaveLength(expected[index].tables);
   for(let i=0;i<example.pieces.length;i++)for(let j=0;j<i;j++)expect(intersects(example.pieces[i],example.pieces[j]),`esempio ${example.number}`).toBe(false);
  }
  expect(examplePieces(3).find(p=>p.back)?.backSide).toBe(-1);
 });
 it('crea configurazioni indipendenti e modificabili',()=>{
  const pieces=examplePieces(2),id=pieces[0].id;
  expect(remove(pieces,id)).toHaveLength(pieces.length-1);
  expect(rotate(pieces,id).pieces.find(p=>p.id===id)?.rotation).not.toBe(pieces[0].rotation);
  pieces[0].x=100;
  expect(examplePieces(2)[0].x).not.toBe(100);
  expect(randomExample(2,()=>0).number).not.toBe(2);
 });
 it('dispone i moduli accostati come nelle quattro planimetrie',()=>{
  const joins=[
   [['tri','sq-r'],['sq-r','re-r'],['tri','re-top'],['tri','sq-low'],['sq-low','re-low']],
   [['tri','sq-l'],['sq-l','re-l'],['tri','re-diag']],
   [['tri','sq-r'],['sq-r','re-r'],['tri','sq-low'],['sq-low','re-low']],
   [['tri','re-r'],['tri','sq-top'],['tri','sq-low']],
  ];
  function gap(a:Piece,b:Piece){const aa=polygon(a),bb=polygon(b);let best=Infinity;for(const [points,edges] of [[aa,bb],[bb,aa]])for(const p of points)for(let i=0;i<edges.length;i++){const u=edges[i],v=edges[(i+1)%edges.length],dx=v.x-u.x,dz=v.z-u.z,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p.x-u.x)*dx+(p.z-u.z)*dz)/l));best=Math.min(best,Math.hypot(p.x-u.x-t*dx,p.z-u.z-t*dz));}return best;}
  for(const [index,example] of examples.entries())for(const [a,b] of joins[index])expect(gap(example.pieces.find(p=>p.id===a)!,example.pieces.find(p=>p.id===b)!),`${example.number}: ${a}/${b}`).toBeLessThan(.025);
 });
});
