import type {Piece} from './domain';

// Structural compositions from the six examples in the Millepiedi sheet.
const seat=(id:string,code:string,x:number,z:number,rotation=0):Piece=>({id,code,x,z,rotation});
const part=(id:string,code:string,hostId:string,side:1|-1=1,slot?:number):Piece=>({id,code,x:0,z:0,rotation:0,hostId,side,...(slot===undefined?{}:{slot})});
export const examples:{number:number;pieces:Piece[]}[]=[
 {number:1,pieces:[
  seat('a','3L00',-1.83,.4),seat('curve','SL00',-.465,.2),seat('b','2C00',.6,0),seat('c','2L00',1.8,0,180),
  part('back','220W','b'),part('arm','BB00','a',-1),part('front','TF0R','a',1),part('table','TLOR','c',-1),
 ]},
 {number:2,pieces:[
  seat('a','3L00',-.6,0),seat('b','2L00',.9,0,180),
  part('back-a','330W','a'),part('back-b','220W','b'),part('arm','BB00','a',-1),
 ]},
 {number:3,pieces:[
  seat('a','2L00',-1.2,.065),seat('b','2C00',0,.065),seat('corner','A000',.939,0),seat('c','3L00',1.006,-1.239,90),
  part('back','220W','b'),part('arm','BB00','c',-1),part('table','TLOR','a',-1),
 ]},
 {number:4,pieces:[
  seat('a','2L00',-.6,0),seat('b','2L00',.6,0,180),
  part('back','220W','b'),part('table','TR02','a',1,0),part('end-table','TLOR','a',-1),
 ]},
 {number:5,pieces:[
  seat('a','2L00',-2.739,.065),seat('b','3C00',-1.239,.065),seat('corner-a','A000',0,0),seat('corner-b','A000',.134,-.678,180),seat('c','2C00',1.073,-.743),seat('d','2L00',2.273,-.743,180),
  part('back-a','220W','a'),part('back-b','220W','c'),part('arm-a','BB00','a',1),part('arm-b','BB00','d',1),part('table-a','TL3R','a',-1),part('table-b','TL3R','d',-1),
 ]},
 {number:6,pieces:[
  seat('a','2L00',-2.739,.065),seat('b','3C00',-1.239,.065),seat('corner-a','A000',0,0),seat('middle','2C00',.067,-.939,90),seat('corner-b','A000',.134,-1.878,180),seat('c','2C00',1.073,-1.943),seat('d','2L00',2.273,-1.943,180),
  part('back-a','220W','a'),part('back-b','220W','c'),part('arm-a','BB00','a',1),part('arm-b','BB00','d',1),part('table-a','TL3R','a',-1),part('table-b','TL3R','d',-1),
 ]},
];
export function randomExample(previous:number|null,random:()=>number=Math.random){
 const choices=examples.filter(e=>e.number!==previous);
 const chosen=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
 return {number:chosen.number,pieces:chosen.pieces.map(p=>({...p}))};
}
