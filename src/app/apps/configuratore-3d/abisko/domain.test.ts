import {describe,it,expect} from 'vitest';
import {CATALOG,polygon,intersects,move,rotate,type Piece} from './domain';
describe('Geometria Abisko',()=>{
 it('usa i contorni CAD per ogni variante estratta',()=>{for(const p of CATALOG)expect(polygon({id:'a',code:p.code,x:0,z:0,rotation:0}).length,p.code).toBeGreaterThan(3);});
 it('sposta un modulo autonomo nella posizione libera più vicina',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const b:Piece={id:'b',code:'1000',x:3,z:0,rotation:0};
  expect(intersects(a,{...b,x:0})).toBe(true);
  const result=move([a,b],'b',{x:0,z:0});
  expect(result.error).toBeUndefined();
  expect(intersects(a,result.pieces[1])).toBe(false);
  expect(Math.hypot(result.pieces[1].x,result.pieces[1].z)).toBeLessThan(1);
 });
 it('allinea una seduta ruotata di 90 gradi a un lato compatibile',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const b:Piece={id:'b',code:'1C00',x:2,z:0,rotation:90};
  const result=move([a,b],'b',{x:.73,z:0});
  expect(result.error).toBeUndefined();
  expect(result.pieces[1].rotation % 180).toBeCloseTo(0,1);
  expect(intersects(a,result.pieces[1])).toBe(false);
 });
 it('ruota a passi di 30 gradi',()=>{const a:Piece={id:'a',code:'90CX',x:0,z:0,rotation:0};expect(rotate([a],'a',1).pieces[0].rotation).toBe(30);expect(rotate([a],'a',-1).pieces[0].rotation).toBe(330);});
});

describe('Braccioli e giunzioni',()=>{
 it('impedisce di usare come giunzione un lato con bracciolo',async()=>{
  const {connectionSides}=await import('./domain');
  expect(connectionSides('1L00')).toEqual([-1]);
  expect(connectionSides('1R00')).toEqual([1]);
  expect(connectionSides('1C00')).toEqual([-1,1]);
  expect(connectionSides('90CVL')).toEqual([-1]);
  expect(connectionSides('90CVR')).toEqual([1]);
  expect(connectionSides('1000')).toEqual([]);
  expect(connectionSides('2000')).toEqual([]);
 });
});

describe('Aggancio sui supporti',()=>{
 it('aggancia due sedute sui piedini condivisi',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const b:Piece={id:'b',code:'1C00',x:.73,z:0,rotation:0};
  const r=move([a,b],'b',{x:.73,z:0});
  expect(r.error).toBeUndefined();
  expect(Math.abs(r.pieces[1].x-.7)).toBeLessThan(.015);
 });
});

describe('Lati chiusi',()=>{
 it('non aggancia una poltrona indipendente',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const b:Piece={id:'b',code:'1000',x:.73,z:0,rotation:0};
  const r=move([a,b],'b',{x:.73,z:0});
  expect(r.pieces[1].x).toBeCloseTo(.73,3);
 });
});

describe('Rotazione di moduli adiacenti',()=>{
 it('trova spazio per ruotare una seduta già accostata',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const b:Piece={id:'b',code:'1C00',x:.7,z:0,rotation:0};
  const result=rotate([a,b],'a',1);
  expect(result.error).toBeUndefined();
  expect(result.pieces[0].rotation).toBe(30);
  expect(intersects(result.pieces[0],result.pieces[1])).toBe(false);
 });
});

describe('Aggancio curvo',()=>{
 it('riallinea una curva alle gambe di una seduta inclinata',()=>{
  const a:Piece={id:'a',code:'1R00',x:-.678,z:.405,rotation:315};
  const b:Piece={id:'b',code:'90CX',x:.04,z:.01,rotation:0};
  const r=move([a,b],'b',{x:.04,z:.01});
  expect(r.error).toBeUndefined();
  expect(Math.hypot(r.pieces[1].x,r.pieces[1].z)).toBeLessThan(.08);
 });
});

describe('Tavolino centrale',()=>{
 it('aggancia il tavolino a una gamba e lo sposta assieme alla seduta',()=>{
  const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};
  const t:Piece={id:'t',code:'CXT25',x:.35,z:.22,rotation:0};
  const connected=move([a,t],'t',{x:.35,z:.22});
  expect(connected.error).toBeUndefined();expect(connected.pieces[1].hostId).toBe('a');
  const shifted=move(connected.pieces,'a',{x:1,z:0});
  expect(shifted.pieces[1].x-connected.pieces[1].x).toBeCloseTo(1);
 });
});
