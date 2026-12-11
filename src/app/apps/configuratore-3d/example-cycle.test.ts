import {describe,it,expect} from 'vitest';
import {createExampleCycle} from './example-cycle';
import {examples as millepiediExamples} from './millepiedi/examples';
import {initialPieces,readSaved} from './millepiedi/domain';
import {examples as codeExamples} from './code/examples';

describe('ciclo casuale degli esempi',()=>{
 it('mostra tutti gli esempi una volta, poi ripete lo stesso ordine',()=>{
  const next=createExampleCycle([1,2,3,4],1,()=>.23);
  const first=Array.from({length:4},()=>next()),second=Array.from({length:4},()=>next());
  expect(first).toHaveLength(4);expect(new Set(first).size).toBe(4);expect(first[0]).not.toBe(1);expect(second).toEqual(first);
 });
 it('gestisce un solo esempio senza bloccarsi',()=>{const next=createExampleCycle([1],1);expect(next()).toBe(1);expect(next()).toBe(1);});

 it('prosegue dall’esempio Millepiedi caricato automaticamente dal salvataggio',()=>{
  const keys=millepiediExamples.map(e=>JSON.stringify(e.pieces));
  const restored=readSaved(JSON.parse(keys[1]));
  expect(restored).toEqual(millepiediExamples[1].pieces);
  const next=createExampleCycle(keys,JSON.stringify(initialPieces()),()=>.999);
  expect(next(JSON.stringify(restored))).toBe(keys[2]);
 });

 it('prosegue dall’esempio Code dopo Ripristina progetto',()=>{
  const keys=codeExamples.map(e=>JSON.stringify(e.pieces));
  const restored=JSON.parse(keys[0]);
  const next=createExampleCycle(keys,null,()=>.999);
  expect(next(JSON.stringify(restored))).toBe(keys[1]);
 });

 it('mantiene la permutazione se Code ripristina un esempio a ciclo già iniziato',()=>{
  const next=createExampleCycle([1,2,3,4],2,()=>.999);
  expect(next()).toBe(1);
  expect([next(3),next(),next(),next(),next()]).toEqual([4,2,1,3,4]);
 });
});
