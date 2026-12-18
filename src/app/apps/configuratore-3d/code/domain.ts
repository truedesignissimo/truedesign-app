import {examplePieces} from './examples';
import anchors from './anchors.json';
export type Shape='square'|'rectangle'|'triangle'|'round';
export type Product={code:string;name:string;width:number;depth:number;shape:Shape};
export type Piece={id:string;code:string;x:number;z:number;rotation:number;fabric?:string;wood?:string;metal?:string;back?:string;backSide?:1|-1;table?:string;tables?:{code:string;foot:number}[]};
export const CATALOG:Product[]=[
 {code:'60SQ',name:'Quadrato piccolo',width:.6,depth:.6,shape:'square'},
 {code:'75SQ',name:'Quadrato grande',width:.75,depth:.75,shape:'square'},
 {code:'60RE',name:'Rettangolare piccolo',width:.9,depth:.6,shape:'rectangle'},
 {code:'75RE',name:'Rettangolare grande',width:1.05,depth:.75,shape:'rectangle'},
 {code:'60TR',name:'Triangolare piccolo',width:.6,depth:.6,shape:'triangle'},
 {code:'75TR',name:'Triangolare grande',width:.75,depth:.75,shape:'triangle'},
 {code:'60RO',name:'Circolare Ø 60',width:.6,depth:.6,shape:'round'},
 {code:'80RO',name:'Circolare Ø 80',width:.8,depth:.8,shape:'round'},
 {code:'120RO',name:'Circolare Ø 120',width:1.2,depth:1.2,shape:'round'},
];
export const PRODUCT=Object.fromEntries(CATALOG.map(p=>[p.code,p]));
type Point={x:number;z:number};
export function polygon(piece:Piece):Point[]{
 return transformOutline(piece,outlines);
}
function transformOutline(piece:Piece,source:Record<string,number[][]>):Point[]{const code=piece.code==='120RO'?'80RO':piece.code,scale=piece.code==='120RO'?1.5:1,cad=source[code],a=piece.rotation*Math.PI/180;return cad.map(([x,z])=>({x:piece.x+scale*(x*Math.cos(a)-z*Math.sin(a)),z:piece.z+scale*(x*Math.sin(a)+z*Math.cos(a))}));}
export function visualPolygon(piece:Piece):Point[]{return transformOutline(piece,profiles);}
export function tableList(piece:Piece){return piece.tables??(piece.table?[{code:piece.table,foot:0}]:[]);}
export function feet(piece:Piece){const original=piece.code==='120RO'?'80RO':piece.code,scale=piece.code==='120RO'?1.5:1;return anchors[original as keyof typeof anchors].map(a=>({...a,x:a.x*scale,z:a.z*scale}));}
export function footWorld(piece:Piece,index:number){const f=feet(piece)[index],a=piece.rotation*Math.PI/180;return {x:piece.x+f.x*Math.cos(a)-f.z*Math.sin(a),z:piece.z+f.x*Math.sin(a)+f.z*Math.cos(a)};}
export function addTable(pieces:Piece[],id:string,foot:number,code:string){const piece=pieces.find(p=>p.id===id);if(!piece||!['TL3R','TL4R'].includes(code)||!feet(piece)[foot]||tableList(piece).some(t=>t.foot===foot))return {pieces,error:'Piedino non disponibile.'};return {pieces:pieces.map(p=>p.id===id?{...p,table:undefined,tables:[...tableList(p),{code,foot}]}:p)};}
export function removeTable(pieces:Piece[],id:string,foot:number){return pieces.map(p=>p.id===id?{...p,table:undefined,tables:tableList(p).filter(t=>t.foot!==foot)}:p);}
export function tableAttachment(piece:Piece,entry={code:piece.table??'TL3R',foot:0}){const a=feet(piece)[entry.foot],foot={x:a.x,z:a.z},angle=Math.atan2(foot.x,-foot.z),plateZ=entry.code==='TL4R'?.233:.208;return {foot,angle,plateZ,removed:a.removed};}
export function accessoryOffset(piece:Piece,kind:'back'|'table',entry?:{code:string;foot:number}):Point{
 const product=PRODUCT[piece.code];if(kind==='table'){const {foot,angle,plateZ}=tableAttachment(piece,entry);return {x:foot.x+Math.sin(angle)*plateZ,z:foot.z-Math.cos(angle)*plateZ};}
 const curved=piece.back?.endsWith('BA'),side=piece.backSide===-1?-1:1;return {x:side*(curved?-product.width*.122:0),z:side*(curved?-product.depth*.122:-product.depth/2+.1)};
}
export function accessoryPolygon(piece:Piece,kind:'back'|'table',entry?:{code:string;foot:number}):Point[]{
 const code=entry?.code??piece[kind];if(!code)return [];const offset=accessoryOffset(piece,kind,entry),cad=(profiles as Record<string,number[][]>)[code];if(!cad)return [];
 const a=piece.rotation*Math.PI/180,side=kind==='back'&&piece.backSide===-1?-1:1,t=kind==='table'?tableAttachment(piece,entry).angle:0;return cad.map(([x,z])=>{const u=side*(x*Math.cos(t)-z*Math.sin(t))+offset.x,v=side*(x*Math.sin(t)+z*Math.cos(t))+offset.z;return {x:piece.x+u*Math.cos(a)-v*Math.sin(a),z:piece.z+u*Math.sin(a)+v*Math.cos(a)};});
}
export function intersects(a:Piece,b:Piece){const aa=polygon(a),bb=polygon(b);for(const poly of [aa,bb])for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],nx=q.z-p.z,nz=p.x-q.x,n=Math.hypot(nx,nz),project=(p:Point)=>(p.x*nx+p.z*nz)/n,A=aa.map(project),B=bb.map(project);if(Math.min(Math.max(...A),Math.max(...B))-Math.max(Math.min(...A),Math.min(...B))<=.005)return false;}return true;}
export function move(pieces:Piece[],id:string,point:Point,allowFree=false){const old=pieces.find(p=>p.id===id);if(!old)return {pieces,error:'Elemento non trovato.'};const item={...old,...point},others=pieces.filter(p=>p.id!==id),candidates:{piece:Piece;distance:number}[]=[];
 const radius=(p:Piece)=>Math.hypot(PRODUCT[p.code].width,PRODUCT[p.code].depth)/2,nearby=others.filter(p=>Math.hypot(p.x-item.x,p.z-item.z)<=radius(p)+radius(item)+.2);
 const tryCandidate=(dx:number,dz:number)=>{const distance=Math.hypot(dx,dz);if(distance>.12)return;const piece={...item,x:item.x+dx,z:item.z+dz};if(!others.some(p=>intersects(piece,p)))candidates.push({piece,distance});};
 for(const other of nearby){const aRound=PRODUCT[item.code].shape==='round',bRound=PRODUCT[other.code].shape==='round';if(aRound&&bRound){const dx=item.x-other.x,dz=item.z-other.z,d=Math.hypot(dx,dz),target=(PRODUCT[item.code].width+PRODUCT[other.code].width)/2;if(d>.001)tryCandidate(dx*(target/d-1),dz*(target/d-1));}
  else if(aRound||bRound){const circle=aRound?item:other,flat=aRound?other:item,r=PRODUCT[circle.code].width/2,poly=polygon(flat);let best:{x:number;z:number;d:number}|null=null;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],vx=b.x-a.x,vz=b.z-a.z,t=Math.max(0,Math.min(1,((circle.x-a.x)*vx+(circle.z-a.z)*vz)/(vx*vx+vz*vz))),x=a.x+t*vx,z=a.z+t*vz,d=Math.hypot(circle.x-x,circle.z-z);if(!best||d<best.d)best={x,z,d};}if(best&&best.d>.001){const factor=(r-best.d)/best.d*(aRound?1:-1);tryCandidate((circle.x-best.x)*factor,(circle.z-best.z)*factor);}}
 }
 // Rounded corners and caps can touch at any angle, not just along parallel edges.
 for(const other of nearby){if(PRODUCT[item.code].shape==='round'||PRODUCT[other.code].shape==='round')continue;const a=polygon(item),b=polygon(other);for(const [vertices,edges,sign] of [[a,b,1],[b,a,-1]] as [Point[],Point[],number][]){for(const p of vertices)for(let i=0;i<edges.length;i++){const u=edges[i],v=edges[(i+1)%edges.length],dx=v.x-u.x,dz=v.z-u.z,l=dx*dx+dz*dz;if(l<1e-8)continue;const t=Math.max(0,Math.min(1,((p.x-u.x)*dx+(p.z-u.z)*dz)/l));tryCandidate(sign*(u.x+t*dx-p.x),sign*(u.z+t*dz-p.z));}}}
 const pa=polygon(item);for(const other of nearby){const pb=polygon(other);for(let i=0;i<pa.length;i++){const a=pa[i],b=pa[(i+1)%pa.length],length=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/length,tz=(b.z-a.z)/length,nx=-tz,nz=tx;for(let j=0;j<pb.length;j++){const c=pb[j],d=pb[(j+1)%pb.length],otherLength=Math.hypot(d.x-c.x,d.z-c.z);if(Math.abs(((d.x-c.x)*tz-(d.z-c.z)*tx)/otherLength)>.015)continue;const distance=(c.x-a.x)*nx+(c.z-a.z)*nz;if(Math.abs(distance)>.12)continue;const a0=a.x*tx+a.z*tz,a1=b.x*tx+b.z*tz,b0=c.x*tx+c.z*tz,b1=d.x*tx+d.z*tz;if(Math.min(Math.max(a0,a1),Math.max(b0,b1))-Math.max(Math.min(a0,a1),Math.min(b0,b1))<.08)continue;const target={...item,x:item.x+distance*nx,z:item.z+distance*nz};if(!others.some(p=>intersects(target,p)))candidates.push({piece:target,distance:Math.abs(distance)});}}}
 let result=candidates.sort((a,b)=>a.distance-b.distance)[0]?.piece??item;
 if(others.some(p=>intersects(result,p))){
  if(!allowFree)return {pieces,error:'I moduli si sovrappongono.'};
  const free=(p:Piece)=>others.every(other=>!intersects(p,other));
  outer:for(let distance=.06;distance<=3;distance+=.06)for(let i=0;i<16;i++){const angle=i*Math.PI/8,probe={...item,x:item.x+distance*Math.cos(angle),z:item.z+distance*Math.sin(angle)};if(free(probe)){result=probe;break outer;}}
  if(!free(result))result={...item,x:Math.max(...others.flatMap(o=>polygon(o).map(v=>v.x)))+PRODUCT[item.code].width+.1};
 }
 return {pieces:pieces.map(p=>p.id===id?result:p)};}
export function add(pieces:Piece[],code:string,point:Point,allowFree=false){if(!PRODUCT[code])return {pieces,error:'Modulo non disponibile.'};const item={id:globalThis.crypto.randomUUID(),code,...point,rotation:0};const r=move([...pieces,item],item.id,point,allowFree);return r.error?{pieces,error:r.error}:r;}
export function rotate(pieces:Piece[],id:string,direction:1|-1=1,degrees:30|45|90=30){const old=pieces.find(p=>p.id===id);if(!old)return {pieces,error:'Elemento non trovato.'};const item={...old,rotation:(old.rotation+degrees*direction+360)%360},others=pieces.filter(p=>p.id!==id),free=(p:Piece)=>!others.some(o=>intersects(p,o));if(free(item))return {pieces:pieces.map(p=>p.id===id?item:p)};
 // Rotating an already-connected module may require a small lateral shift.
 for(let distance=.01;distance<=.4;distance+=.01)for(let i=0;i<24;i++){const angle=i*Math.PI/12,candidate={...item,x:item.x+distance*Math.cos(angle),z:item.z+distance*Math.sin(angle)};if(free(candidate))return {pieces:pieces.map(p=>p.id===id?candidate:p)};}
 return {pieces,error:'Non c’è spazio sufficiente per ruotare il modulo.'};}
export function remove(pieces:Piece[],id:string){return pieces.filter(p=>p.id!==id);}
export function compatibleBack(code:string){if(['60SQ','60RE','60TR'].includes(code))return '60BR';if(['75SQ','75RE','75TR'].includes(code))return '75BR';if(code==='60RO')return '60BA';if(code==='80RO')return '80BA';return null;}
export function setBack(pieces:Piece[],id:string,back:string){const piece=pieces.find(p=>p.id===id);if(!piece||back&&compatibleBack(piece.code)!==back)return {pieces,error:'Schienale non compatibile.'};return {pieces:pieces.map(p=>p.id===id?{...p,back:back||undefined}:p)};}
export function createExample():Piece[]{return examplePieces(2);}
import outlines from './outlines.json';
import profiles from './profiles.json';
