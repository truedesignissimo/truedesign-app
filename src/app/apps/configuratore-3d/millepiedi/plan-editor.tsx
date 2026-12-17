'use client';
import ActionButton from '../action-button';
import {useRef,useState} from 'react';
import {PRODUCT} from './catalog';
import {bounds,footprint,movePiece,ports,worldPose,type Piece,type Point} from './domain';
import styles from './millepiedi.module.css';
import {outlinePath} from './outline';
import {colorHex} from '../domain';
import type {SoftFinishes} from '../soft-finishes';
type Props={pieces:Piece[];selected:string|null;finishes:SoftFinishes;onSelect:(id:string)=>void;onEdit:(id:string,x:number,y:number)=>void;onPreview:(p:Piece[])=>void;onCommit:(p:Piece[])=>void;onAdd:(code:string,point:{x:number;z:number})=>void;onMessage:(s:string)=>void};
export default function PlanEditor({pieces,selected,finishes,onSelect,onEdit,onPreview,onCommit,onAdd,onMessage}:Props){
 const svg=useRef<SVGSVGElement>(null),drag=useRef<{id:string;start:Point;pose:Piece;pieces:Piece[];moved:boolean;last:Piece[];error?:string}|null>(null);
 const [zoom,setZoom]=useState(1),[ghost,setGhost]=useState<Point[]|null>(null),[dragging,setDragging]=useState(false);
 const [frozen,setFrozen]=useState<string|null>(null);const b=bounds(pieces),w=Math.max(3.2,b.width+1.5)/zoom,h=Math.max(2.4,b.depth+1.4,w*.58)/zoom;
 const view=frozen??`${(b.minX+b.maxX)/2-w/2} ${(b.minZ+b.maxZ)/2-h/2} ${w} ${h}`;
 function point(x:number,y:number):Point{const el=svg.current!,p=el.createSVGPoint();p.x=x;p.y=y;const matrix=el.getScreenCTM();if(!matrix)return [0,0];const q=p.matrixTransform(matrix.inverse());return [q.x,q.y];}
 function finish(e:React.PointerEvent){const d=drag.current;if(!d)return;drag.current=null;setGhost(null);setDragging(false);setFrozen(null);if(d.moved){onCommit(d.last);}else onEdit(d.id,e.clientX,e.clientY);}
 return <div className={styles.planWrap}>
  <div className={styles.planTools}><span>Pianta · quote in cm</span><div><button onClick={()=>setZoom(z=>Math.max(.5,z-.25))} aria-label="Riduci pianta">−</button><ActionButton action="frame" label="Inquadra pianta" onClick={()=>setZoom(1)}/><button onClick={()=>setZoom(z=>Math.min(2,z+.25))} aria-label="Ingrandisci pianta">+</button></div></div>
  <svg ref={svg} className={styles.plan} viewBox={view} aria-label="Composizione Millepiedi in pianta" role="group"
   onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';}} onDrop={e=>{e.preventDefault();const code=e.dataTransfer.getData('application/x-millepiedi');if(code){const [x,z]=point(e.clientX,e.clientY);onAdd(code,{x,z});}}}
   onPointerMove={e=>{const d=drag.current;if(!d)return;const q=point(e.clientX,e.clientY),dx=q[0]-d.start[0],dz=q[1]-d.start[1];if(Math.hypot(dx,dz)<.012&&!d.moved)return;d.moved=true;const pose={...d.pose,x:d.pose.x+dx,z:d.pose.z+dz},r=movePiece(d.pieces,d.id,pose,{allowFree:true});d.error=r.error;setGhost(r.error?footprint(pose,d.pieces):null);if(!r.error){d.last=r.pieces;onPreview(r.pieces);}}}
   onPointerUp={finish} onPointerCancel={()=>{const d=drag.current;if(d)onCommit(d.pieces);drag.current=null;setGhost(null);setDragging(false);setFrozen(null);}}
  >
   <defs><pattern id="mp-grid-small" width=".1" height=".1" patternUnits="userSpaceOnUse"><path d="M .1 0 H0 V.1" fill="none" stroke="#d7dbd1" strokeWidth=".002"/></pattern><pattern id="mp-grid" width=".5" height=".5" patternUnits="userSpaceOnUse"><rect width=".5" height=".5" fill="url(#mp-grid-small)"/><path d="M.5 0 H0 V.5" fill="none" stroke="#c5cdbd" strokeWidth=".003"/></pattern></defs>
   <rect x="-100" y="-100" width="200" height="200" fill="url(#mp-grid)"/>
   {pieces.map((p,index)=>{const pose=worldPose(p,pieces),active=p.id===selected,attachment=!!p.hostId;return <g key={p.id} role="button" tabIndex={0} aria-label={`Seleziona MP ${p.code}, elemento ${index+1}`} aria-pressed={active} className={styles.planPiece}
    onPointerDown={e=>{if(e.button!==0)return;e.stopPropagation();onSelect(p.id);if(attachment)return;svg.current?.setPointerCapture(e.pointerId);drag.current={id:p.id,start:point(e.clientX,e.clientY),pose:p,pieces,last:pieces,moved:false};setFrozen(view);setDragging(true);}}
    onClick={e=>{if(attachment)onEdit(p.id,e.clientX,e.clientY);}}
    onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const r=e.currentTarget.getBoundingClientRect();onEdit(p.id,r.left+r.width/2,r.top+r.height/2);}const dir:Record<string,Point>={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]};if(dir[e.key]&&!attachment){e.preventDefault();onSelect(p.id);const [x,z]=dir[e.key],r=movePiece(pieces,p.id,{...p,x:p.x+x,z:p.z+z},{snap:false,allowFree:true});if(r.error)onMessage(r.error);else onCommit(r.pieces);}}}>
    <path d={outlinePath(p.code)} transform={`translate(${pose.x} ${pose.z}) rotate(${pose.rotation})`} fill={['seat','back','arm'].includes(PRODUCT[p.code].kind)?(p.fabric??finishes.fabric):(p.wood??finishes.wood)==='oak'?'#c9aa83':colorHex(p.wood??finishes.wood)} stroke={active?'#31472c':'#5f6857'} strokeWidth={active?.024:.008} strokeLinejoin="round" fillRule="evenodd"/>
    {active&&<path d={outlinePath(p.code)} transform={`translate(${pose.x} ${pose.z}) rotate(${pose.rotation})`} fill="none" stroke="#fff" strokeWidth=".006" strokeDasharray=".035 .02"/>}
    {!attachment&&<text x={pose.x} y={pose.z+.025} textAnchor="middle" fontSize=".075" fill="#fff" stroke="#26312a" strokeWidth=".012" paintOrder="stroke" pointerEvents="none">MP {p.code}</text>}
    {active&&!attachment&&ports(p).map(port=><circle key={port.index} cx={port.x} cy={port.z} r=".035" fill="#fff" stroke="#31472c" strokeWidth=".009"/>)}
   </g>;})}
   {ghost&&<polygon points={ghost.map(v=>v.join(',')).join(' ')} fill="#a3574230" stroke="#a35742" strokeWidth=".018" strokeDasharray=".06 .03" pointerEvents="none"/>}
   {!!pieces.length&&!dragging&&<g className={styles.dimensions} fill="none" stroke="#7c8476" strokeWidth=".004" pointerEvents="none">
    <path d={`M${b.minX} ${b.maxZ+.13}v.23 M${b.maxX} ${b.maxZ+.13}v.23 M${b.minX} ${b.maxZ+.29}H${b.maxX} M${b.maxX+.13} ${b.minZ}h.23 M${b.maxX+.13} ${b.maxZ}h.23 M${b.maxX+.29} ${b.minZ}V${b.maxZ}`}/>
    <text x={(b.minX+b.maxX)/2} y={b.maxZ+.43} textAnchor="middle" fill="#53604c" stroke="none" fontSize=".085">{(b.width*100).toLocaleString('it-IT',{maximumFractionDigits:1})} cm</text>
    <text transform={`translate(${b.maxX+.43} ${(b.minZ+b.maxZ)/2}) rotate(-90)`} textAnchor="middle" fill="#53604c" stroke="none" fontSize=".085">{(b.depth*100).toLocaleString('it-IT',{maximumFractionDigits:1})} cm</text>
   </g>}
  </svg>
  {!pieces.length&&<p className={styles.empty}>Trascina qui la prima seduta oppure sceglila dal catalogo.</p>}
  
 </div>;
}
