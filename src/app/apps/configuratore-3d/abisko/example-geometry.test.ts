import {describe,it,expect} from 'vitest';
import {EXAMPLE_GEOMETRY} from './example-geometry';
import {sharedSupports} from './support-layout';
import {intersects} from './domain';
describe('Esempi con posizioni ricostruite',()=>{
 for(const example of EXAMPLE_GEOMETRY)it(`esempio ${example.number}: gambe condivise e nessuna intersezione`,()=>{
  const shared=sharedSupports(example.pieces);
  expect(Object.values(shared).reduce((n,a)=>n+a.length,0)).toBeGreaterThanOrEqual(2);
  for(let i=0;i<example.pieces.length;i++)for(let j=i+1;j<example.pieces.length;j++)expect(intersects(example.pieces[i],example.pieces[j]),`${example.pieces[i].code}/${example.pieces[j].code}`).toBe(false);
 });
});
