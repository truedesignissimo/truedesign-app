import {PRODUCT,isAttachment,type Product} from './catalog';
import outlines from './data/footprints.json';
import {examples} from './examples';
import {tableMount} from './table-mount';
export type Point=[number,number];
export type Pose={x:number;z:number;rotation:number};
export type Piece=Pose&{id:string;code:string;fabric?:string;wood?:string;metal?:string;hostId?:string;side?:1|-1;slot?:number};
export type Result={pieces:Piece[];error?:string;snapped?:boolean};
const radians=(n:number)=>n*Math.PI/180;
// Rotation follows the SVG plan: clockwise on screen, around the vertical axis.
export function transform([x,z]:Point,pose:Pose):Point{const a=radians(pose.rotation);return [pose.x+x*Math.cos(a)-z*Math.sin(a),pose.z+x*Math.sin(a)+z*Math.cos(a)];}
export function worldPose(piece:Piece,pieces:Piece[]):Pose{
 if(!piece.hostId)return piece;
 const host=pieces.find(p=>p.id===piece.hostId);if(!host)return piece;
 const product=PRODUCT[piece.code],hp=PRODUCT[host.code];let local:Point=[0,0],angle=0;
 if(product.kind==='back')angle=piece.side===-1?180:0;
 if(product.kind==='arm')local=[(piece.side??1)*(hp.width/2-.08),0];
 const mount=tableMount(piece,host);
 if(mount){local=mount.local;angle=mount.angle;}
 if(product.kind==='insert')local=[-hp.width/2+.3+(piece.slot??0)*.6,0];
 const [x,z]=transform(local,host);return {x,z,rotation:host.rotation+angle};
}
export function mountingHeight(piece:Piece,pieces:Piece[]):number{
 const host=piece.hostId&&pieces.find(p=>p.id===piece.hostId);
 return host?tableMount(piece,host)?.height??0:0;
}
export function localOutline(product:Product):Point[]{
 const w=product.width/2,d=product.depth/2;
 if(product.shape==='circle')return Array.from({length:32},(_,i)=>[w*Math.cos(i*Math.PI/16),d*Math.sin(i*Math.PI/16)]);
 if(product.shape==='corner')return [[-w,-d],...Array.from({length:17},(_,i)=>{const a=i*Math.PI/32;return [-w+product.width*Math.cos(a),-d+product.depth*Math.sin(a)] as Point;})];
 if(product.shape==='s-right'||product.shape==='s-left'){const s=product.shape==='s-right'?1:-1;return [[-w,-.3-.2*s],[w,-.3+.2*s],[w,.3+.2*s],[-w,.3-.2*s]];}
 return [[-w,-d],[w,-d],[w,d],[-w,d]];
}
export const CAD_OUTLINES=outlines as unknown as Record<string,{outline:Point[];holes:Point[][];yMax:number;width:number;depth:number;height:number}>;
export function footprint(piece:Piece,pieces:Piece[]):Point[]{return (CAD_OUTLINES[piece.code]?.outline??localOutline(PRODUCT[piece.code])).map(p=>transform(p,worldPose(piece,pieces)));}
export function intersects(a:Point[],b:Point[],tolerance=.018){
 for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
  const p=polygon[i],q=polygon[(i+1)%polygon.length],dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz);if(length<1e-8)continue;
  const nx=-dz/length,nz=dx/length,project=(points:Point[])=>points.map(v=>v[0]*nx+v[1]*nz),aa=project(a),bb=project(b);
  if(Math.min(Math.max(...aa),Math.max(...bb))-Math.max(Math.min(...aa),Math.min(...bb))<=tolerance)return false;
 }return true;
}
export function ports(piece:Piece){
 const p=PRODUCT[piece.code];const local:{point:Point;angle:number}[]=[];
 if(p.ports==='right'||p.ports==='both')local.push({point:[p.width/2,p.shape==='s-right'?.2:p.shape==='s-left'?-.2:0],angle:0});
 if(p.ports==='both')local.push({point:[-p.width/2,p.shape==='s-right'?-.2:p.shape==='s-left'?.2:0],angle:180});
 if(p.ports==='corner')local.push({point:[-.339,.065],angle:180},{point:[.067,-.339],angle:270});
 return local.map((v,index)=>{const [x,z]=transform(v.point,piece);return {x,z,angle:(v.angle+piece.rotation+360)%360,pieceId:piece.id,index};});
}
type Region={rings:Point[][];minX:number;maxX:number;minZ:number;maxZ:number};
function region(piece:Piece,pieces:Piece[]):Region{
 const data=CAD_OUTLINES[piece.code],pose=worldPose(piece,pieces);
 const rings=[data.outline,...data.holes].map(ring=>ring.map(p=>transform(p,pose)));
 const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1]);
 return {rings,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
}
// Even-odd scanlines retain concavities and through-holes in the CAD projection.
type Span=[number,number];
function spansAt(region:Region,z:number):Span[]{
 const cuts:number[]=[];
 for(const ring of region.rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  if((a[1]>z)!==(b[1]>z))cuts.push(a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]));
 }
 cuts.sort((a,b)=>a-b);
 const spans:Span[]=[];
 for(let i=0;i+1<cuts.length;i+=2)spans.push([cuts[i],cuts[i+1]]);
 return spans;
}
function sharedSpans(a:Span[],b:Span[]){
 const result:Span[]=[];
 for(const [x,y] of a)for(const [u,v] of b){
  const lo=Math.max(x,u),hi=Math.min(y,v);
  if(hi>lo)result.push([lo,hi]);
 }
 return result;
}
function overlaps(a:Region,b:Region){
 // Ignore sub-centimetre interferences at seams and rasterized CAD edges.
 const margin=.005,lo=Math.max(a.minZ,b.minZ),hi=Math.min(a.maxZ,b.maxZ);
 if(hi-lo<=2*margin||Math.min(a.maxX,b.maxX)-Math.max(a.minX,b.minX)<=2*margin)return false;
 const sample=(z:number)=>sharedSpans(spansAt(a,z),spansAt(b,z));
 const steps=Math.ceil((hi-lo-2*margin)/.006);
 for(let i=0;i<=steps;i++){
  const z=lo+margin+(hi-lo-2*margin)*i/steps;
  const middle=sample(z).filter(([x,y])=>y-x>2*margin);
  if(!middle.length)continue;
  const band=sharedSpans(sharedSpans(middle,sample(z-margin)),sample(z+margin));
  if(band.some(([x,y])=>y-x>2*margin))return true;
 }
 return false;
}
type Port=ReturnType<typeof ports>[number];
function opposite(a:Port,b:Port){return Math.abs(((a.angle-b.angle+540)%360)-180)>179;}
function joined(a:Piece,b:Piece,ar:Region,br:Region){
 for(const pa of ports(a))for(const pb of ports(b)){
  if(!opposite(pa,pb)||Math.hypot(pa.x-pb.x,pa.z-pb.z)>.002)continue;
  const nx=Math.cos(radians(pa.angle)),nz=Math.sin(radians(pa.angle));
  const along=([x,z]:Point)=>(x-pa.x)*nx+(z-pa.z)*nz;
  // Only ignore overlap inside the mounting hardware at an aligned joint.
  if(Math.max(...ar.rings[0].map(along))<=.035&&Math.min(...br.rings[0].map(along))>=-.035)return true;
 }
 return false;
}
function collision(pieces:Piece[],id:string){
 const moving=pieces.filter(p=>p.id===id||p.hostId===id);
 const cache=new Map<Piece,Region>();
 function geometry(p:Piece){let g=cache.get(p);if(!g){g=region(p,pieces);cache.set(p,g);}return g;}
 for(const a of moving)for(const b of pieces){
  if(moving.includes(b)||(a.hostId??a.id)===(b.hostId??b.id))continue;
  // Schienali sono sopra la seduta: la sola sovrapposizione in pianta non è un urto.
  if((PRODUCT[a.code].kind==='back'&&PRODUCT[b.code].kind==='seat')||(PRODUCT[b.code].kind==='back'&&PRODUCT[a.code].kind==='seat'))continue;
  const ar=geometry(a),br=geometry(b);
  if(!a.hostId&&!b.hostId&&joined(a,b,ar,br))continue;
  if(overlaps(ar,br))return true;
 }
 return false;
}
export function movePiece(pieces:Piece[],id:string,pose:Pose,options:{snap?:boolean;allowFree?:boolean}={}):Result{
 const old=pieces.find(p=>p.id===id);if(!old)return {pieces,error:'Elemento non trovato.'};
 if(old.hostId)return {pieces,error:'Questo accessorio segue la seduta. Sposta la seduta oppure cambia il suo lato.'};
 if(![pose.x,pose.z,pose.rotation].every(Number.isFinite))return {pieces,error:'Posizione non valida.'};
 const candidate={...old,x:pose.x,z:pose.z,rotation:((pose.rotation%360)+360)%360};
 const targets:{piece:Piece;distance:number}[]=[];
 const others=pieces.filter(p=>p.id!==id&&!p.hostId);
 for(const a of options.snap===false?[]:ports(candidate))for(const other of others)for(const b of ports(other)){
  if(!opposite(a,b))continue;
  const distance=Math.hypot(a.x-b.x,a.z-b.z);
  if(distance>=.19)continue;
  const occupied=others.some(p=>p.id!==other.id&&ports(p).some(port=>Math.hypot(port.x-b.x,port.z-b.z)<.025));
  if(!occupied)targets.push({piece:{...candidate,x:candidate.x+b.x-a.x,z:candidate.z+b.z-a.z},distance});
 }
 // A terminal placed next to another terminal faces the opposite direction.
 // Detect proximity using its rotated connector, not its original far end.
 if(options.snap!==false)for(const turn of [180,90,270]){
  const rotated={...candidate,rotation:(candidate.rotation+turn)%360};
  for(const a of ports(rotated))for(const other of others)for(const b of ports(other)){
   if(!opposite(a,b))continue;
   const distance=Math.hypot(a.x-b.x,a.z-b.z);if(distance>=.19)continue;
   const occupied=others.some(p=>p.id!==other.id&&ports(p).some(port=>Math.hypot(port.x-b.x,port.z-b.z)<.025));
   if(!occupied)targets.push({piece:{...rotated,x:rotated.x+b.x-a.x,z:rotated.z+b.z-a.z},distance:distance+.01});
  }
 }
 function updated(piece:Piece){return pieces.map(p=>p.id===id?piece:p);}
 for(const target of targets.sort((a,b)=>a.distance-b.distance)){
  const next=updated(target.piece);
  if(!collision(next,id))return {pieces:next,snapped:true};
 }
 const next=updated(candidate);
 if(collision(next,id)){
  if(options.allowFree){
   for(let distance=.06;distance<=3;distance+=.06)for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,probe=updated({...candidate,x:candidate.x+distance*Math.cos(angle),z:candidate.z+distance*Math.sin(angle)});
    if(!collision(probe,id))return {pieces:probe,snapped:false};
   }
  }
  return {pieces,error:'Gli elementi si sovrappongono. Scegli una posizione libera.'};
 }
 return {pieces:next,snapped:false};
}
export function compatibleHosts(pieces:Piece[],code:string){const p=PRODUCT[code];if(!p||!isAttachment(p))return [];
 return pieces.filter(h=>{const hp=PRODUCT[h.code];if(hp.kind!=='seat'||hp.shape||hp.depth>.7)return false;
  if(p.kind==='back')return hp.width===p.hostWidth&&!pieces.some(a=>a.hostId===h.id&&PRODUCT[a.code].kind==='back');
  return true;
 });
}
export function addPiece(pieces:Piece[],code:string,point:{x:number;z:number},id:string,hostId?:string,allowFree=false):Result{
 const product=PRODUCT[code];if(!Object.prototype.hasOwnProperty.call(PRODUCT,code))return {pieces,error:'Elemento non disponibile.'};
 if(!id||pieces.some(p=>p.id===id))return {pieces,error:'Identificativo elemento non valido.'};
 if(pieces.length>=60)return {pieces,error:'Questa composizione contiene già 60 elementi.'};
 if(isAttachment(product)){
  const hosts=compatibleHosts(pieces,code);const host=hostId?hosts.find(h=>h.id===hostId):hosts.sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];
  if(!host)return {pieces,error:'Seleziona prima una seduta compatibile: schienale e seduta devono avere la stessa lunghezza.'};
  const kind=product.kind,existing=pieces.filter(p=>p.hostId===host.id&&PRODUCT[p.code].kind===kind),hp=PRODUCT[host.code];
  if((kind==='side-table'||kind==='front-table')&&existing.length>=2)return {pieces,error:'I due lati della seduta hanno già un tavolino.'};
  const slot=kind==='insert'?Array.from({length:Math.round(hp.width/.6)},(_,i)=>i).find(i=>!existing.some(p=>p.slot===i)):undefined;
  if(kind==='insert'&&slot===undefined)return {pieces,error:'Tutti i posti della seduta hanno già un tavolino centrale.'};
  for(const side of [1,-1] as const){
   if((kind==='side-table'||kind==='front-table')&&existing.some(p=>(p.side??1)===side))continue;
   const piece:Piece={id,code,x:0,z:0,rotation:0,hostId:host.id,side,slot};
   const next=[...pieces,piece];
   if(!collision(next,id))return {pieces:next};
   if(kind==='insert')break;
  }
  return {pieces,error:'Nessun lato libero per questo accessorio.'};
 }
 const piece:Piece={id,code,x:point.x,z:point.z,rotation:0};
 if(![point.x,point.z].every(Number.isFinite))return {pieces,error:'Posizione non valida.'};
 const result=movePiece([...pieces,piece],id,piece,{allowFree});
 return result.error?{pieces,error:result.error}:result;
}
export function removePiece(pieces:Piece[],id:string){return pieces.filter(p=>p.id!==id&&p.hostId!==id);}
export function duplicatePiece(pieces:Piece[],id:string,newId:string):Result{
 const piece=pieces.find(p=>p.id===id);if(!piece)return {pieces,error:'Elemento non trovato.'};
 if(piece.hostId)return addPiece(pieces,piece.code,worldPose(piece,pieces),newId,piece.hostId);
 const attachments=pieces.filter(p=>p.hostId===id).map((p,i)=>({...p,id:`${newId}-a${i}`,hostId:newId}));
 const ids=new Set([newId,...attachments.map(p=>p.id)]);
 if(!newId||pieces.some(p=>ids.has(p.id)))return {pieces,error:'Identificativo elemento non valido.'};
 if(pieces.length+attachments.length+1>60)return {pieces,error:'La composizione può contenere al massimo 60 elementi.'};
 const width=PRODUCT[piece.code].width,depth=PRODUCT[piece.code].depth;
 for(let ring=1;ring<8;ring++)for(const [dx,dz] of [[0,depth+.2],[width+.2,0],[0,-depth-.2],[-width-.2,0]]){
  const candidate={...piece,id:newId,x:piece.x+dx*ring,z:piece.z+dz*ring};
  const next=[...pieces,candidate,...attachments];
  if(!collision(next,newId))return {pieces:next};
 }return {pieces,error:'Non c’è spazio per duplicare questo elemento.'};
}
export function changeSlot(pieces:Piece[],id:string,slot:number):Result{
 const piece=pieces.find(p=>p.id===id);
 const host=piece&&pieces.find(p=>p.id===piece.hostId);
 if(!piece||!host||PRODUCT[piece.code].kind!=='insert')return {pieces,error:'Seleziona un tavolino centrale.'};
 if(!Number.isInteger(slot)||slot<0||slot>=Math.round(PRODUCT[host.code].width/.6))return {pieces,error:'Posto non disponibile.'};
 if(pieces.some(p=>p.id!==id&&p.hostId===host.id&&PRODUCT[p.code].kind==='insert'&&p.slot===slot))return {pieces,error:'Questo posto è già occupato.'};
 const next=pieces.map(p=>p.id===id?{...p,slot}:p);
 if(collision(next,id))return {pieces,error:'Lo spazio per il tavolino è occupato.'};
 return {pieces:next};
}
export function rotatePiece(pieces:Piece[],id:string,direction:1|-1=1):Result{const p=pieces.find(p=>p.id===id);if(!p)return {pieces,error:'Elemento non trovato.'};if(p.hostId){if(PRODUCT[p.code].kind==='insert')return {pieces,error:'Il tavolino centrale segue il posto selezionato.'};const side=p.side===-1?1:-1;if(pieces.some(a=>a.id!==id&&a.hostId===p.hostId&&PRODUCT[a.code].kind===PRODUCT[p.code].kind&&(a.side??1)===side))return {pieces,error:'Questo lato è già occupato.'};const next=pieces.map(a=>a.id===id?{...a,side:side as 1|-1}:a);if(collision(next,id))return {pieces,error:'Lo spazio su questo lato è occupato.'};return {pieces:next};}return movePiece(pieces,id,{...p,rotation:p.rotation+90*direction},{snap:false});}
export function bounds(pieces:Piece[]){const points=pieces.flatMap(p=>footprint(p,pieces));if(!points.length)return {minX:-1,maxX:1,minZ:-1,maxZ:1,width:2,depth:2,height:0};const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minZ=Math.min(...points.map(p=>p[1])),maxZ=Math.max(...points.map(p=>p[1]));return {minX,maxX,minZ,maxZ,width:maxX-minX,depth:maxZ-minZ,height:Math.max(...pieces.map(p=>CAD_OUTLINES[p.code].yMax+mountingHeight(p,pieces)))};}
export function initialPieces():Piece[]{return examples[0].pieces.map(p=>({...p}));}
export function readSaved(value:unknown):Piece[]|null{
 if(!Array.isArray(value)||value.length>60)return null;
 const ids=new Set<string>();
 for(const p of value){
  if(!p||typeof p.code!=='string'||!Object.prototype.hasOwnProperty.call(PRODUCT,p.code)||typeof p.id!=='string'||!p.id||ids.has(p.id))return null;
  if(![p.x,p.z,p.rotation].every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1000))return null;
  ids.add(p.id);
 }
 const pieces=value as Piece[];
 for(const p of pieces){
  const product=PRODUCT[p.code];
  if(!isAttachment(product)){if(p.hostId!==undefined||p.side!==undefined||p.slot!==undefined)return null;continue;}
  const others=pieces.filter(other=>other.id!==p.id);
  const host=compatibleHosts(others,p.code).find(h=>h.id===p.hostId);
  if(!host||p.side!==undefined&&p.side!==1&&p.side!==-1)return null;
  const siblings=others.filter(other=>other.hostId===p.hostId&&PRODUCT[other.code].kind===product.kind);
  if(product.kind==='insert'){
   if(p.slot===undefined||!Number.isInteger(p.slot)||p.slot<0||p.slot>=Math.round(PRODUCT[host.code].width/.6)||siblings.some(s=>s.slot===p.slot))return null;
  }else if(p.slot!==undefined||(product.kind==='side-table'||product.kind==='front-table')&&siblings.some(s=>(s.side??1)===(p.side??1)))return null;
 }
 if(pieces.some(p=>!p.hostId&&collision(pieces,p.id)))return null;
 return pieces;
}
