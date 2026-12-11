// Estrae i moduli rettilinei dalla tavola 3DS ufficiale di Abisko.
// Uso: node prepare-cad.mjs '/percorso/TRUE_Abisko seating_3D.3ds'
import fs from 'node:fs';
import {Box3, Vector3} from 'three';
import {TDSLoader} from 'three/examples/jsm/loaders/TDSLoader.js';

const input=process.argv[2];
if(!input)throw new Error('Indicare il file 3DS ufficiale di Abisko');
const bytes=fs.readFileSync(input);
const scene=new TDSLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
scene.updateMatrixWorld(true);
const objects=scene.children.map(mesh=>{
 const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
 const bounds=new Box3().setFromBufferAttribute(geometry.getAttribute('position'));
 return {geometry,bounds,center:bounds.getCenter(new Vector3())};
});
// Centri delle basi sulla tavola originale in millimetri. I suffissi L/R sono
// verificati sul prospetto frontale della scheda tecnica, non sulla vista dall'alto.
const variants={
 '1000':[2184,-7781,710], '2000':[5510,-4930,1610],
 '1L00':[893,-7746,710], '1C00':[-168,-7756,710], '1R00':[-1362,-7746,710],
 'L140':[-1065,-6343,1410], 'C140':[844,-6343,1410], 'R140':[2791,-6343,1410],
 'L160':[-1001,-4934,1610], 'C160':[1106,-4942,1610], 'R160':[3173,-4934,1610],
};
const meshes={};
for(const [code,[cx,cy,width]] of Object.entries(variants)){
 const items=objects.filter(o=>Math.abs(o.center.x-cx)<width/2+20&&Math.abs(o.center.y-cy)<360&&o.bounds.max.z<710);
 if(!items.some(o=>o.bounds.max.z>650)||!items.some(o=>o.center.z>300&&o.center.z<380))throw new Error(`Geometria incompleta: ${code}`);
 meshes[code]=items.map(({geometry,bounds,center})=>{
  const pos=geometry.getAttribute('position'),index=geometry.getIndex(),p=[],i=[];
  for(let n=0;n<pos.count;n++)p.push(...[(pos.getX(n)-cx)/1000,pos.getZ(n)/1000,(cy-pos.getY(n))/1000].map(v=>Math.round(v*100000)/100000));
  for(let n=0;n<(index?.count??pos.count);n++)i.push(index?index.getX(n):n);
  return {role:bounds.max.z>300?'seat':center.z>235&&(bounds.max.x-bounds.min.x)>300&&(bounds.max.y-bounds.min.y)>300?'wood':'metal',p,i};
 });
 console.log(`${code}: ${items.length} parti`);
}
// AB 3000: versione lunga di AB 2000, mantenendo invariati braccioli e gambe.
meshes['3000']=meshes['2000'].map(part=>{
 let min=Infinity,max=-Infinity;for(let i=0;i<part.p.length;i+=3){min=Math.min(min,part.p[i]);max=Math.max(max,part.p[i]);}
 const narrow=max-min<.25,side=(min+max)/2>=0?1:-1;
 return {...part,p:part.p.map((v,i)=>i%3===0?Math.round((narrow?v+side*.195:v*(2/1.61))*100000)/100000:v)};
});
fs.writeFileSync(new URL('./straight-meshes.json',import.meta.url),JSON.stringify(meshes));
// Elementi curvi e tavolini: le parti sono individuate dalla posizione nella
// tavola CAD. La forma della seduta e i bordi non sono approssimati.
const other={
 '90CV':[-1185,-3518,[138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154]],
 '45CV':[374,-3470,[155,156,157,158,159,160,161,162,163,164,165]],
 '90CX':[2044,-3442,Array.from({length:15},(_,i)=>123+i)],
 '45CX':[3852,-3441,Array.from({length:13},(_,i)=>110+i)],
 '5P0R':[6716,-8729,[30,31,32,33,34,35]],
 '3P00':[4567,-8524,[22,23,24,25,26,27]],
 'CXT25':[8073,-8289,[0,1,2]],
 'TCX0':[-217,-9210,[17,18,19,20,21]],
 'TCV0':[-1568,-9170,[36,37,38,39,40]],
 'TCS0':[940,-9283,[3,4,5,6,7]],
 'TCC0':[1959,-9286,[8,9,10,11,12,13,14,15,16]],
};
const special={};
for(const [code,[cx,cy,ids]] of Object.entries(other)){
 const parts=ids.map(id=>objects[id]);
 special[code]=parts.map(({geometry,bounds,center})=>{
  const pos=geometry.getAttribute('position'),index=geometry.getIndex(),p=[],i=[];
  for(let n=0;n<pos.count;n++)p.push(...[(pos.getX(n)-cx)/1000,pos.getZ(n)/1000,(cy-pos.getY(n))/1000].map(v=>Math.round(v*100000)/100000));
  for(let n=0;n<(index?.count??pos.count);n++)i.push(index?index.getX(n):n);
  return {role:code==='CXT25'?(center.z>500?'wood':'metal'):bounds.max.z>300?'seat':center.z>235&&(bounds.max.x-bounds.min.x)>300&&(bounds.max.y-bounds.min.y)>300?'wood':'metal',p,i};
 });
 if(code==='3P00'){const leg=special[code][0];special[code].push({...leg,p:leg.p.map((v,i)=>i%3===2?v+.686:v)});}
 console.log(`${code}: ${parts.length} parti`);
}
fs.writeFileSync(new URL('./special-meshes.json',import.meta.url),JSON.stringify(special));
