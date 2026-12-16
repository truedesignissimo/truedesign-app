'use client';
import {useEffect,useRef,useState} from 'react';
import ActionButton from '../action-button';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {CATALOG,PRODUCT,isAttachment,type Kind} from './catalog';
import {addPiece,bounds,changeSlot,compatibleHosts,duplicatePiece,initialPieces,readSaved,removePiece,rotatePiece,type Piece,type Result} from './domain';
import {examples} from './examples';
import {createExampleCycle} from '../example-cycle';
import type {ViewerHandle} from './viewer';
import axonometric from './data/axonometric-solid.json';
import PlanEditor from './plan-editor';
import styles from './millepiedi.module.css';
import SoftFinishesControl,{DEFAULT_SOFT_FINISHES,type SoftFinishes} from '../soft-finishes';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <p className={styles.loading}>Preparazione vista 3D…</p>});
const STORAGE='true-millepiedi-structural-v1';
const examplesByComposition=new Map(examples.map(({pieces})=>[JSON.stringify(pieces),pieces]));
const cm=(m:number)=>Math.round(m*100).toLocaleString('it-IT');
export default function Configurator(){
 const [pieces,setPieces]=useState<Piece[]>(initialPieces),[selected,setSelected]=useState<string|null>(null),[filter,setFilter]=useState('seat'),[message,setMessage]=useState(''),[ready,setReady]=useState(false),[revision,setRevision]=useState(0),[quick,setQuick]=useState<string|null>(null),[quick3d,setQuick3d]=useState<"2d"|"3d"|null>(null);
 const [finishes,setFinishes]=useState<SoftFinishes>({...DEFAULT_SOFT_FINISHES,fabric:'#3e445f'});
 const viewer=useRef<ViewerHandle>(null),dialog=useRef<HTMLDialogElement>(null),latest=useRef(pieces);latest.current=pieces;
 const history=useRef<{past:Piece[][];future:Piece[][]}>({past:[],future:[]}),previewStart=useRef<Piece[]|null>(null);
 const cycle=useRef<ReturnType<typeof createExampleCycle<string>>|null>(null);
 const touchDrag=useRef<{code:string;x:number;y:number;moved:boolean}|null>(null),suppressClick=useRef(false);
 const chosen=pieces.find(p=>p.id===selected),hostId=chosen?.hostId??chosen?.id,quickPiece=pieces.find(p=>p.id===quick);
 const total=pieces.length?bounds(pieces):{width:0,depth:0,height:0};
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE);if(raw){const saved=readSaved(JSON.parse(raw));if(saved)setPieces(saved);}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(STORAGE,JSON.stringify(pieces));}catch{}},[pieces,ready]);
 useEffect(()=>{try{const raw=localStorage.getItem('true-millepiedi-finishes-v1');if(raw){const f=JSON.parse(raw);if(/^#[0-9a-f]{6}$/i.test(f.fabric)&&typeof f.metal==='string'&&typeof f.wood==='string')setFinishes(f);}}catch{}},[]);
 function updateFinishes(f:SoftFinishes){setFinishes(f);try{localStorage.setItem('true-millepiedi-finishes-v1',JSON.stringify(f));}catch{}}
 useEffect(()=>{if(quickPiece)dialog.current?.showModal();else if(dialog.current?.open)dialog.current.close();},[quickPiece]);
 useEffect(()=>{if(selected&&!pieces.some(p=>p.id===selected))setSelected(null);},[pieces,selected]);
 function commit(next:Piece[]){const before=previewStart.current??latest.current;previewStart.current=null;if(JSON.stringify(before)!==JSON.stringify(next)){history.current.past.push(before);if(history.current.past.length>50)history.current.past.shift();history.current.future=[];setRevision(n=>n+1);}setPieces(next);}
 function apply(r:Result){if(r.error){setMessage(r.error);return false;}commit(r.pieces);setMessage(r.snapped?'Elementi agganciati.':'Composizione aggiornata.');return true;}
 function add(code:string,point?:{x:number;z:number}){
  const id=crypto.randomUUID(),product=PRODUCT[code];let result:Result;
  if(isAttachment(product)){result=addPiece(pieces,code,point??{x:0,z:0},id,point?undefined:hostId);}
  else if(point)result=addPiece(pieces,code,point,id);
  else {result={pieces,error:'Non c’è spazio per aggiungere questo elemento.'};const b=bounds(pieces);for(let n=0;n<12;n++){const candidate=pieces.length?{x:b.maxX+product.width/2+.24,z:b.minZ+product.depth/2+n*(product.depth+.2)}:{x:0,z:0};result=addPiece(pieces,code,candidate,id);if(!result.error)break;}}
  if(apply(result)){setSelected(id);setMessage(isAttachment(product)?`MP ${code} aggiunto alla seduta. Trascina la seduta per spostarli insieme.`:`MP ${code} aggiunto.`);}
 }
 function duplicate(id:string){const newId=crypto.randomUUID();if(apply(duplicatePiece(pieces,id,newId))){setSelected(newId);setQuick(null);}}
 function remove(id:string){commit(removePiece(pieces,id));setQuick(null);setMessage('Elemento rimosso.');}
 function clearComposition(){commit([]);setSelected(null);setQuick(null);setQuick3d(null);setMessage('Composizione svuotata.');}
 function loadExample(){
  const visible=JSON.stringify(pieces);
  const next=cycle.current??=createExampleCycle([...examplesByComposition.keys()],visible);
  const example=examplesByComposition.get(next(visible))!;
  commit(example.map(p=>({...p})));
  setSelected(null);setQuick(null);setQuick3d(null);setMessage('');requestAnimationFrame(()=>viewer.current?.fit());
 }
 function undo(){const p=history.current.past.pop();if(!p)return;history.current.future.push(pieces);setPieces(p);setRevision(n=>n+1);setMessage('Ultima modifica annullata.');}
 function redo(){const p=history.current.future.pop();if(!p)return;history.current.past.push(pieces);setPieces(p);setRevision(n=>n+1);setMessage('Modifica ripristinata.');}
 function openQuick(id:string){setMessage('');setSelected(id);setQuick3d('2d');}
 function positionControl(p:Piece){if(PRODUCT[p.code].kind!=='insert')return <button onClick={()=>apply(rotatePiece(pieces,p.id))}>{p.hostId?'Cambia lato':'Ruota 90°'}</button>;const host=pieces.find(h=>h.id===p.hostId)!;return <label>Posto<select aria-label="Posto del tavolino centrale" value={p.slot??0} onChange={e=>apply(changeSlot(pieces,p.id,Number(e.target.value)))}>{Array.from({length:Math.round(PRODUCT[host.code].width/.6)},(_,i)=><option key={i} value={i}>{i+1}</option>)}</select></label>;}
 const categories:{id:string;label:string;kinds:Kind[]}[]=[{id:'seat',label:'Sedute',kinds:['seat']},{id:'back',label:'Schienali',kinds:['back']},{id:'tables',label:'Tavolini',kinds:['insert','side-table','table']}];
 return <main className={styles.page} data-revision={revision}>
  <header className={styles.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><Link href="/apps/configuratore-3d">Prodotti <span>/ Millepiedi</span></Link><div className={styles.exports}><button disabled title="Download PDF in preparazione">PDF</button><button disabled title="Download 3DM in preparazione">3DM</button></div></header>
  <div className={styles.content}>
   <section className={styles.stage} aria-label="Millepiedi in 3D" onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect="copy";}} onDrop={e=>{e.preventDefault();const code=e.dataTransfer.getData("application/x-millepiedi"),point=viewer.current?.point(e.clientX,e.clientY);if(code&&point)add(code,point);}}><Viewer ref={viewer} pieces={pieces} selected={selected} finishes={finishes} onSelect={id=>{setQuick3d('3d');setSelected(id);}} onPreview={next=>{previewStart.current??=latest.current;setPieces(next);}} onCommit={commit} onMessage={setMessage}/>{quick3d==='3d'&&chosen&&<div className={styles.mini} role="toolbar" aria-label={`Modifica MP ${chosen.code}`}><button aria-label="Ruota a sinistra" title="Ruota a sinistra" onClick={()=>apply(rotatePiece(pieces,chosen.id,-1))}>↺</button><button aria-label="Ruota a destra" title="Ruota a destra" onClick={()=>apply(rotatePiece(pieces,chosen.id,1))}>↻</button><button aria-label="Duplica" title="Duplica" onClick={()=>{duplicate(chosen.id);setQuick3d(null);}}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="8" y="7" width="11" height="12" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/></svg></button><button aria-label="Elimina" title="Elimina" onClick={()=>{remove(chosen.id);setQuick3d(null);}}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg></button><button aria-label="Chiudi" title="Chiudi" onClick={()=>setQuick3d(null)}>⌃</button></div>}<div className={styles.title}><span>PARISOTTO + FORMENTON / TRUE DESIGN</span><h1>Millepiedi</h1></div><div className={styles.measure}>{cm(total.width)} × {cm(total.depth)} × {cm(total.height)} cm</div><div className={styles.viewControls}><button onClick={()=>viewer.current?.fit()}>3D</button><button onClick={()=>viewer.current?.top()}>Pianta</button><ActionButton action="frame" label="Inquadra composizione 3D" onClick={()=>viewer.current?.fit()}/></div><p className={styles.orbitHint}>Trascina per ruotare · Scorri per ingrandire</p></section>
   <div className={styles.finishSection}><SoftFinishesControl value={finishes} onChange={updateFinishes}/></div>
   <section className={styles.catalog} aria-label="Catalogo Millepiedi"><div className={styles.sectionHeading}><div><h2>Aggiungi un elemento</h2><p>Trascina nella pianta oppure seleziona un elemento.</p></div><div className={styles.filters} role="group" aria-label="Tipo di elemento">{categories.map(c=><button key={c.id} aria-pressed={filter===c.id} onClick={()=>setFilter(c.id)}>{c.label}</button>)}</div></div>
    <div className={styles.catalogRow}>{CATALOG.filter(p=>categories.find(c=>c.id===filter)!.kinds.includes(p.kind)).map(p=>{
     const compatible=!isAttachment(p)||compatibleHosts(pieces,p.code).length>0;return <button key={p.code} className={styles.card} aria-label={`Aggiungi MP ${p.code}, ${p.name}`} draggable={compatible} onDragStart={e=>{e.dataTransfer.setData('application/x-millepiedi',p.code);e.dataTransfer.effectAllowed='copy';}} onPointerDown={e=>{if(e.pointerType==='touch'&&compatible){touchDrag.current={code:p.code,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>{const d=touchDrag.current;if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)d.moved=true;}} onPointerCancel={()=>{touchDrag.current=null;}} onPointerUp={e=>{const d=touchDrag.current;touchDrag.current=null;if(!d?.moved)return;suppressClick.current=true;const target=document.elementFromPoint(e.clientX,e.clientY),plan=target?.closest('svg[aria-label="Composizione Millepiedi in pianta"]') as SVGSVGElement|null,stage=target?.closest('section[aria-label="Millepiedi in 3D"]');if(plan){const pt=plan.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const matrix=plan.getScreenCTM();if(matrix){const q=pt.matrixTransform(matrix.inverse());add(d.code,{x:q.x,z:q.y});}}else if(stage){const q=viewer.current?.point(e.clientX,e.clientY);if(q)add(d.code,q);}else setMessage('Trascina il modulo sulla pianta o sul 3D.');}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}add(p.code);}} title={!compatible?'Aggiungi prima una seduta compatibile':p.name}><div className={styles.cardVisual}><img src={(axonometric as Record<string,string>)[p.code]} alt="" draggable={false}/></div><strong>MP {p.code}</strong><span>{p.name}</span></button>;})}</div>
    <p className={styles.catalogHint}>{filter==='back'?'Gli schienali da 120 e 180 cm si applicano a sedute dritte della stessa lunghezza.':filter==='tables'?'I tavolini centrali occupano un posto da 60 cm. I laterali si fissano ai lati delle sedute dritte.':'Gli elementi modulari si agganciano sui connettori compatibili. Le panche autonome si posizionano liberamente.'}</p>
   </section>
   <section className={styles.composition} aria-label="Editor composizione Millepiedi"><div className={styles.sectionHeading}><div><h2>La tua composizione</h2><p>{pieces.filter(p=>!p.hostId).length} elementi · {pieces.filter(p=>p.hostId).length} accessori</p></div><div className={styles.history}><ActionButton action="example" onClick={loadExample}/><ActionButton action="new" disabled={!pieces.length} onClick={clearComposition}/><ActionButton action="undo" disabled={!history.current.past.length} onClick={()=>{undo();setSelected(null);setQuick(null);setQuick3d(null);}}/></div></div>
    <div className={styles.selection}>{chosen?<><strong>MP {chosen.code}</strong><span>{PRODUCT[chosen.code].name}</span><div><button onClick={()=>openQuick(chosen.id)}>Modifica</button>{positionControl(chosen)}<button onClick={()=>duplicate(chosen.id)}>Duplica</button><button onClick={()=>remove(chosen.id)}>Rimuovi</button></div></>:<span>Seleziona un elemento nel 2D o nel 3D per modificarlo.</span>}</div>
    <PlanEditor pieces={pieces} selected={selected} finishes={finishes} onSelect={setSelected} onEdit={openQuick} onPreview={next=>{previewStart.current??=latest.current;setPieces(next);}} onCommit={commit} onAdd={add} onMessage={setMessage}/>
    {quick3d==='2d'&&chosen&&<div className={styles.miniPlan} role="toolbar" aria-label={`Modifica 2D MP ${chosen.code}`}><button aria-label="Ruota a sinistra" onClick={()=>apply(rotatePiece(pieces,chosen.id,-1))}>↺</button><button aria-label="Ruota a destra" onClick={()=>apply(rotatePiece(pieces,chosen.id,1))}>↻</button><button aria-label="Duplica" onClick={()=>{duplicate(chosen.id);setQuick3d(null);}}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="8" y="7" width="11" height="12" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/></svg></button><button aria-label="Elimina" onClick={()=>{remove(chosen.id);setQuick3d(null);}}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg></button><button aria-label="Chiudi" onClick={()=>setQuick3d(null)}>⌃</button></div>}
   </section>
  </div>
  <dialog ref={dialog} className={styles.dialog} aria-labelledby="mp-quick-title" onCancel={()=>setQuick(null)} onClose={()=>setQuick(null)} onClick={e=>{if(e.target===e.currentTarget)setQuick(null);}}>
   {quickPiece&&<>
    <header><div><span>MODIFICA ELEMENTO</span><h2 id="mp-quick-title">MP {quickPiece.code}</h2></div><button aria-label="Chiudi modifica" onClick={()=>setQuick(null)}>×</button></header>
    <p>{PRODUCT[quickPiece.code].name}</p>
    {quickPiece.hostId&&<p className={styles.hint}>Collegato alla seduta MP {pieces.find(p=>p.id===quickPiece.hostId)?.code}. Si sposta insieme alla seduta.</p>}
    <div className={styles.dialogActions}>{positionControl(quickPiece)}<button onClick={()=>duplicate(quickPiece.id)}>Duplica</button><button onClick={()=>remove(quickPiece.id)}>Rimuovi</button></div>
    {message&&<p className={styles.hint} role="status">{message}</p>}
    <button className={styles.done} onClick={()=>setQuick(null)}>Fatto</button>
   </>}
  </dialog>
  {message&&!quickPiece&&<div className={styles.toast} role="status" key={message}>{message}<button aria-label="Chiudi messaggio" onClick={()=>setMessage('')}>×</button></div>}
  <footer className={styles.footer}>True Design</footer>
 </main>;
}
