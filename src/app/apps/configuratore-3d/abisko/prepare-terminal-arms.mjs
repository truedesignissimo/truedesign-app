import fs from 'node:fs';
const straight=JSON.parse(fs.readFileSync(new URL('./straight-meshes.json',import.meta.url)));
const supports=JSON.parse(fs.readFileSync(new URL('./supports.json',import.meta.url)));
const result={};
for(const base of ['90CV','45CV','90CX','45CX'])for(const [suffix,side,sourceCode] of [['L',1,'1L00'],['R',-1,'1R00']]){
 const arm=straight[sourceCode].find(p=>{
  if(p.role!=='seat')return false;let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
  for(let i=0;i<p.p.length;i+=3){xmin=Math.min(xmin,p.p[i]);xmax=Math.max(xmax,p.p[i]);ymin=Math.min(ymin,p.p[i+1]);ymax=Math.max(ymax,p.p[i+1]);}
  return xmax-xmin<.13&&ymax-ymin>.2;
 });
 if(!arm)throw Error(`Bracciolo mancante ${sourceCode}`);
 const feet=supports[base].filter(p=>p.x*side>.02).sort((a,b)=>a.z-b.z);
 const a=feet[0],b=feet.at(-1),angle=Math.atan2(-(b.x-a.x),b.z-a.z),cos=Math.cos(angle),sin=Math.sin(angle),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
 const xs=arm.p.filter((_,i)=>i%3===0),zs=arm.p.filter((_,i)=>i%3===2),centerX=(Math.min(...xs)+Math.max(...xs))/2,centerZ=(Math.min(...zs)+Math.max(...zs))/2;
 const p=[];for(let i=0;i<arm.p.length;i+=3){const x=arm.p[i]-centerX,z=arm.p[i+2]-centerZ;p.push(mid.x+x*cos-z*sin,arm.p[i+1],mid.z+x*sin+z*cos);}
 result[base+suffix]={role:'seat',p:p.map(n=>Math.round(n*100000)/100000),i:arm.i};
}
fs.writeFileSync(new URL('./terminal-arms.json',import.meta.url),JSON.stringify(result));
