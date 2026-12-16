import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {CATALOG} from './domain';

it('provides a CAD seat silhouette and separate metal supports for each Code module',()=>{
 const thumbnails=JSON.parse(readFileSync(new URL('./thumbnails.json',import.meta.url),'utf8'));
 for(const {code} of CATALOG){
  expect(thumbnails[code],code).toEqual(expect.arrayContaining([
   expect.objectContaining({role:'seat'}),
   expect.objectContaining({role:'metal'}),
  ]));
 }
});
