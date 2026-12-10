import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)));
const models={...read('./straight-meshes.json'),...read('./special-meshes.json')},arms=read('./terminal-arms.json');
for(const [code,part] of Object.entries(arms))models[code]=[...models[code.slice(0,-1)],part];
function hull(points){points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),make=ps=>{const h=[];for(const p of ps){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p);}return h.slice(0,-1);};return [...make(points),...make([...points].reverse())];}
const result={};for(const [code,parts] of Object.entries(models)){
 const paths=[];for(const part of parts){const points=[],depth=[];for(let i=0;i<part.p.length;i+=3){const [x,y,z]=part.p.slice(i,i+3);points.push([(x-z)*.707,(x+z)*.38-y]);depth.push(x+z+y*.2);}
  const ring=hull(points);if(ring.length<3)continue;paths.push({role:part.role,depth:depth.reduce((a,b)=>a+b,0)/depth.length,points:ring.map(p=>p.map(x=>Math.round(x*1000)/1000))});}
 paths.sort((a,b)=>a.depth-b.depth);result[code]=paths;
}
fs.writeFileSync(new URL('./thumbnails.json',import.meta.url),JSON.stringify(result));
