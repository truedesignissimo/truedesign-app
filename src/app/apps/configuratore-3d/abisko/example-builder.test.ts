import {describe,it,expect} from 'vitest';
import {EXAMPLE_CATALOG} from './example-catalog';
import {buildSequence} from './example-builder';
import {sharedSupports} from './support-layout';
describe('ricostruzione delle composizioni',()=>{
 for(const example of EXAMPLE_CATALOG)it(`esempio ${example.number}`,()=>{
  const pieces=buildSequence(example.codes);
  expect(pieces,`impossibile collegare ${example.codes.join(', ')}`).not.toBeNull();
  expect(pieces?.map(p=>p.code).sort()).toEqual([...example.codes].sort());
  const shared=sharedSupports(pieces!);
  expect(Object.values(shared).reduce((n,a)=>n+a.length,0)).toBeGreaterThanOrEqual(1);
 });
});
