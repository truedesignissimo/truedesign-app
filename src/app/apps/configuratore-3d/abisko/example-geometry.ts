import type {Piece} from './domain';
// Esempi ricostruiti facendo coincidere le gambe dei modelli CAD.
export const EXAMPLE_GEOMETRY:{number:number;pieces:Piece[]}[]=[
 {number:1,pieces:[
  {id:'e1-chair',code:'1R00',x:-.678,z:.405,rotation:315},
  {id:'e1-curve',code:'90CX',x:0,z:0,rotation:0},
  {id:'e1-table',code:'TCS0',x:.705,z:.32,rotation:225},
 ]},
 {number:5,pieces:[
  {id:'e5-left',code:'1R00',x:-.678,z:.405,rotation:315},
  {id:'e5-curve',code:'90CX',x:0,z:0,rotation:0},
  {id:'e5-right',code:'1L00',x:.678,z:.405,rotation:45},
 ]},
];

import {EXAMPLE_CATALOG} from './example-catalog';
import {buildSequence} from './example-builder';
// Le posizioni sono ricavate facendo coincidere le coppie di gambe CAD;
// i due esempi misurati manualmente restano il riferimento per il layout.
const measures:Record<number,readonly [number,number]>={1:[2.16,1.15],2:[3.4,1.87],3:[3.88,1.15],4:[2.61,1],5:[2.26,1.15],6:[2.53,1.4],7:[2.57,1.05],8:[3.5,.9],9:[4.1,.9],10:[2.65,1.25],11:[5.6,2.7],12:[4.72,2.58]};
for(const example of EXAMPLE_CATALOG){
 if(EXAMPLE_GEOMETRY.some(e=>e.number===example.number))continue;
 const pieces=buildSequence(example.codes,measures[example.number]);
 if(!pieces)throw new Error(`Impossibile costruire esempio Abisko ${example.number}`);
 EXAMPLE_GEOMETRY.push({number:example.number,pieces});
}
EXAMPLE_GEOMETRY.sort((a,b)=>a.number-b.number);
