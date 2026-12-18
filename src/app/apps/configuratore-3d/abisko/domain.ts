import footprints from './footprints.json';
import supportData from './supports.json';

export type Point={x:number;z:number};
export type Piece=Point&{id:string;code:string;rotation:number;hostId?:string;foot?:number;fabric?:string;wood?:string;metal?:string};
export const CATALOG=[
 {code:'1000',name:'Poltrona indipendente'},{code:'2000',name:'Divano indipendente 2 posti'},{code:'3000',name:'Divano indipendente 3 posti'},
 {code:'3P00',name:'Panca'},{code:'5P0R',name:'Pouf'},
 {code:'1L00',name:'Poltrona sinistra'},{code:'1C00',name:'Poltrona centrale'},{code:'1R00',name:'Poltrona destra'},
 {code:'L140',name:'Divano sinistro 140'},{code:'C140',name:'Divano centrale 140'},{code:'R140',name:'Divano destro 140'},
 {code:'L160',name:'Divano sinistro 160'},{code:'C160',name:'Divano centrale 160'},{code:'R160',name:'Divano destro 160'},
 {code:'90CV',name:'Curvo convesso 90°'},{code:'45CV',name:'Curvo convesso 45°'},
 {code:'90CX',name:'Curvo concavo 90°'},{code:'45CX',name:'Curvo concavo 45°'},
 ...['90CV','45CV','90CX','45CX'].flatMap(code=>[{code:code+'L',name:`${code} terminale sinistro`},{code:code+'R',name:`${code} terminale destro`}]),
 {code:'CXT25',name:'Tavolino centrale Ø 25'},{code:'TCX0',name:'Tavolino concavo'},{code:'TCV0',name:'Tavolino convesso'},
 {code:'TCS0',name:'Tavolino quadrato'},{code:'TCC0',name:'Tavolino rettangolare'},
] as const;
const data=footprints as Record<string,{outline:number[][];holes:number[][]}>;
export const PRODUCT=Object.fromEntries(CATALOG.map(p=>[p.code,p]));
export function transform([x,z]:number[],piece:Piece):Point{const a=piece.rotation*Math.PI/180;return {x:piece.x+x*Math.cos(a)-z*Math.sin(a),z:piece.z+x*Math.sin(a)+z*Math.cos(a)};}
export function baseCode(code:string){return /^(90CV|45CV|90CX|45CX)[LR]$/.test(code)?code.slice(0,-1):code;}
export function firstFoot(piece:Piece):Point{const foot=(supportData as Record<string,{x:number;z:number}[]>)[baseCode(piece.code)]?.[0];return foot?transform([foot.x,foot.z],piece):{x:piece.x,z:piece.z};}
export function polygon(piece:Piece):Point[]{return data[baseCode(piece.code)].outline.map(p=>transform(p,piece));}
function intervals(points:Point[],z:number):[number,number][]{const cuts:number[]=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if((a.z>z)!==(b.z>z))cuts.push(a.x+(z-a.z)*(b.x-a.x)/(b.z-a.z));}cuts.sort((a,b)=>a-b);const result:[number,number][]=[];for(let i=0;i+1<cuts.length;i+=2)result.push([cuts[i],cuts[i+1]]);return result;}
// Even-odd scanlines handle the concave CAD profiles, including curved modules.
export function intersects(a:Piece,b:Piece):boolean{if(a.code==='CXT25'||b.code==='CXT25')return false;const aa=polygon(a),bb=polygon(b),lo=Math.max(Math.min(...aa.map(p=>p.z)),Math.min(...bb.map(p=>p.z))),hi=Math.min(Math.max(...aa.map(p=>p.z)),Math.max(...bb.map(p=>p.z)));if(hi-lo<.005)return false;const steps=Math.max(2,Math.ceil((hi-lo)/.008));for(let i=0;i<steps;i++){const z=lo+(hi-lo)*(i+.5)/steps;for(const x of intervals(aa,z))for(const y of intervals(bb,z))if(Math.min(x[1],y[1])-Math.max(x[0],y[0])>.005)return true;}return false;}
// A detached module needs a visible clearance so it cannot appear joined
// along an offset edge or a terminal armrest.
function separated(a:Piece,b:Piece):boolean{
 if(a.code==='CXT25'||b.code==='CXT25')return true;
 if(intersects(a,b))return false;
 const aa=polygon(a),bb=polygon(b);
 const near=(points:Point[],edges:Point[])=>points.some(p=>edges.some((q,i)=>{
  const r=edges[(i+1)%edges.length],dx=r.x-q.x,dz=r.z-q.z;
  const t=Math.max(0,Math.min(1,((p.x-q.x)*dx+(p.z-q.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-q.x-t*dx,p.z-q.z-t*dz)<.025;
 }));
 return !near(aa,bb)&&!near(bb,aa);
}
function closestFree(item:Piece,others:Piece[]):Piece {
 const free=(candidate:Piece)=>others.every(other=>separated(candidate,other));
 if(free(item))return item;
 for(let distance=.04;distance<=1.2;distance+=.04) {
  for(let i=0;i<16;i++){
   const angle=i*Math.PI/8;
   const probe={...item,x:item.x+distance*Math.cos(angle),z:item.z+distance*Math.sin(angle)};
   if(free(probe))return probe;
  }
 }
 const right=Math.max(item.x,...others.flatMap(other=>polygon(other).map(p=>p.x)));
 const left=Math.min(...polygon(item).map(p=>p.x));
 return {...item,x:item.x+right-left+.04};
}

function place(pieces:Piece[],id:string,point:Point & {rotation?:number},acceptRotation:(rotation:number)=>boolean=()=>true){const old=pieces.find(p=>p.id===id);if(!old)return {pieces,error:'Elemento non trovato.'};const item={...old,...point},others=pieces.filter(p=>p.id!==id),candidates:{piece:Piece;distance:number}[]=[];
 if(item.code==='CXT25'){const source=supportData as Record<string,{x:number;z:number}[]>;const places=others.filter(p=>p.code!=='CXT25').flatMap(host=>(source[baseCode(host.code)]??[]).map((foot,index)=>({host,index,point:transform([foot.x,foot.z],host)}))).filter(v=>!others.some(p=>p.code==='CXT25'&&Math.hypot(p.x-v.point.x,p.z-v.point.z)<.04)).map(v=>({...v,distance:Math.hypot(v.point.x-point.x,v.point.z-point.z)})).sort((a,b)=>a.distance-b.distance);const near=places[0];if(!near||near.distance>.25)return {pieces,error:'Posiziona il tavolino vicino a una gamba.'};return {pieces:pieces.map(p=>p.id===id?{...item,...near.point,hostId:near.host.id,foot:near.index}:p)};}
 const source=supportData as Record<string,{x:number;z:number}[]>;
 const edge=(code:string,side:-1|1)=>{const feet=source[baseCode(code)]??[],pairs:{a:Point;b:Point;score:number}[]=[];
  for(let i=0;i<feet.length;i++)for(let j=i+1;j<feet.length;j++){const a=feet[i],b=feet[j],length=Math.hypot(a.x-b.x,a.z-b.z),score=(a.x+b.x)*side/2;if(length>.49&&length<.57&&score>.04)pairs.push({a,b,score});}
  const pair=pairs.sort((a,b)=>b.score-a.score)[0];return pair&&pair.a.z>pair.b.z?{...pair,a:pair.b,b:pair.a}:pair;};
 // Align both CAD support points; this also turns curved pieces to their real angle.
 for(const other of others){
  if(Math.hypot(item.x-other.x,item.z-other.z)>3)continue;
  for(const itemSide of connectionSides(item.code))for(const otherSide of connectionSides(other.code)){
   const ea=edge(item.code,itemSide),eb=edge(other.code,otherSide);if(!ea||!eb)continue;
   const aa=transform([ea.a.x,ea.a.z],item),ab=transform([ea.b.x,ea.b.z],item),ba=transform([eb.a.x,eb.a.z],other),bb=transform([eb.b.x,eb.b.z],other);
   const midB={x:(ba.x+bb.x)/2,z:(ba.z+bb.z)/2};
   const current=Math.atan2(ab.z-aa.z,ab.x-aa.x),target=Math.atan2(bb.z-ba.z,bb.x-ba.x);
   for(const flip of item.code.startsWith("T")||other.code.startsWith("T")?[0,Math.PI]:[0]){let delta=(target-current+flip+Math.PI)%(Math.PI*2);if(delta<0)delta+=Math.PI*2;delta-=Math.PI;
    const rotation=(item.rotation+delta*180/Math.PI+360)%360,probe={...item,rotation},qa=transform([ea.a.x,ea.a.z],probe),qb=transform([ea.b.x,ea.b.z],probe),mx=(qa.x+qb.x)/2,mz=(qa.z+qb.z)/2;
    if(!acceptRotation(rotation))continue;
    const nx=midB.x-other.x,nz=midB.z-other.z,n=Math.hypot(nx,nz)||1;
    for(const gap of [.008,.012,.017,.021]){const next={...probe,x:probe.x+midB.x-mx+nx/n*gap,z:probe.z+midB.z-mz+nz/n*gap},distance=Math.hypot(next.x-item.x,next.z-item.z);if(distance<=.30&&!others.some(p=>intersects(next,p))){candidates.push({piece:next,distance:distance+.04*Math.abs(delta)});break;}}
   }
  }
 }

 const result=candidates.sort((a,b)=>a.distance-b.distance)[0]?.piece??closestFree(item,others);return {pieces:pieces.map(p=>{if(p.id===id)return result;if(p.hostId===id&&p.foot!==undefined){const foot=(source[baseCode(result.code)]??[])[p.foot];if(foot)return {...p,...transform([foot.x,foot.z],result)};}return p;})};}

export function move(pieces:Piece[],id:string,point:Point){
 return place(pieces,id,point);
}

export function rotate(pieces:Piece[],id:string,direction:1|-1){
 const piece=pieces.find(p=>p.id===id);
 if(!piece)return {pieces,error:'Elemento non trovato.'};
 if(piece.code==='CXT25')return {pieces};
 // A 45° corner can have its ports at ±22.5°. Move to the next grid
 // angle even when the current pose came from a CAD snap or an older rotation.
 const increment=22.5;
 const gridIndex=piece.rotation/increment;
 const nextIndex=direction===1?Math.floor(gridIndex+1e-6)+1:Math.ceil(gridIndex-1e-6)-1;
 const rotation=(nextIndex*increment+360)%360;
 return place(pieces,id,{x:piece.x,z:piece.z,rotation},angle=>{
  const step=((angle-piece.rotation)*direction+360)%360;
  return step>=.5&&step<=45;
 });
}

/** Lato ammesso all'aggancio: gli estremi con bracciolo chiudono il modulo. */
export function connectionSides(code:string):(-1|1)[]{
 if(['1000','2000','3000','3P00','5P0R'].includes(code))return [];
 if(/^(1L00|L140|L160|90CVL|45CVL|90CXL|45CXL)$/.test(code))return [-1];
 if(/^(1R00|R140|R160|90CVR|45CVR|90CXR|45CXR)$/.test(code))return [1];
 return PRODUCT[code]?[-1,1]:[];
}
