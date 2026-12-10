import supportsData from './supports.json';
import {baseCode,connectionSides,intersects,polygon,transform,type Piece} from './domain';
type Foot={x:number;z:number};
const supports=supportsData as Record<string,Foot[]>;
function port(code:string,side:-1|1):[Foot,Foot]|null{
 const points=supports[baseCode(code)]??[];const candidates:{points:[Foot,Foot];score:number}[]=[];
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const a=points[i],b=points[j],length=Math.hypot(a.x-b.x,a.z-b.z),center=(a.x+b.x)/2;
  if(length>.49&&length<.57&&center*side>.04)candidates.push({points:[a,b],score:center*side});
 }
 return candidates.sort((a,b)=>b.score-a.score)[0]?.points??null;
}
function candidates(existing:Piece[],host:Piece,hostSide:-1|1,code:string,index:number):{piece:Piece;side:-1|1}[]{
 const sides=connectionSides(code);const hostPort=port(host.code,hostSide);if(!hostPort)return [];
 const hp=hostPort.map(f=>transform([f.x,f.z],host)),hm={x:(hp[0].x+hp[1].x)/2,z:(hp[0].z+hp[1].z)/2};
 const dx=hm.x-host.x,dz=hm.z-host.z,length=Math.hypot(dx,dz)||1;
 const result:{piece:Piece;side:-1|1}[]=[];
 for(const side of sides){const other=port(code,side);if(!other)continue;
  const hostAngle=Math.atan2(hp[1].z-hp[0].z,hp[1].x-hp[0].x),localAngle=Math.atan2(other[1].z-other[0].z,other[1].x-other[0].x);
  for(const flip of [0,Math.PI]){const angle=hostAngle-localAngle+flip,rotation=(angle*180/Math.PI+360)%360,probe={id:`p${index}`,code,x:0,z:0,rotation},q=other.map(f=>transform([f.x,f.z],probe));
   const mid={x:(q[0].x+q[1].x)/2,z:(q[0].z+q[1].z)/2};
   for(const gap of [.008,.012,.017,.021]){const piece={...probe,x:hm.x-mid.x+dx/length*gap,z:hm.z-mid.z+dz/length*gap};
    if(!existing.some(p=>intersects(p,piece))){result.push({piece,side});break;}
   }
  }
 }
 return result;
}
export function buildSequence(codes:readonly string[],target?:readonly [number,number]):Piece[]|null{
 const main=codes.filter(code=>code!=='CXT25');if(!main.length)return null;
 const first:Piece={id:'p0',code:main[0],x:0,z:0,rotation:0};
 let best:Piece[]|null=null,bestScore=Infinity;
 const evaluate=(pieces:Piece[])=>{if(!target)return 0;const points=pieces.flatMap(p=>polygon(p));let score=Infinity;
  for(let n=0;n<36;n++){const a=n*Math.PI/36,c=Math.cos(a),s=Math.sin(a),xs=points.map(p=>p.x*c-p.z*s),zs=points.map(p=>p.x*s+p.z*c),w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);score=Math.min(score,Math.abs(w-target[0])+Math.abs(d-target[1]));}return score;};
 const visit=(pieces:Piece[],i:number,hostSide:-1|1):void=>{if(i===main.length){const score=evaluate(pieces);if(score<bestScore){bestScore=score;best=pieces;}return;}const host=pieces.at(-1)!;for(const choice of candidates(pieces,host,hostSide,main[i],i)){const remaining=connectionSides(choice.piece.code).filter(side=>side!==choice.side);if(i+1<main.length&&!remaining.length)continue;visit([...pieces,choice.piece],i+1,remaining[0]??1);}};
 for(const side of connectionSides(first.code))visit([first],1,side);
 const pieces=best as Piece[]|null;if(!pieces)return null;
 if(codes.includes('CXT25')){
  const slot=codes.indexOf('CXT25'),before=slot-1,after=slot;
  const left=pieces[before],right=pieces[after];if(!left||!right)return null;
  const lp=(supports[baseCode(left.code)]??[]).map((f,index)=>({...transform([f.x,f.z],left),index}));
  const rp=(supports[baseCode(right.code)]??[]).map(f=>transform([f.x,f.z],right));
  const pairs=lp.flatMap(a=>rp.map(b=>({a,b,d:Math.hypot(a.x-b.x,a.z-b.z)}))).sort((a,b)=>a.d-b.d);if(!pairs.length)return null;
  const {a}=pairs[0];pieces.push({id:'accessory',code:'CXT25',x:a.x,z:a.z,rotation:0,hostId:left.id,foot:a.index});
 }
 return pieces;
}
