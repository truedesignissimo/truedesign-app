import type {Piece} from './domain';

// Examples use the supported structural components from the technical sheet.
export const examples:{number:number;pieces:Piece[]}[]=[
 {number:2,pieces:[
  {id:'seat-3',code:'3L00',x:-.6,z:0,rotation:0},
  {id:'seat-2',code:'2L00',x:.9,z:0,rotation:180},
  {id:'back-3',code:'330W',x:0,z:0,rotation:0,hostId:'seat-3',side:1},
  {id:'back-2',code:'220W',x:0,z:0,rotation:0,hostId:'seat-2',side:1},
 ]},
 {number:3,pieces:[
  {id:'seat-end',code:'2L00',x:-1.2,z:.065,rotation:0},
  {id:'seat-middle',code:'2C00',x:0,z:.065,rotation:0},
  {id:'corner',code:'A000',x:.939,z:0,rotation:0},
  {id:'seat-3',code:'3L00',x:1.006,z:-1.239,rotation:90},
  {id:'back',code:'220W',x:0,z:0,rotation:0,hostId:'seat-middle',side:1},
 ]},
 {number:4,pieces:[
  {id:'seat-left',code:'2L00',x:-.6,z:0,rotation:0},
  {id:'seat-right',code:'2L00',x:.6,z:0,rotation:180},
  {id:'back',code:'220W',x:0,z:0,rotation:0,hostId:'seat-right',side:1},
  {id:'table',code:'TR02',x:0,z:0,rotation:0,hostId:'seat-left',side:1,slot:0},
 ]},
];

export function randomExample(previous:number|null,random:()=>number=Math.random){
 const choices=examples.filter(e=>e.number!==previous);
 const chosen=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
 return {number:chosen.number,pieces:chosen.pieces.map(p=>({...p}))};
}
