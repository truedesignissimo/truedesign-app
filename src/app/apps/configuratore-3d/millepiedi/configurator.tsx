'use client';
import {useEffect,useRef,useState} from 'react';
import QuickFinishes,{popupPoint,FABRIC_SWATCHES,WOOD_SWATCHES,LACQUER_WOOD_SWATCHES} from '../quick-finishes';
import ActionButton from '../action-button';
import ProfessionalFinishes,{softFinishGroups,inheritedFinishes} from '../professional-finishes';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {CATALOG,PRODUCT,isAttachment,type Kind} from './catalog';
import {addPiece,bounds,changeSlot,compatibleHosts,initialPieces,readSaved,removePiece,rotatePiece,type Piece,type Result} from './domain';
import {examples} from './examples';
import {createExampleCycle} from '../example-cycle';
import type {ViewerHandle} from './viewer';
import axonometric from './data/axonometric-solid.json';
import PlanEditor from './plan-editor';
import styles from './millepiedi.module.css';
import layout from '../code/code.module.css';
import {DEFAULT_SOFT_FINISHES,type SoftFinishes} from '../soft-finishes';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <p className={styles.loading}>Preparazione vista 3D…</p>});
const STORAGE='true-millepiedi-structural-v1';
const examplesByComposition=new Map(examples.map(({pieces})=>[JSON.stringify(pieces),pieces]));
const cm=(m:number)=>Math.round(m*100).toLocaleString('it-IT');
export default function Configurator(){
 const [pieces,setPieces]=useState<Piece[]>(initialPieces),[selected,setSelected]=useState<string|null>(null),[filter,setFilter]=useState('seat'),[message,setMessage]=useState(''),[ready,setReady]=useState(false),[revision,setRevision]=useState(0);
 const [finishes,setFinishes]=useState<SoftFinishes>({...DEFAULT_SOFT_FINISHES,fabric:'#3e445f'});
 const plan=useRef<HTMLElement>(null),[popup,setPopup]=useState<{x:number;y:number}|null>(null);
 const viewer=useRef<ViewerHandle>(null),latest=useRef(pieces);latest.current=pieces;
 const history=useRef<{past:Piece[][];future:Piece[][]}>({past:[],future:[]}),previewStart=useRef<Piece[]|null>(null);
 const cycle=useRef<ReturnType<typeof createExampleCycle<string>>|null>(null);
 const touchDrag=useRef<{code:string;x:number;y:number;moved:boolean}|null>(null),suppressClick=useRef(false);
 const chosen=pieces.find(p=>p.id===selected),hostId=chosen?.hostId??chosen?.id;
 const total=pieces.length?bounds(pieces):{width:0,depth:0,height:0};
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE);if(raw){const saved=readSaved(JSON.parse(raw));if(saved)setPieces(saved);}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(STORAGE,JSON.stringify(pieces));}catch{}},[pieces,ready]);
 useEffect(()=>{try{const raw=localStorage.getItem('true-millepiedi-finishes-v1');if(raw){const f=JSON.parse(raw);if(/^#[0-9a-f]{6}$/i.test(f.fabric)&&typeof f.metal==='string'&&typeof f.wood==='string')setFinishes(f);}}catch{}},[]);
 function updateFinishes(f:SoftFinishes){setFinishes(f);try{localStorage.setItem('true-millepiedi-finishes-v1',JSON.stringify(f));}catch{}}
 useEffect(()=>{if(selected&&!pieces.some(p=>p.id===selected))setSelected(null);},[pieces,selected]);
 function commit(next:Piece[]){const before=previewStart.current??latest.current;previewStart.current=null;if(JSON.stringify(before)!==JSON.stringify(next)){history.current.past.push(before);if(history.current.past.length>50)history.current.past.shift();history.current.future=[];setRevision(n=>n+1);}setPieces(next);}
 function apply(r:Result){if(r.error){setMessage(r.error);return false;}commit(r.pieces);setMessage('');return true;}
 function add(code:string,point?:{x:number;z:number}){
  const id=crypto.randomUUID(),product=PRODUCT[code];let result:Result;
  if(isAttachment(product)){result=addPiece(pieces,code,point??{x:0,z:0},id,point?undefined:hostId);}
  else if(point)result=addPiece(pieces,code,point,id,undefined,true);
  else {result={pieces,error:'Non c’è spazio per aggiungere questo elemento.'};const b=bounds(pieces);for(let n=0;n<12;n++){const candidate=pieces.length?{x:b.maxX+product.width/2+.24,z:b.minZ+product.depth/2+n*(product.depth+.2)}:{x:0,z:0};result=addPiece(pieces,code,candidate,id);if(!result.error)break;}}
  if(!result.error)result={...result,pieces:result.pieces.map(p=>p.id===id?{...p,...inheritedFinishes(pieces,finishes)}:p)};
  if(apply(result)){setSelected(id);setMessage(isAttachment(product)?`MP ${code} aggiunto alla seduta. Trascina la seduta per spostarli insieme.`:`MP ${code} aggiunto.`);}
 }
 function remove(id:string){commit(removePiece(pieces,id));setMessage('Elemento rimosso.');}
 function clearComposition(){commit([]);setSelected(null);setPopup(null);setMessage('Composizione svuotata.');}
 function loadExample(){
  const visible=JSON.stringify(pieces);
  const next=cycle.current??=createExampleCycle([...examplesByComposition.keys()],visible);
  const example=examplesByComposition.get(next(visible))!;
  commit(example.map(p=>({...p})));
  setSelected(null);setPopup(null);setMessage('');requestAnimationFrame(()=>viewer.current?.fit());
 }
 function undo(){const p=history.current.past.pop();if(!p)return;history.current.future.push(pieces);setPieces(p);setRevision(n=>n+1);setMessage('Ultima modifica annullata.');}
 function redo(){const p=history.current.future.pop();if(!p)return;history.current.past.push(pieces);setPieces(p);setRevision(n=>n+1);setMessage('Modifica ripristinata.');}
 function positionControl(p:Piece){if(PRODUCT[p.code].kind!=='insert')return <button onClick={()=>apply(rotatePiece(pieces,p.id))}>{p.hostId?'Cambia lato':'Ruota 90°'}</button>;const host=pieces.find(h=>h.id===p.hostId)!;return <label>Posto<select aria-label="Posto del tavolino centrale" value={p.slot??0} onChange={e=>apply(changeSlot(pieces,p.id,Number(e.target.value)))}>{Array.from({length:Math.round(PRODUCT[host.code].width/.6)},(_,i)=><option key={i} value={i}>{i+1}</option>)}</select></label>;}
 const categories:{id:string;label:string;kinds:Kind[]}[]=[{id:'seat',label:'Sedute',kinds:['seat']},{id:'back',label:'Schienali',kinds:['back']},{id:'tables',label:'Tavolini',kinds:['front-table','insert','side-table','table']}];
 function changeFinish(group:string,value:string,all:boolean){
  const key=group as keyof SoftFinishes;
  if(!pieces.length){updateFinishes({...finishes,[key]:value});return;}
  commit(pieces.map(p=>all||p.id===selected?{...p,[key]:value}:p));
 }
 return <main className={styles.page} data-revision={revision}>
  <header className={styles.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><Link href="/apps/configuratore-3d">Configuratore 3D</Link></header>
  <div className={`${styles.content} ${layout.content}`}><div className={layout.views}>
   <section className={`${styles.stage} ${layout.stage}`} aria-label="Millepiedi in 3D"><Viewer ref={viewer} pieces={pieces} selected={null} finishes={finishes} onSelect={id=>{setSelected(id);}} onPreview={next=>{previewStart.current??=latest.current;setPieces(next);}} onCommit={commit} onMessage={setMessage}/><div className={styles.title}><h1>Millepiedi</h1></div><div className={styles.measure}>{cm(total.width)} × {cm(total.depth)} × {cm(total.height)} cm</div><div className={styles.exports}><button disabled title="Download PDF in preparazione">PDF</button><button disabled title="Download 3DM in preparazione">3DM</button></div><div className={styles.viewControls}><ActionButton action="frame" label="Inquadra composizione 3D" onClick={()=>viewer.current?.fit()}/></div></section>
   
   <section ref={plan} className={`${styles.composition} ${layout.planSection}`} aria-label="La tua composizione"><div className={styles.sectionHeading}><div><h2>La tua composizione</h2></div><div className={`${styles.history} ${layout.actions}`}><ActionButton action="example" onClick={loadExample}/><ActionButton action="new" disabled={!pieces.length} onClick={clearComposition}/><ActionButton action="undo" disabled={!history.current.past.length} onClick={()=>{undo();setSelected(null);setPopup(null);}}/></div></div>
    <PlanEditor pieces={pieces} selected={selected} finishes={finishes} onSelect={id=>{setSelected(id);setPopup(null);}} onEdit={(id,x,y)=>{setSelected(id);if(plan.current)setPopup(popupPoint(plan.current,x,y));}} onPreview={next=>{previewStart.current??=latest.current;setPieces(next);}} onCommit={commit} onAdd={add} onMessage={setMessage}/>
    {popup&&chosen&&<QuickFinishes key={chosen.id} point={popup} swatches={['seat','back','arm'].includes(PRODUCT[chosen.code].kind)?FABRIC_SWATCHES:LACQUER_WOOD_SWATCHES} value={['seat','back','arm'].includes(PRODUCT[chosen.code].kind)?chosen.fabric??finishes.fabric:chosen.wood??finishes.wood} onChange={(value,all)=>commit(pieces.map(p=>all||p.id===chosen.id?{...p,[['seat','back','arm'].includes(PRODUCT[chosen.code].kind)?'fabric':'wood']:value}:p))} onClose={()=>setPopup(null)} onLeft={()=>apply(rotatePiece(pieces,chosen.id,-1))} onRight={()=>apply(rotatePiece(pieces,chosen.id,1))} onRemove={()=>{remove(chosen.id);setSelected(null);setPopup(null);}}>{PRODUCT[chosen.code].kind==='insert'&&positionControl(chosen)}</QuickFinishes>}
   </section>
  </div>
   <section className={styles.catalog} aria-label="Catalogo Millepiedi"><div className={styles.sectionHeading}><div className={styles.filters} role="group" aria-label="Tipo di elemento">{categories.map(c=><button key={c.id} aria-pressed={filter===c.id} onClick={()=>setFilter(c.id)}>{c.label}</button>)}</div></div>
    <div className={styles.catalogRow}>{CATALOG.filter(p=>categories.find(c=>c.id===filter)!.kinds.includes(p.kind)).map(p=>{
     const compatible=!isAttachment(p)||compatibleHosts(pieces,p.code).length>0;return <button key={p.code} className={styles.card} aria-label={`Aggiungi MP ${p.code}, ${p.name}`} draggable={compatible} onDragStart={e=>{e.dataTransfer.setData('application/x-millepiedi',p.code);e.dataTransfer.effectAllowed='copy';}} onPointerDown={e=>{if(e.pointerType==='touch'&&compatible){touchDrag.current={code:p.code,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>{const d=touchDrag.current;if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)d.moved=true;}} onPointerCancel={()=>{touchDrag.current=null;}} onPointerUp={e=>{const d=touchDrag.current;touchDrag.current=null;if(!d?.moved)return;suppressClick.current=true;const target=document.elementFromPoint(e.clientX,e.clientY),plan=target?.closest('svg[aria-label="Composizione Millepiedi in pianta"]') as SVGSVGElement|null,stage=target?.closest('section[aria-label="Millepiedi in 3D"]');if(plan){const pt=plan.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const matrix=plan.getScreenCTM();if(matrix){const q=pt.matrixTransform(matrix.inverse());add(d.code,{x:q.x,z:q.y});}}}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}add(p.code);}} title={!compatible?'Aggiungi prima una seduta compatibile':p.name}><div className={styles.cardVisual}><img src={(axonometric as Record<string,string>)[p.code]} alt="" draggable={false}/></div><strong>MP {p.code}</strong><span>{p.name}</span></button>;})}</div>
   </section>
   <ProfessionalFinishes groups={softFinishGroups(pieces,finishes,chosen,false)} hasSelection={!!chosen} onChange={changeFinish}/>
  </div>
  {message&&<div className={styles.toast} role="status" key={message}>{message}<button aria-label="Chiudi messaggio" onClick={()=>setMessage('')}>×</button></div>}
  <footer className={styles.footer}>True Design</footer>
 </main>;
}
