import fronts from './data/fronts.json';
import {layout,sideVisible,type Configuration} from './domain';
export type ElevationPart={role:string;x:number;y:number;width:number;height:number;finish:string;sideIndex?:number};
export function elevationParts(c:Configuration,index:number):ElevationPart[]{
 const m=c.modules[index];if(!m)return [];
 return fronts[m.code as keyof typeof fronts].filter(s=>sideVisible(c,index,String(s[0]))).map(s=>{
  const [role,x,y,width,height]=s;const side=role==='left'||role==='right';const sideIndex=role==='left'?index:index+1;
  return {role:String(role),x:Number(x),y:Number(y),width:Number(width),height:Number(height),finish:side?c.sides[sideIndex]:role==='door'?m.door:m.frame,...(side?{sideIndex}:{})};
 }).sort((a,b)=>Number(a.role==='door')-Number(b.role==='door'));
}
export function elevationSlot(c:Configuration,x:number){
 const rows=layout(c);const i=rows.findIndex(row=>x<row.x+row.product.width/2);return i<0?rows.length:i;
}
