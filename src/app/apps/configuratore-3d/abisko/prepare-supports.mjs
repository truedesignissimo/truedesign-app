import fs from 'node:fs';
const models={...JSON.parse(fs.readFileSync(new URL('./straight-meshes.json',import.meta.url))),...JSON.parse(fs.readFileSync(new URL('./special-meshes.json',import.meta.url)))};
const result={};
for(const [code,parts] of Object.entries(models)){
 const supports=[];
 for(const [index,part] of parts.entries()){
  if(part.role!=='metal')continue;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  part.p.forEach((value,i)=>{const axis=i%3;min[axis]=Math.min(min[axis],value);max[axis]=Math.max(max[axis],value);});
  if(min[1]<.02&&max[1]>.2&&max[0]-min[0]<.08&&max[2]-min[2]<.08)supports.push({index,x:(min[0]+max[0])/2,z:(min[2]+max[2])/2});
 }
 if(supports.length<(code==='CXT25'?1:3))throw new Error(`Gambe insufficienti per ${code}`);
 result[code]=supports;
}
fs.writeFileSync(new URL('./supports.json',import.meta.url),JSON.stringify(result));
