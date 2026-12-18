'use client';
import {useRef,useState} from 'react';
import {PRODUCT} from './catalog';
import {bounds,footprint,movePiece,worldPose,type Piece,type Point} from './domain';
import styles from './millepiedi.module.css';
import layout from '../code/code.module.css';
import {outlinePath} from './outline';
import {colorHex} from '../domain';
import type {SoftFinishes} from '../soft-finishes';
type Props={pieces:Piece[];selected:string|null;finishes:SoftFinishes;onSelect:(id:string|null)=>void;onEdit:(id:string,x:number,y:number)=>void;onPreview:(p:Piece[])=>void;onCommit:(p:Piece[])=>void;onAdd:(code:string,point:{x:number;z:number})=>void;onMessage:(s:string)=>void};
export default function PlanEditor({pieces,selected,finishes,onSelect,onEdit,onPreview,onCommit,onAdd,onMessage}:Props){
 const svg=useRef<SVGSVGElement>(null),drag=useRef<{id:string;start:Point;pose:Piece;pieces:Piece[];moved:boolean;last:Piece[];error?:string}|null>(null);
 const [ghost,setGhost]=useState<Point[]|null>(null);
 const [frozen,setFrozen]=useState<string|null>(null);const b=bounds(pieces),w=Math.max(3,b.width+1),h=Math.max(2.5,b.depth+1,w*.65);
 const view=frozen??`${(b.minX+b.maxX)/2-w/2} ${(b.minZ+b.maxZ)/2-h/2} ${w} ${h}`;
 function point(x:number,y:number):Point{const el=svg.current!,p=el.createSVGPoint();p.x=x;p.y=y;const matrix=el.getScreenCTM();if(!matrix)return [0,0];const q=p.matrixTransform(matrix.inverse());return [q.x,q.y];}
 function finish(e:React.PointerEvent){const d=drag.current;if(!d)return;drag.current=null;setGhost(null);setFrozen(null);if(d.moved){onCommit(d.last);}else onEdit(d.id,e.clientX,e.clientY);}
 return <>
  <svg ref={svg} className={`${styles.plan} ${layout.plan}`} viewBox={view} aria-label="Composizione Millepiedi in pianta" role="group" onPointerDown={()=>onSelect(null)}
   onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';}} onDrop={e=>{e.preventDefault();const code=e.dataTransfer.getData('application/x-millepiedi');if(code){const [x,z]=point(e.clientX,e.clientY);onAdd(code,{x,z});}}}
   onPointerMove={e=>{const d=drag.current;if(!d)return;const q=point(e.clientX,e.clientY),dx=q[0]-d.start[0],dz=q[1]-d.start[1];if(Math.hypot(dx,dz)<.012&&!d.moved)return;d.moved=true;const pose={...d.pose,x:d.pose.x+dx,z:d.pose.z+dz},r=movePiece(d.pieces,d.id,pose,{allowFree:true});d.error=r.error;setGhost(r.error?footprint(pose,d.pieces):null);if(!r.error){d.last=r.pieces;onPreview(r.pieces);}}}
   onPointerUp={finish} onPointerCancel={()=>{const d=drag.current;if(d)onCommit(d.pieces);drag.current=null;setGhost(null);setFrozen(null);}}
  >
   <defs><pattern id="mp-grid" width=".1" height=".1" patternUnits="userSpaceOnUse"><path d="M .1 0 H0 V.1" fill="none" stroke="#d7dbd1" strokeWidth=".002"/></pattern></defs>
   <rect x="-100" y="-100" width="200" height="200" fill="url(#mp-grid)"/>
   {pieces.map((p,index)=>{const pose=worldPose(p,pieces),active=p.id===selected,attachment=!!p.hostId;return <g key={p.id} role="button" tabIndex={0} aria-label={`Seleziona MP ${p.code}, elemento ${index+1}`} aria-pressed={active} className={styles.planPiece}
    onPointerDown={e=>{if(e.button!==0)return;e.stopPropagation();onSelect(p.id);if(attachment)return;svg.current?.setPointerCapture(e.pointerId);drag.current={id:p.id,start:point(e.clientX,e.clientY),pose:p,pieces,last:pieces,moved:false};setFrozen(view);}}
    onClick={e=>{if(attachment)onEdit(p.id,e.clientX,e.clientY);}}
    onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const r=e.currentTarget.getBoundingClientRect();onEdit(p.id,r.left+r.width/2,r.top+r.height/2);}const dir:Record<string,Point>={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]};if(dir[e.key]&&!attachment){e.preventDefault();onSelect(p.id);const [x,z]=dir[e.key],r=movePiece(pieces,p.id,{...p,x:p.x+x,z:p.z+z},{snap:false,allowFree:true});if(r.error)onMessage(r.error);else onCommit(r.pieces);}}}>
    <path d={outlinePath(p.code)} transform={`translate(${pose.x} ${pose.z}) rotate(${pose.rotation})`} fill={['seat','back','arm'].includes(PRODUCT[p.code].kind)?(p.fabric??finishes.fabric):(p.wood??finishes.wood)==='oak'?'#c9aa83':colorHex(p.wood??finishes.wood)} stroke={active?'#31472c':'#5f6857'} strokeWidth={active?.024:.008} strokeLinejoin="round" fillRule="evenodd"/>
    {!attachment&&<text x={pose.x} y={pose.z+.025} textAnchor="middle" fontSize=".075" fill="#fff" stroke="#26312a" strokeWidth=".012" paintOrder="stroke" pointerEvents="none">MP {p.code}</text>}
   </g>;})}
   {ghost&&<polygon points={ghost.map(v=>v.join(',')).join(' ')} fill="#a3574230" stroke="#a35742" strokeWidth=".018" strokeDasharray=".06 .03" pointerEvents="none"/>}
  </svg>
  {!pieces.length&&<p className={styles.empty}>Trascina qui la prima seduta oppure sceglila dal catalogo.</p>}
  
 </>;
}
