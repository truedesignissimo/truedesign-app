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
  expect(examples.length).toBeGreaterThan(1);
  for(const example of examples) expect(readSaved(example.pieces)).toEqual(example.pieces);
  const first=randomExample(null,()=>0);
  const next=randomExample(first.number,()=>0);
  expect(next.number).not.toBe(first.number);
  next.pieces[0].x=999;
  expect(examples.find(e=>e.number===next.number)?.pieces[0].x).not.toBe(999);
 });
});
