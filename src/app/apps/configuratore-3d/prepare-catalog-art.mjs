// Assembla illustrazioni assonometriche dai modelli CAD gia presenti.
import fs from 'node:fs';
const read=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url)));
const linea=read('./data/linea-meshes.json'),mp=read('./millepiedi/data/meshes.json'),code=read('./code/meshes.json'),ab={...read('./abisko/straight-meshes.json'),...read('./abisko/special-meshes.json')};
const scenes={
 linea:[{parts:linea['10302'],x:-.42,z:0}],
 millepiedi:[{parts:mp['2L00'],x:0,z:0},{parts:mp['220W'],x:0,z:0}],
 code:[{parts:code['75RE'],x:-.36,z:0},{parts:code['60RO'],x:.55,z:.04}],
 abisko:[{parts:ab['1R00'],x:-.678,z:.405,rotation:315},{parts:ab['90CX'],x:0,z:0},{parts:ab['TCS0'],x:.705,z:.32,rotation:225}],
};
function hull(points){points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),make=ps=>{const h=[];for(const p of ps){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p);}return h.slice(0,-1);};return [...make(points),...make([...points].reverse())];}
const result={};for(const [name,items] of Object.entries(scenes)){
 const paths=[];for(const item of items)for(const part of item.parts){const points=[],depth=[],top=[];let a=(item.rotation??0)*Math.PI/180;for(let i=0;i<part.p.length;i+=3){let [px,y,pz]=part.p.slice(i,i+3),x=item.x+px*Math.cos(a)-pz*Math.sin(a),z=item.z+px*Math.sin(a)+pz*Math.cos(a);const projected=[(x-z)*.707,(x+z)*.38-y];points.push(projected);if(name==='code'&&part.role==='seat'&&y>.36)top.push(projected);depth.push(x+z+y*.2);}
  const ring=hull(points);if(ring.length<3)continue;const z=depth.reduce((a,b)=>a+b,0)/depth.length;paths.push({role:name==='code'&&part.role==='seat'?'seatSide':part.role,depth:z,points:ring.map(p=>p.map(x=>Math.round(x*1000)/1000))});if(top.length>3){const upper=hull(top);paths.push({role:'seatTop',depth:z,points:upper.map(p=>p.map(x=>Math.round(x*1000)/1000))});}}
 if(name==='code'){const order={metal:0,seatSide:1,seatTop:2};paths.sort((a,b)=>(order[a.role]??0)-(order[b.role]??0)||a.depth-b.depth);}else paths.sort((a,b)=>a.depth-b.depth);const pts=paths.flatMap(p=>p.points),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys),w=maxx-minx,h=maxy-miny,pad=Math.max(w,h)*.15;
 result[name]={viewBox:[minx-pad,miny-pad,w+2*pad,h+2*pad].map(v=>Math.round(v*1000)/1000).join(' '),paths};
}
fs.writeFileSync(new URL('./catalog-illustrations.json',import.meta.url),JSON.stringify(result));
