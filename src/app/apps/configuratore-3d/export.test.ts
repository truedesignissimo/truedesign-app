import {describe,it,expect} from 'vitest';
import rhino3dm from 'rhino3dm';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildPDF} from './export-pdf';
import meshes from './data/linea-meshes.json';
import {POST} from './export-3dm/route';
import {initialConfiguration,totals,createModule,type Configuration} from './domain';
describe('Linea CAD export',()=>{
 it('writes a readable millimetre 3DM with shared sides removed and named finishes',async()=>{
  const c=initialConfiguration(),response=await POST(new Request('http://localhost/export',{method:'POST',body:JSON.stringify(c)}));expect(response.status).toBe(200);
  const bytes=new Uint8Array(await response.arrayBuffer()),rhino=await rhino3dm(),doc=rhino.File3dm.fromByteArray(bytes);
  expect(doc.settings().modelUnitSystem).toBe(rhino.UnitSystem.Millimeters);expect(doc.objects().count).toBeGreaterThan(10);
  let maxX=0;const sides=new Set<string>();for(let i=0;i<doc.objects().count;i++){const o=doc.objects().get(i);if(/_(left|right)_/.test(o.attributes().name))sides.add(o.attributes().name);const mesh=o.geometry() as InstanceType<typeof rhino.Mesh>;for(let v=0;v<mesh.vertices().count;v++)maxX=Math.max(maxX,mesh.vertices().get(v)[0]);}
  expect(sides.size).toBe(3);expect(maxX).toBeCloseTo(totals(c).width*1000,1);doc.destroy();
 },20000);
 it('rejects invalid configurations before loading the CAD engine',async()=>{expect((await POST(new Request('http://localhost/export',{method:'POST',body:'{}'}))).status).toBe(400);});
 it('exports finite technical sheets for a single low module and a long composition',()=>{
  const logo=new Uint8Array(readFileSync('public/Assets/Logo True.png'));
  for(const count of [1,20]){const c:Configuration={version:1,modules:Array.from({length:count},()=>createModule('6001')),sides:Array(count+1).fill('6021')};const pdf=buildPDF(c,meshes,logo),output=pdf.output();expect(output).not.toContain('NaN');expect(output).not.toContain('Infinity');expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(count===1?3:7);if(process.env.LINEA_PDF_QA)writeFileSync(`/tmp/linea-pdf-${count}-modules.pdf`,new Uint8Array(pdf.output('arraybuffer')));}
 });
});
