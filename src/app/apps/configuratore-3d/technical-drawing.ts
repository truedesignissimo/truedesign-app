import {layout,sideVisible,type Configuration} from './domain';
import type {MeshLibrary} from './render-assets';
export type Point3=[number,number,number];
export const project=([x,y,z]:Point3)=>[.866*x+.866*z,-.5*x+.5*z-y] as [number,number];
/** Orthographic visible box faces of the CAD panels, painter ordered for hidden lines. */
export function technicalFaces(c:Configuration,library:MeshLibrary){
 const faces:{points:[number,number][];depth:number}[]=[];
 for(const [index,row] of layout(c).entries())for(const data of library[row.module.code]){
  if(data.role==='hardware'||!sideVisible(c,index,data.role))continue;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<data.p.length;i+=3)for(let a=0;a<3;a++){const v=data.p[i+a]+(a===0?row.x:0);min[a]=Math.min(min[a],v);max[a]=Math.max(max[a],v);}
  const [x,y,z]=min,[X,Y,Z]=max;
  const polygons:Point3[][]=[[[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z]],[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],[[x,y,Z],[x,Y,Z],[X,Y,Z],[X,y,Z]]];
  for(const polygon of polygons)faces.push({points:polygon.map(project),depth:polygon.reduce((s,p)=>s-p[0]+p[1]+p[2],0)/4});
 }
 return faces.sort((a,b)=>a.depth-b.depth);
}
