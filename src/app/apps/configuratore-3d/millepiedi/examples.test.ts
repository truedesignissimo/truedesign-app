import {describe,expect,it} from 'vitest';
import {readSaved,initialPieces,removePiece} from './domain';
import {examples,randomExample} from './examples';

describe('composizioni di esempio',()=>{
 it('apre un esempio modificabile e valido',()=>{
  const pieces=initialPieces();
  expect(pieces.length).toBeGreaterThan(3);
  expect(readSaved(pieces)).toEqual(pieces);
  expect(removePiece(pieces,pieces[0].id).length).toBeLessThan(pieces.length);
 });
 it('offre esempi distinti, validi e indipendenti',()=>{
  expect(examples.map(e=>e.number)).toEqual([1,2,3,4,5,6]);
  for(const example of examples) expect(readSaved(example.pieces)).toEqual(example.pieces);
  const first=randomExample(null,()=>0);
  const next=randomExample(first.number,()=>0);
  expect(next.number).not.toBe(first.number);
  next.pieces[0].x=999;
  expect(examples.find(e=>e.number===next.number)?.pieces[0].x).not.toBe(999);
 });
 it('comprende gli elementi caratteristici dei disegni della scheda',()=>{
  const codes=(n:number)=>examples.find(e=>e.number===n)!.pieces.map(p=>p.code);
  expect(codes(1)).toEqual(expect.arrayContaining(['3L00','SL00','2C00','2L00','220W','BB00','TF0R','TLOR']));
  expect(codes(2)).toEqual(expect.arrayContaining(['3L00','2L00','330W','220W','BB00']));
  expect(codes(3)).toEqual(expect.arrayContaining(['2L00','2C00','A000','3L00','220W','BB00','TLOR']));
  expect(codes(5).filter(c=>c==='A000')).toHaveLength(2);
  expect(codes(6).filter(c=>c==='A000')).toHaveLength(2);
 });
});
