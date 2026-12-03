import rhino3dm from 'rhino3dm';
import meshes from '../data/linea-meshes.json';
import {validConfiguration,layout,sideVisible,colorHex} from '../domain';
export const runtime='nodejs';
let engine:ReturnType<typeof rhino3dm>|undefined;
export async function POST(request:Request){
 const body=await request.text();if(body.length>32000)return new Response('Configuration too large',{status:413});
 let config:unknown;try{config=JSON.parse(body);}catch{return new Response('Invalid JSON',{status:400});}
 if(!validConfiguration(config)||!config.modules.length)return new Response('Invalid configuration',{status:400});
 const rhino=await(engine??=rhino3dm());const doc=new rhino.File3dm();
 doc.settings().modelUnitSystem=rhino.UnitSystem.Millimeters;doc.applicationName='True Design Configuratore 3D';
 doc.applicationDetails='Composizione Linea. Mesh CAD in mm, Z verticale. Non contiene superfici NURBS.';
 try{
  for(const [index,row] of layout(config).entries())for(const data of meshes[row.module.code as keyof typeof meshes]){
   if(!sideVisible(config,index,data.role))continue;
   const mesh=new rhino.Mesh();
   const vertices=mesh.vertices(),faces=mesh.faces();
   for(let i=0;i<data.p.length;i+=3)vertices.add((data.p[i]+row.x)*1000,-data.p[i+2]*1000,data.p[i+1]*1000);
   for(let i=0;i<data.i.length;i+=3)faces.addTriFace(data.i[i],data.i[i+1],data.i[i+2]);
   mesh.normals().computeNormals();
   const finish=data.role==='left'?config.sides[index]:data.role==='right'?config.sides[index+1]:data.role==='door'?row.module.door:row.module.frame;
   const hex=data.role==='hardware'?'#272727':finish==='oak'?'#b58f65':colorHex(finish);
   const [r,g,b]=hex.slice(1).match(/../g)!.map(c=>parseInt(c,16));
   const attr=new rhino.ObjectAttributes();attr.name=`${index+1}_LN${row.module.code}_${data.role}_${finish}`;attr.objectColor={r,g,b,a:255};attr.colorSource=rhino.ObjectColorSource.ColorFromObject;
   attr.setUserString('moduleId',row.module.id);attr.setUserString('finish',finish);doc.objects().addMesh(mesh,attr);
   // Embind wrappers own WASM allocations even after the document has copied them.
   for(const value of [vertices,faces,mesh,attr])(value as unknown as {delete:()=>void}).delete();
  }
  const bytes=doc.toByteArray();return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="True-Linea-composizione.3dm"','Cache-Control':'no-store'}});
 }finally{doc.destroy();(doc as unknown as {delete:()=>void}).delete();}
}
