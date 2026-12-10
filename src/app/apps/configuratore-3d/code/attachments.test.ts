import {describe,it,expect} from 'vitest';
import anchors from './anchors.json';
import {tableAttachment,accessoryOffset,rotate,type Piece} from './domain';

describe('innesti tavolini Code',()=>{
 it('colloca il piedino del tavolino sulla sede di un piedino del modulo',()=>{
  for(const code of [...Object.keys(anchors),'120RO'])for(const table of ['TL3R','TL4R']){
   const piece:Piece={id:'a',code,x:0,z:0,rotation:0,table};
   const {foot,angle,plateZ,removed}=tableAttachment(piece);
   const offset=accessoryOffset(piece,'table');
   expect(offset.x-Math.sin(angle)*plateZ).toBeCloseTo(foot.x,5);
   expect(offset.z+Math.cos(angle)*plateZ).toBeCloseTo(foot.z,5);
   expect(removed.length).toBeGreaterThanOrEqual(1);
  }
 });
 it('ruota di 30 gradi per ogni pressione in entrambe le direzioni',()=>{
  const a:Piece={id:'a',code:'120RO',x:0,z:0,rotation:0};
  expect(rotate([a],'a',1).pieces[0].rotation).toBe(30);
  expect(rotate([a],'a',-1).pieces[0].rotation).toBe(330);
 });
});
