import {describe,it,expect} from 'vitest';
import {CATALOG,add,move,rotate,remove,createExample,setBack,accessoryOffset,accessoryPolygon} from './domain';

describe('Code configurator',()=>{
 it('includes the nine seat modules in the technical sheet',()=>{
  expect(CATALOG.map(p=>p.code)).toEqual(expect.arrayContaining(['60RO','80RO','120RO','60SQ','75SQ','60TR','75TR','60RE','75RE']));
 });
 it('creates an editable composition without overlapping modules',()=>{
  const initial=createExample();expect(initial.length).toBeGreaterThan(1);
  const added=add(initial,'60SQ',{x:3,z:0});expect(added.pieces.length).toBe(initial.length+1);
  const id=added.pieces.at(-1)!.id;
  expect(move(added.pieces,id,{x:initial[0].x,z:initial[0].z}).error).toBeTruthy();
  expect(rotate(added.pieces,id).pieces.find(p=>p.id===id)!.rotation).toBe(90);
  expect(remove(added.pieces,id)).toEqual(initial);
 });
 it('consente solo gli schienali compatibili con la seduta',()=>{
  const seat=createExample()[0];
  expect(setBack([seat],seat.id,'60BR').error).toBeTruthy();
  expect(setBack([seat],seat.id,'75BR').pieces[0].back).toBe('75BR');
 });
 it('può orientare lo schienale sul lato opposto della seduta',()=>{
  const seat={id:'a',code:'75SQ',x:0,z:0,rotation:0,back:'75BR'};
  const opposite={...seat,backSide:-1 as const};
  expect(accessoryOffset(seat,'back').z).toBeLessThan(0);
  expect(accessoryOffset(opposite,'back').z).toBeGreaterThan(0);
  expect(accessoryPolygon(seat,'back').reduce((n,p)=>n+p.z,0)).toBeLessThan(0);
  expect(accessoryPolygon(opposite,'back').reduce((n,p)=>n+p.z,0)).toBeGreaterThan(0);
 });
 it('aggancia due moduli quadrati quando vengono accostati',()=>{
  const a={id:'a',code:'60SQ',x:0,z:0,rotation:0};
  const b={id:'b',code:'60SQ',x:1.5,z:0,rotation:0};
  const result=move([a,b],'b',{x:.68,z:.01});
  expect(result.error).toBeUndefined();
  expect(result.pieces[1].x).toBeCloseTo(.6,2);
 });
 it('ruota i moduli anche di 30 e 45 gradi',()=>{
  const piece={id:'a',code:'60RO',x:0,z:0,rotation:0};
  expect(rotate([piece],'a',1,30).pieces[0].rotation).toBe(30);
  expect(rotate([piece],'a',-1,45).pieces[0].rotation).toBe(315);
 });
 it('aggancia un modulo circolare ad una superficie piana',()=>{
  const a={id:'a',code:'60SQ',x:0,z:0,rotation:0};
  const b={id:'b',code:'60RO',x:.68,z:0,rotation:45};
  expect(move([a,b],'b',{x:.68,z:0}).pieces[1].x).toBeCloseTo(.6,2);
 });
 it('aggancia due moduli circolari anche lungo una diagonale',()=>{
  const a={id:'a',code:'60RO',x:0,z:0,rotation:0};
  const b={id:'b',code:'60RO',x:.5,z:.5,rotation:30};
  const q=move([a,b],'b',{x:.5,z:.5}).pieces[1];
  expect(Math.hypot(q.x,q.z)).toBeCloseTo(.6,2);
 });
 it('ruota un modulo accostato spostandolo quanto basta per evitare sovrapposizioni',()=>{
  const a={id:'a',code:'75SQ',x:0,z:0,rotation:0};
  const b={id:'b',code:'60SQ',x:.675,z:0,rotation:0};
  const result=rotate([a,b],'a',1,45);
  expect(result.error).toBeUndefined();
  expect(result.pieces[0].rotation).toBe(45);
 });
});
