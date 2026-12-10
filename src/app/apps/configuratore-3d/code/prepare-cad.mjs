import fs from 'node:fs';
import {Box3,Vector3} from 'three';
import {TDSLoader} from 'three/examples/jsm/loaders/TDSLoader.js';
import {project} from './project-outline.mjs';
const file=process.argv[2];if(!file)throw Error('Provide the official Code 3DS file');
const bytes=fs.readFileSync(file),scene=new TDSLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');scene.updateMatrixWorld(true);
const objects=scene.children.map(mesh=>{const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld),box=new Box3().setFromBufferAttribute(geometry.getAttribute('position'));return {geometry,box,center:box.getCenter(new Vector3())};});
const regions={'60RO':[-10094,350],'80RO':[-10970,450],'60SQ':[-8112,350],'75SQ':[-9069,420],'75RE':[-6927,570],'60RE':[-5593,480],'75TR':[-4579,440],'60TR':[-3533,400]};
const result={};for(const [code,[center,radius]] of Object.entries(regions)){
 const selection=objects.filter(o=>Math.abs(o.center.x-center)<radius&&o.center.y>-1200&&o.center.y<-350&&o.box.max.z<400);
 const body=selection.find(o=>o.box.max.z>300);if(!body)throw Error('Missing '+code);
 const origin=body.box.getCenter(new Vector3());
 result[code]=selection.map(({geometry,box})=>{const position=geometry.getAttribute('position'),index=geometry.getIndex(),p=[],i=[];for(let n=0;n<position.count;n++)p.push(...[(position.getX(n)-origin.x)/1000,(position.getZ(n)+53)/1000,(origin.y-position.getY(n))/1000].map(x=>Math.round(x*100000)/100000));for(let n=0;n<(index?.count??position.count);n++)i.push(index?index.getX(n):n);return {role:box.max.z>300?'seat':'metal',p,i};});
 console.log(code,selection.length);
}
// Accessories are laid out separately in the manufacturer's source drawing.
for(const [code,ids] of Object.entries({'60BR':[35,36,37,38,39],'75BR':[52,53,54,55,56,57,58,59,60,61],'60BA':[0,1,2,3,4],'80BA':[7,8,9,10,11,12,13],'TL3R':[43,44,45,46],'TL4R':[40,41,42,47]})){
 const selection=ids.map(i=>objects[i]),box=selection.reduce((b,o)=>b.union(o.box),new Box3()),origin=box.getCenter(new Vector3());
 result[code]=selection.map(({geometry,box},objectIndex)=>{const position=geometry.getAttribute('position'),index=geometry.getIndex(),p=[],i=[];for(let n=0;n<position.count;n++)p.push(...[(position.getX(n)-origin.x)/1000,(position.getZ(n)+53)/1000,(origin.y-position.getY(n))/1000].map(x=>Math.round(x*100000)/100000));for(let n=0;n<(index?.count??position.count);n++)i.push(index?index.getX(n):n);return {role:(code.endsWith('BR')||code.endsWith('BA'))&&box.max.z>550?'seat':code.startsWith('TL')&&ids[objectIndex]===(code==='TL3R'?43:47)?'table':'metal',p,i};});
}
fs.writeFileSync(new URL('./meshes.json',import.meta.url),JSON.stringify(result));
// Convex projections of the actual upholstered shells for plan and collisions.
const nominal={'60RO':[.6,.6],'80RO':[.8,.8],'60SQ':[.6,.6],'75SQ':[.75,.75],'75RE':[1.05,.75],'60RE':[.9,.6],'75TR':[.75,.75],'60TR':[.6,.6]};
const outlines={},profiles={};for(const code of Object.keys(nominal)){
 const p=result[code].find(part=>part.role==='seat').p,points=[];for(let i=0;i<p.length;i+=3)points.push([Math.round(p[i]*10000)/10000,Math.round(p[i+2]*10000)/10000]);
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),half=[];
 for(const point of points){while(half.length>1&&cross(half[half.length-2],half[half.length-1],point)<=.000001)half.pop();half.push(point);}const lower=half.slice();half.length=0;for(const point of points.reverse()){while(half.length>1&&cross(half[half.length-2],half[half.length-1],point)<=.000001)half.pop();half.push(point);}outlines[code]=[...lower.slice(0,-1),...half.slice(0,-1)];
 profiles[code]=project(result[code].filter(part=>part.role==='seat')).outline;
}
for(const code of ['60BR','75BR','60BA','80BA','TL3R','TL4R']){
 const role=code.startsWith('TL')?'table':'seat';
 profiles[code]=project(result[code].filter(part=>part.role===role)).outline;
}
fs.writeFileSync(new URL('./outlines.json',import.meta.url),JSON.stringify(outlines));
fs.writeFileSync(new URL('./profiles.json',import.meta.url),JSON.stringify(profiles));
