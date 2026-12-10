import {describe,it,expect} from 'vitest';
import {sharedSupports} from './support-layout';
import {type Piece} from './domain';

describe('Gambe condivise Abisko',()=>{
 it('mantiene quattro gambe per un modulo isolato',()=>{const p:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0};expect(sharedSupports([p]).a).toEqual([]);});
 it('nasconde le due gambe duplicate quando due poltrone si accostano',()=>{const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0},b:Piece={id:'b',code:'1C00',x:.7,z:0,rotation:0};const r=sharedSupports([a,b]);expect(r.a).toEqual([]);expect(r.b).toHaveLength(2);});
 it('ripristina tutte le gambe se i moduli vengono separati',()=>{const a:Piece={id:'a',code:'1C00',x:0,z:0,rotation:0},b:Piece={id:'b',code:'1C00',x:2,z:0,rotation:0};expect(sharedSupports([a,b]).b).toEqual([]);});
});

describe('Gambe presenti nei modelli originali',()=>{
 it('elimina eventuali geometrie duplicate nello stesso modello CAD',()=>{
  const p:Piece={id:'a',code:'1000',x:0,z:0,rotation:0};
  expect(sharedSupports([p]).a.length).toBeGreaterThanOrEqual(1);
 });
});
