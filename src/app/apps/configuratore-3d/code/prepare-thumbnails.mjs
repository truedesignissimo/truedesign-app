import {readFileSync,writeFileSync} from 'node:fs';

const meshes=JSON.parse(readFileSync(new URL('./meshes.json',import.meta.url)));

function hull(points){
 const sorted=points.sort(([ax,ay],[bx,by])=>ax-bx||ay-by);
 const turn=([ax,ay],[bx,by],[cx,cy])=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
 const half=sequence=>{
  const result=[];
  for(const point of sequence){
   while(result.length>1&&turn(result.at(-2),result.at(-1),point)<=0)result.pop();
   result.push(point);
  }
  return result.slice(0,-1);
 };
 return [...half(sorted),...half([...sorted].reverse())];
}

const thumbnails={};
for(const code of ['60RO','80RO','120RO','60SQ','75SQ','75RE','60RE','75TR','60TR','TL3R','TL4R']){
 const scale=code==='120RO'?1.5:1;
 const parts=meshes[code==='120RO'?'80RO':code];
 thumbnails[code]=parts.map(({role,p})=>{
  const projected=[];
  for(let i=0;i<p.length;i+=3){
   const x=p[i]*scale,y=p[i+1],z=p[i+2]*scale;
   projected.push([(x-z)*.707,(x+z)*.38-y+.2].map(v=>Math.round(v*1000)/1000));
  }
  return {role,points:hull(projected).map(point=>point.join(',')).join(' ')};
 }).sort((a,b)=>Number(b.role==='metal')-Number(a.role==='metal'));
}
writeFileSync(new URL('./thumbnails.json',import.meta.url),JSON.stringify(thumbnails,null,2)+'\n');
