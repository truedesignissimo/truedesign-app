'use client';
import {useRef,useState} from 'react';
import QuickFinishes,{popupPoint,FABRIC_SWATCHES,WOOD_SWATCHES,LACQUER_WOOD_SWATCHES} from '../quick-finishes';
import ActionButton from '../action-button';
import ProfessionalFinishes,{softFinishGroups,inheritedFinishes} from '../professional-finishes';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {CATALOG,PRODUCT,polygon,move,rotate,firstFoot,type Piece} from './domain';
import {EXAMPLE_GEOMETRY} from './example-geometry';
import {createExampleCycle} from '../example-cycle';
import thumbnails from './thumbnails.json';
import type {ViewerHandle} from './viewer';
import {DEFAULT_SOFT_FINISHES,type SoftFinishes} from '../soft-finishes';
import catalogStyles from './catalog.module.css';

import shared from '../millepiedi/millepiedi.module.css';
import styles from '../code/code.module.css';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <p>Preparazione vista 3D…</p>});
const clone=(pieces:Piece[])=>pieces.map(p=>({...p}));
export default function Configurator(){
 const cycle=useRef<(()=>number)|null>(null);
 const [pieces,setPieces]=useState<Piece[]>(()=>clone(EXAMPLE_GEOMETRY[0].pieces));
 const [selected,setSelected]=useState<string|null>(null),[popup,setPopup]=useState<{view:'plan'|'stage';x:number;y:number}|null>(null),[message,setMessage]=useState(''),[finishes,setFinishes]=useState(DEFAULT_SOFT_FINISHES),[frozen,setFrozen]=useState<string|null>(null),[example,setExample]=useState(1);
 
 const [woodMode,setWoodMode]=useState(false);
 const viewer=useRef<ViewerHandle>(null),svg=useRef<SVGSVGElement>(null),stage=useRef<HTMLElement>(null),plan=useRef<HTMLElement>(null),latest=useRef(pieces),drag=useRef<{id:string;start:{x:number;z:number};piece:Piece;initial:Piece[];last:Piece[];moved:boolean}|null>(null);latest.current=pieces;
 const history=useRef<Piece[][]>([]),previewStart=useRef<Piece[]|null>(null);
 const [undoDepth,setUndoDepth]=useState(0);
 function commit(next:Piece[]){
  const previous=previewStart.current??latest.current;
  previewStart.current=null;
  if(JSON.stringify(previous)!==JSON.stringify(next)){
   history.current=[...history.current.slice(-49),previous];
   setUndoDepth(history.current.length);
  }
  setPieces(next);
 }
 function undo(){
  const previous=history.current.pop();
  if(previous){setUndoDepth(history.current.length);setPieces(previous);setSelected(null);setPopup(null);setMessage('');}
 }
 const touch=useRef<{code:string;x:number;y:number;moved:boolean}|null>(null),suppressClick=useRef(false);
 function apply(result:{pieces:Piece[];error?:string}){if(result.error){setMessage(result.error);return;}commit(result.pieces);setMessage('');}
 function show(view:'plan'|'stage',x:number,y:number){const r=(view==='plan'?plan:stage).current?.getBoundingClientRect();if(r&&plan.current)setPopup({view,...popupPoint(plan.current,x,y)});}
 function point(x:number,y:number){const p=svg.current!.createSVGPoint(),matrix=svg.current!.getScreenCTM();p.x=x;p.y=y;if(!matrix)return {x:0,z:0};const v=p.matrixTransform(matrix.inverse());return {x:v.x,z:v.y};}
 function add(code:string,at?:{x:number;z:number}){if(!PRODUCT[code])return;const edge=Math.max(0,...latest.current.flatMap(p=>polygon(p).map(q=>q.x))),host=latest.current.find(p=>p.id===selected&&p.code!=='CXT25')??latest.current.find(p=>p.code!=='CXT25'),anchor=host?firstFoot(host):null,item={...inheritedFinishes(pieces,finishes),id:crypto.randomUUID(),code,x:at?.x??(code==='CXT25'&&anchor?anchor.x:edge+1),z:at?.z??(code==='CXT25'&&anchor?anchor.z:0),rotation:0};const result=move([...latest.current,item],item.id,item);if(result.error){setMessage(result.error);return;}commit(result.pieces);setMessage('');setSelected(item.id);setPopup(null);}
 const chosen=pieces.find(p=>p.id===selected),points=pieces.flatMap(p=>polygon(p)),minX=Math.min(-1,...points.map(p=>p.x)),maxX=Math.max(1,...points.map(p=>p.x)),minZ=Math.min(-.8,...points.map(p=>p.z)),maxZ=Math.max(.8,...points.map(p=>p.z)),width=Math.max(3,maxX-minX+1),height=Math.max(2.5,maxZ-minZ+1,width*.65),view=frozen??`${(minX+maxX-width)/2} ${(minZ+maxZ-height)/2} ${width} ${height}`;
 function popupButtons(viewName:'plan'|'stage'){
  if(!chosen||popup?.view!==viewName)return null;
  const table=chosen.code.startsWith('T')||chosen.code==='CXT25';
  const key=table||woodMode?'wood':'fabric';
  return <QuickFinishes key={chosen.id} point={popup} swatches={key==='wood'?WOOD_SWATCHES:FABRIC_SWATCHES} value={chosen[key]??finishes[key]} onChange={(value,all)=>commit(pieces.map(p=>(all||p.id===chosen.id)?{...p,[key]:value}:p))} onClose={()=>setPopup(null)} onLeft={()=>apply(rotate(pieces,chosen.id,-1))} onRight={()=>apply(rotate(pieces,chosen.id,1))} onRemove={()=>{commit(pieces.filter(p=>p.id!==chosen.id&&p.hostId!==chosen.id));setSelected(null);setPopup(null);}} headerAccessory={!table&&<select aria-label="Finitura del modulo" value={woodMode?'wood':'fabric'} onChange={e=>setWoodMode(e.target.value==='wood')}><option value="fabric">Tessuto</option><option value="wood">Legno</option></select>}/>;
 }
 function changeFinish(group:string,value:string,all:boolean){
  const key=group as keyof SoftFinishes;
  if(!pieces.length){setFinishes({...finishes,[key]:value});return;}
  commit(pieces.map(p=>all||p.id===selected?{...p,[key]:value}:p));
 }
 return <main className={shared.page}><header className={shared.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><Link href="/apps/configuratore-3d">Configuratore 3D</Link></header>
 <div className={`${shared.content} ${styles.content}`}><div className={styles.views}>
 <section ref={stage} className={`${shared.stage} ${styles.stage}`} aria-label="Abisko in 3D"><Viewer ref={viewer} pieces={pieces} selected={null} finishes={finishes} onSelect={(id,x,y)=>{setSelected(id);show('stage',x,y);}} onPreview={next=>{previewStart.current??=latest.current;setPieces(next);}} onCommit={commit}/><div className={shared.title}><h1>Abisko</h1></div><div className={shared.exports}><button disabled>PDF</button><button disabled>3DM</button></div><div className={shared.viewControls}><ActionButton action="frame" onClick={()=>viewer.current?.fit()}/></div></section>
 <section ref={plan} className={`${shared.composition} ${styles.planSection}`} aria-label="La tua composizione"><div className={shared.sectionHeading}><div><h2>La tua composizione</h2></div><div className={`${shared.history} ${styles.actions}`}><ActionButton action="example" onClick={()=>{cycle.current??=createExampleCycle(EXAMPLE_GEOMETRY.map(e=>e.number),example);const number=cycle.current(),e=EXAMPLE_GEOMETRY.find(item=>item.number===number)!;commit(clone(e.pieces));setExample(number);setSelected(null);setPopup(null);setMessage('');}}/><ActionButton action="new" disabled={!pieces.length} onClick={()=>{commit([]);setSelected(null);setPopup(null);setMessage('');}}/><ActionButton action="undo" disabled={!undoDepth} onClick={undo}/></div></div>
 <svg ref={svg} className={`${shared.plan} ${styles.plan}`} viewBox={view} aria-label="Composizione Abisko in pianta" role="group" onPointerDown={()=>{setSelected(null);setPopup(null);}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.getData('application/x-true-abisko'),point(e.clientX,e.clientY));}} onPointerMove={e=>{const d=drag.current;if(!d)return;const p=point(e.clientX,e.clientY),dx=p.x-d.start.x,dz=p.z-d.start.z;if(!d.moved&&Math.hypot(dx,dz)<.02)return;d.moved=true;setPopup(null);const r=move(d.initial,d.id,{x:d.piece.x+dx,z:d.piece.z+dz});if(!r.error){d.last=r.pieces;previewStart.current??=d.initial;setPieces(r.pieces);}}} onPointerUp={()=>{const d=drag.current;drag.current=null;setFrozen(null);if(d?.moved)commit(d.last);}} onPointerCancel={()=>{if(drag.current)commit(drag.current.initial);drag.current=null;setFrozen(null);}}><defs><pattern id="abisko-grid" width=".1" height=".1" patternUnits="userSpaceOnUse"><path d="M .1 0 H0 V.1" fill="none" stroke="#d7dbd1" strokeWidth=".002"/></pattern></defs><rect x="-100" y="-100" width="200" height="200" fill="url(#abisko-grid)"/>{pieces.map(p=><g key={p.id} role="button" tabIndex={0} aria-label={`Seleziona AB ${p.code}`} aria-pressed={selected===p.id} onPointerDown={e=>{e.stopPropagation();setSelected(p.id);setWoodMode(false);show('plan',e.clientX,e.clientY);setFrozen(view);svg.current?.setPointerCapture(e.pointerId);drag.current={id:p.id,start:point(e.clientX,e.clientY),piece:p,initial:pieces,last:pieces,moved:false};}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(p.id);const r=e.currentTarget.getBoundingClientRect();show('plan',r.left+r.width/2,r.top+r.height/2);}const arrows:Record<string,{x:number;z:number}>={ArrowLeft:{x:-.05,z:0},ArrowRight:{x:.05,z:0},ArrowUp:{x:0,z:-.05},ArrowDown:{x:0,z:.05}};const delta=arrows[e.key];if(delta){e.preventDefault();apply(move(pieces,p.id,{x:p.x+delta.x,z:p.z+delta.z}));}}}><polygon points={polygon(p).map(q=>`${q.x},${q.z}`).join(' ')} fill={p.code.startsWith('T')||p.code==='CXT25'?(p.wood==='ash'?'#e6d5b9':'#c9aa83'):(p.fabric??finishes.fabric)} stroke={selected===p.id?'#263e22':'#5f6857'} strokeWidth={selected===p.id?.025:.01}/><text x={p.x} y={p.z+.025} textAnchor="middle" fontSize=".075" fill="white" stroke="#26312a" strokeWidth=".012" paintOrder="stroke" pointerEvents="none">AB {p.code}</text></g>)}</svg>{popupButtons('plan')}</section></div>
 <section className={shared.catalog+' '+catalogStyles.catalog}><div className={shared.catalogRow+' '+catalogStyles.modules}>{CATALOG.map(p=><button key={p.code} className={shared.card} draggable onDragStart={e=>{e.dataTransfer.setData('application/x-true-abisko',p.code);e.dataTransfer.effectAllowed='copy';}} onPointerDown={e=>{if(e.pointerType==='touch'){touch.current={code:p.code,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>{if(touch.current&&Math.hypot(e.clientX-touch.current.x,e.clientY-touch.current.y)>8)touch.current.moved=true;}} onPointerCancel={()=>{touch.current=null;}} onPointerUp={e=>{const d=touch.current;touch.current=null;if(!d?.moved)return;suppressClick.current=true;const target=document.elementFromPoint(e.clientX,e.clientY),planTarget=target?.closest('svg[aria-label="Composizione Abisko in pianta"]'),stageTarget=target?.closest('section[aria-label="Abisko in 3D"]');if(planTarget)add(d.code,point(e.clientX,e.clientY));else setMessage('Trascina il modulo nella pianta.');}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}add(p.code);}}><div className={shared.cardVisual+' '+catalogStyles.visual}><svg viewBox="-1.34 -0.9 2.68 1.5" aria-hidden="true">{(thumbnails as Record<string,{role:string;points:number[][]}[]>)[p.code].map((part,i)=><polygon key={i} points={part.points.map(q=>q.join(',')).join(' ')} fill={part.role==='metal'?'#9b9b97':part.role==='wood'?'#e3e3df':'#fafaf8'} stroke="#373b35" strokeWidth=".009" strokeLinejoin="round"/>)}</svg></div><strong>AB {p.code}</strong><span>{p.name}</span></button>)}</div></section><ProfessionalFinishes groups={softFinishGroups(pieces,finishes,chosen,true)} hasSelection={!!chosen} onChange={changeFinish}/></div>{message&&<div className={shared.toast} role="status">{message}<button aria-label="Chiudi" onClick={()=>setMessage('')}>×</button></div>}<footer className={shared.footer}>True Design</footer></main>;
}
