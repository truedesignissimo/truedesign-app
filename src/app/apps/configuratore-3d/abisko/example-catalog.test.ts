import {describe,it,expect} from 'vitest';
import {EXAMPLE_CATALOG} from './example-catalog';
describe('Riferimenti degli esempi Abisko',()=>{
 it('include tutti i dodici esempi numerati',()=>expect(EXAMPLE_CATALOG.map(e=>e.number)).toEqual(Array.from({length:12},(_,i)=>i+1)));
 it('mantiene elementi e accessori ripetuti delle composizioni',()=>{
  expect(EXAMPLE_CATALOG[1].codes.filter(c=>c==='TCX0')).toHaveLength(2);
  expect(EXAMPLE_CATALOG[2].codes.filter(c=>c==='1C00')).toHaveLength(2);
  expect(EXAMPLE_CATALOG[10].codes).toContain('CXT25');
  expect(EXAMPLE_CATALOG[11].codes).toContain('CXT25');
 });
});
