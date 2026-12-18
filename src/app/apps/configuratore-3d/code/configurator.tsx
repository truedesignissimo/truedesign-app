'use client';
import {useEffect,useRef,useState} from 'react';
import QuickFinishes,{popupPoint,FABRIC_SWATCHES,WOOD_SWATCHES,LACQUER_WOOD_SWATCHES} from '../quick-finishes';
import ActionButton from '../action-button';
import ProfessionalFinishes,{softFinishGroups,inheritedFinishes} from '../professional-finishes';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {CATALOG,PRODUCT,add,move,rotate,remove,polygon,visualPolygon,accessoryPolygon,tableList,feet,footWorld,addTable,removeTable,createExample,compatibleBack,setBack,type Piece} from './domain';
import type {ViewerHandle} from './viewer';
import shared from '../millepiedi/millepiedi.module.css';
import styles from './code.module.css';
import {DEFAULT_SOFT_FINISHES,type SoftFinishes} from '../soft-finishes';
import {colorHex} from '../domain';
import {examples} from './examples';
import {createExampleCycle} from '../example-cycle';
import thumbnails from './thumbnails.json';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <p>Preparazione vista 3D…</p>});
const KEY='true-code-structural-v1';
const examplesByComposition=new Map(examples.map(({pieces})=>[JSON.stringify(pieces),pieces]));
export default function Configurator(){
 const [pieces,setPieces]=useState<Piece[]>(createExample),[selected,setSelected]=useState<string|null>(null),[message,setMessage]=useState(''),[revision,setRevision]=useState(0),[frozen,setFrozen]=useState<string|null>(null),[finishes,setFinishes]=useState<SoftFinishes>(DEFAULT_SOFT_FINISHES),[recoverable,setRecoverable]=useState<Piece[]|null>(null),[tableMode,setTableMode]=useState<string|null>(null),[selectedTable,setSelectedTable]=useState<{id:string;foot:number}|null>(null),[popup,setPopup]=useState<{view:'plan'|'stage';x:number;y:number}|null>(null);
 const stageRef=useRef<HTMLElement>(null),planRef=useRef<HTMLElement>(null),viewer=useRef<ViewerHandle>(null),svg=useRef<SVGSVGElement>(null),latest=useRef(pieces),history=useRef<{past:Piece[][];future:Piece[][]}>({past:[],future:[]}),preview=useRef<Piece[]|null>(null),drag=useRef<{id:string;start:{x:number;z:number};piece:Piece;initial:Piece[];last:Piece[];moved:boolean}|null>(null);latest.current=pieces;
 const touch=useRef<{code:string;x:number;y:number;moved:boolean}|null>(null),suppressClick=useRef(false);
 const cycle=useRef<ReturnType<typeof createExampleCycle<string>>|null>(null);
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved)&&saved.every(p=>p&&PRODUCT[p.code]&&typeof p.id==='string'&&[p.x,p.z,p.rotation].every(Number.isFinite))&&JSON.stringify(saved)!==JSON.stringify(createExample()))setRecoverable(saved);}}catch{}},[]);
 useEffect(()=>{try{const raw=localStorage.getItem('true-code-finishes-v1');if(raw){const f=JSON.parse(raw);if(/^#[0-9a-f]{6}$/i.test(f.fabric)&&typeof f.metal==='string'&&typeof f.wood==='string')setFinishes(f);}}catch{}},[]);
 function updateFinishes(f:SoftFinishes){setFinishes(f);try{localStorage.setItem('true-code-finishes-v1',JSON.stringify(f));}catch{}}
 function save(next:Piece[]){try{localStorage.setItem(KEY,JSON.stringify(next));}catch{}}
 function commit(next:Piece[]){const old=preview.current??latest.current;preview.current=null;if(JSON.stringify(old)!==JSON.stringify(next)){history.current.past.push(old);if(history.current.past.length>50)history.current.past.shift();history.current.future=[];setRevision(n=>n+1);}setPieces(next);save(next);}
 function loadExample(){
  const visible=JSON.stringify(pieces);
  const next=cycle.current??=createExampleCycle([...examplesByComposition.keys()],visible);
  const example=examplesByComposition.get(next(visible))!;
  commit(example.map(p=>({...p})));
  setSelected(null);setSelectedTable(null);setPopup(null);setTableMode(null);setFrozen(null);setMessage('');requestAnimationFrame(()=>viewer.current?.fit());
 }
 function restore(){if(!recoverable)return;commit(recoverable);setRecoverable(null);setSelected(null);requestAnimationFrame(()=>viewer.current?.fit());}
 function apply(result:{pieces:Piece[];error?:string}){if(result.error){setMessage(result.error);return false;}commit(result.pieces);setMessage('');return true;}
 function addAt(code:string,point?:{x:number;z:number}){const p=PRODUCT[code];let result;if(point)result=add(latest.current,code,point,true);else{const edge=Math.max(0,...latest.current.flatMap(p=>polygon(p).map(q=>q.x)));result=add(latest.current,code,{x:edge+p.width/2+.12,z:0});}if(!result.error){const id=result.pieces.at(-1)?.id;result={...result,pieces:result.pieces.map(p=>p.id===id?{...p,...inheritedFinishes(pieces,finishes)}:p)};}if(apply(result))setSelected(result.pieces.at(-1)?.id??null);}
 function duplicate(piece:Piece){const edge=Math.max(0,...latest.current.flatMap(p=>polygon(p).map(q=>q.x))),r=add(latest.current,piece.code,{x:edge+PRODUCT[piece.code].width/2+.12,z:0});if(r.error){setMessage(r.error);return;}const id=r.pieces.at(-1)!.id,next=r.pieces.map(p=>p.id===id?{...p,back:piece.back,backSide:piece.backSide,table:piece.table,tables:piece.tables}:p);commit(next);setSelected(id);}
 function onPreview(next:Piece[]){preview.current??=latest.current;setPieces(next);}
 function undo(){const p=history.current.past.pop();if(p){history.current.future.push(pieces);setPieces(p);save(p);setSelected(null);setRevision(n=>n+1);}}
 function redo(){const p=history.current.future.pop();if(p){history.current.past.push(pieces);setPieces(p);save(p);setSelected(null);setRevision(n=>n+1);}}
 const chosen=pieces.find(p=>p.id===selected),points=pieces.flatMap(p=>[...visualPolygon(p),...accessoryPolygon(p,'back'),...tableList(p).flatMap(t=>accessoryPolygon(p,'table',t))]),minX=Math.min(-1,...points.map(p=>p.x)),maxX=Math.max(1,...points.map(p=>p.x)),minZ=Math.min(-.8,...points.map(p=>p.z)),maxZ=Math.max(.8,...points.map(p=>p.z)),width=Math.max(3,maxX-minX+1),height=Math.max(2.5,maxZ-minZ+1,width*.65),view=frozen??`${(minX+maxX-width)/2} ${(minZ+maxZ-height)/2} ${width} ${height}`;
 function selectTable(id:string,foot:number,view:'plan'|'stage',x:number,y:number){setSelectedTable({id,foot});setSelected(id);showPopup(view,x,y);}
 function placeTable(id:string,foot:number){if(!tableMode)return;const result=addTable(latest.current,id,foot,tableMode);if(apply(result)){setTableMode(null);setSelected(null);setSelectedTable(null);setPopup(null);}}
 function showPopup(view:'plan'|'stage',x:number,y:number){const r=(view==='plan'?planRef:stageRef).current?.getBoundingClientRect();if(r&&planRef.current)setPopup({view,...popupPoint(planRef.current,x,y)});}
 function point(x:number,y:number){const el=svg.current!,p=el.createSVGPoint(),matrix=el.getScreenCTM();p.x=x;p.y=y;if(!matrix)return {x:0,z:0};const v=p.matrixTransform(matrix.inverse());return {x:v.x,z:v.y};}
 function icon(p:Piece){return visualPolygon(p).map(q=>`${q.x},${q.z}`).join(' ');}
 function thumbnail(code:string){
  const parts=thumbnails[code as keyof typeof thumbnails];
  const shade='code-surface-'+code;
  return <svg viewBox="-.9 -.55 1.8 1.12" aria-hidden="true">
   <defs><radialGradient id={shade} cx="35%" cy="20%" r="79%">
    <stop stopColor="#fafaf8"/><stop offset=".7" stopColor="#e4e5e0"/><stop offset="1" stopColor="#bfc2b8"/>
   </radialGradient></defs>
   {parts.map(({role,points},index)=><polygon key={index} points={points}
    fill={role==='metal'?'#777c73':'url(#'+shade+')'} stroke="#373b35" strokeWidth=".007" strokeLinejoin="round"/>)}
  </svg>;
 }
 function changeFinish(group:string,value:string,all:boolean){
  const key=group as keyof SoftFinishes;
  if(!pieces.length){updateFinishes({...finishes,[key]:value});return;}
  commit(pieces.map(p=>all||p.id===selected?{...p,[key]:value}:p));
 }
 return <main className={shared.page} data-revision={revision}>
  <header className={shared.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><Link href="/apps/configuratore-3d">Configuratore 3D</Link></header>
  <div className={`${shared.content} ${styles.content}`}>
   <div className={styles.views}>
    <section ref={stageRef} className={`${shared.stage} ${styles.stage}`} aria-label="Code in 3D"><Viewer ref={viewer} pieces={pieces} selected={null} finishes={finishes} onSelect={(id,x,y,foot)=>{if(foot!==undefined)selectTable(id,foot,'stage',x,y);else{setSelectedTable(null);setSelected(id);showPopup('stage',x,y);}}} tableMode={null} onPlaceTable={placeTable} onPreview={onPreview} onCommit={commit}/><div className={shared.title}><h1>Code</h1></div><div className={shared.exports}><button disabled title="Download PDF in preparazione">PDF</button><button disabled title="Download 3DM in preparazione">3DM</button></div><div className={shared.viewControls}><ActionButton action="frame" onClick={()=>viewer.current?.fit()}/></div></section>
    <section ref={planRef} className={`${shared.composition} ${styles.planSection}`} aria-label="La tua composizione"><div className={shared.sectionHeading}><div><h2>La tua composizione</h2></div><div className={`${shared.history} ${styles.actions}`}><ActionButton action="example" onClick={loadExample}/>{recoverable&&<button className={styles.textAction} onClick={restore}>Ripristina progetto</button>}<ActionButton action="new" disabled={!pieces.length} onClick={()=>{commit([]);setSelected(null);setSelectedTable(null);setPopup(null);setTableMode(null);setMessage('');}}/><ActionButton action="undo" disabled={!history.current.past.length} onClick={()=>{undo();setSelectedTable(null);setPopup(null);setTableMode(null);setMessage('');}}/></div></div>
     <svg ref={svg} className={`${shared.plan} ${styles.plan}`} viewBox={view} aria-label="Composizione Code in pianta" role="group" onPointerDown={()=>{setSelected(null);setSelectedTable(null);setPopup(null);}} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';}} onDrop={e=>{e.preventDefault();const code=e.dataTransfer.getData('application/x-true-code');if(code)addAt(code,point(e.clientX,e.clientY));}} onPointerMove={e=>{const d=drag.current;if(!d)return;const p=point(e.clientX,e.clientY),dx=p.x-d.start.x,dz=p.z-d.start.z;if(!d.moved&&Math.hypot(dx,dz)<.02)return;d.moved=true;setPopup(null);const r=move(d.initial,d.id,{x:d.piece.x+dx,z:d.piece.z+dz},true);if(!r.error){d.last=r.pieces;onPreview(r.pieces);}}} onPointerUp={()=>{const d=drag.current;drag.current=null;setFrozen(null);if(d?.moved)commit(d.last);}} onPointerCancel={()=>{if(drag.current)commit(drag.current.initial);drag.current=null;setFrozen(null);}}>
      <defs><pattern id="code-grid" width=".1" height=".1" patternUnits="userSpaceOnUse"><path d="M .1 0 H0 V.1" fill="none" stroke="#d7dbd1" strokeWidth=".002"/></pattern></defs><rect x="-100" y="-100" width="200" height="200" fill="url(#code-grid)"/>
      {pieces.map(p=><g key={p.id} role="button" tabIndex={0} aria-label={`Seleziona CD ${p.code}`} aria-pressed={selected===p.id} onPointerDown={e=>{e.stopPropagation();if(tableMode)return;setSelectedTable(null);setSelected(p.id);showPopup('plan',e.clientX,e.clientY);setFrozen(view);svg.current?.setPointerCapture(e.pointerId);drag.current={id:p.id,start:point(e.clientX,e.clientY),piece:p,initial:pieces,last:pieces,moved:false};}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelectedTable(null);setSelected(p.id);const r=e.currentTarget.getBoundingClientRect();showPopup('plan',r.left+r.width/2,r.top+r.height/2);}const arrows:Record<string,{x:number;z:number}>={ArrowLeft:{x:-.05,z:0},ArrowRight:{x:.05,z:0},ArrowUp:{x:0,z:-.05},ArrowDown:{x:0,z:.05}};const delta=arrows[e.key];if(delta){e.preventDefault();setSelected(p.id);apply(move(pieces,p.id,{x:p.x+delta.x,z:p.z+delta.z},true));}}}><polygon points={icon(p)} fill={p.fabric??finishes.fabric} stroke={p.id===selected?'#263e22':'#5f6857'} strokeWidth={p.id===selected?.025:.01}/><g>{p.back&&<polygon pointerEvents="none" points={accessoryPolygon(p,'back').map(q=>`${q.x},${q.z}`).join(' ')} fill={p.fabric??finishes.fabric} stroke="#414b3d" strokeWidth=".012"/>}{tableList(p).map(t=><polygon key={t.foot} onPointerDown={e=>{e.stopPropagation();if(!tableMode)selectTable(p.id,t.foot,'plan',e.clientX,e.clientY);}} points={accessoryPolygon(p,'table',t).map(q=>`${q.x},${q.z}`).join(' ')} fill={(p.wood??finishes.wood)==='oak'?'#c9aa83':colorHex(p.wood??finishes.wood)} stroke="#716a5c" strokeWidth=".008"/>)}</g><text x={p.x} y={p.z+.025} textAnchor="middle" fontSize=".075" fill="#fff" stroke="#26312a" strokeWidth=".012" paintOrder="stroke" pointerEvents="none">CD {p.code}</text></g>)}
      {tableMode&&pieces.flatMap(p=>feet(p).map((_,i)=>{if(tableList(p).some(t=>t.foot===i))return null;const f=footWorld(p,i);return <g className={styles.tableAnchor} key={`${p.id}-${i}`} role="button" tabIndex={0} aria-label={`Aggancia al piedino ${i+1} di CD ${p.code}`} onPointerDown={e=>{e.preventDefault();e.stopPropagation();}} onClick={e=>{e.stopPropagation();placeTable(p.id,i);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();placeTable(p.id,i);}}}><circle cx={f.x} cy={f.z} r=".085" fill="transparent"/><circle className={styles.anchorDot} cx={f.x} cy={f.z} r=".045" fill="#e4c990" stroke="#51452e" strokeWidth=".012" pointerEvents="none"/></g>;}))}
     </svg>
     {chosen&&popup?.view==='plan'&&<QuickFinishes key={chosen.id+(selectedTable?.foot??'')} point={popup} swatches={selectedTable?LACQUER_WOOD_SWATCHES:FABRIC_SWATCHES} value={selectedTable?chosen.wood??finishes.wood:chosen.fabric??finishes.fabric} onChange={(value,all)=>commit(pieces.map(p=>all||p.id===chosen.id?{...p,[selectedTable?'wood':'fabric']:value}:p))} onClose={()=>setPopup(null)} onLeft={selectedTable?undefined:()=>apply(rotate(pieces,chosen.id,-1,30))} onRight={selectedTable?undefined:()=>apply(rotate(pieces,chosen.id,1,30))} onRemove={()=>{commit(selectedTable?removeTable(pieces,selectedTable.id,selectedTable.foot):remove(pieces,chosen.id));setSelected(null);setSelectedTable(null);setPopup(null);}}>{!selectedTable&&compatibleBack(chosen.code)&&<><label>Schienale <select value={chosen.back??''} onChange={e=>apply(setBack(pieces,chosen.id,e.target.value))}><option value="">Nessuno</option><option value={compatibleBack(chosen.code)!}>CD {compatibleBack(chosen.code)}</option></select></label>{chosen.back&&<button onClick={()=>commit(pieces.map(p=>p.id===chosen.id?{...p,backSide:p.backSide===-1?1:-1}:p))}>Inverti lato</button>}</>}</QuickFinishes>}
    </section>
   </div>
   <section className={`${shared.catalog} ${styles.codeCatalog}`}><div className={`${shared.catalogRow} ${styles.catalogItems}`}>{CATALOG.map(p=><button key={p.code} className={shared.card} draggable title={p.name} onDragStart={e=>{e.dataTransfer.setData('application/x-true-code',p.code);e.dataTransfer.effectAllowed='copy';}} onPointerDown={e=>{if(e.pointerType==='touch'){touch.current={code:p.code,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>{if(touch.current&&Math.hypot(e.clientX-touch.current.x,e.clientY-touch.current.y)>8)touch.current.moved=true;}} onPointerCancel={()=>{touch.current=null;}} onPointerUp={e=>{const d=touch.current;touch.current=null;if(!d?.moved)return;suppressClick.current=true;const target=document.elementFromPoint(e.clientX,e.clientY),plan=target?.closest('svg[aria-label="Composizione Code in pianta"]'),stage=target?.closest('section[aria-label="Code in 3D"]');if(plan)addAt(d.code,point(e.clientX,e.clientY));}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}addAt(p.code);}}><div className={shared.cardVisual}>{thumbnail(p.code)}</div><strong>CD {p.code}</strong><span>{p.name}</span></button>)}{['TL3R','TL4R'].map(code=><button key={code} className={shared.card} aria-pressed={tableMode===code} onClick={()=>{setTableMode(code);setSelected(null);setSelectedTable(null);setPopup(null);setMessage('Seleziona un piedino evidenziato nella pianta.');}}><div className={shared.cardVisual}>{thumbnail(code)}</div><strong>CD {code}</strong><span>Tavolino Ø {code==='TL3R'?30:40}</span></button>)}</div>{tableMode&&<button onClick={()=>{setTableMode(null);setMessage('');}}>Annulla inserimento tavolino</button>}</section>
   <ProfessionalFinishes groups={softFinishGroups(pieces,finishes,chosen,false)} hasSelection={!!chosen} onChange={changeFinish}/>
  </div>{message&&<div className={shared.toast} role="status">{message}<button aria-label="Chiudi" onClick={()=>setMessage('')}>×</button></div>}<footer className={shared.footer}>True Design</footer>
 </main>;
}
