'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {CATALOG,insertFromCatalog,remove,reorderModule,applyFinishToAll,initialConfiguration,validConfiguration,product,totals,cm,euro,type Configuration,type FinishPart} from './domain';
import type {Selection,ViewerHandle} from './viewer';
import Catalog,{MODULE_MIME} from './catalog';
import ActionButton from './action-button';
import QuickFinishes,{RAL_SWATCHES,WOOD_SWATCHES,popupPoint,type PopupPoint} from './quick-finishes';
import CompositionEditor,{type CompositionEditorHandle} from './composition-editor';
import ProfessionalFinishes,{STANDARD_RAL,commonValue,type FinishGroup} from './professional-finishes';
import styles from './configurator.module.css';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <div className={styles.loading}>Preparazione vista 3D…</div>});
const STORAGE='true-linea-3d-v1';
type History={past:Configuration[];present:Configuration;future:Configuration[]};
export default function ConfiguratorPage(){
 const [history,setHistory]=useState<History|null>(null),[selection,setSelection]=useState<Selection>(null);
 const [part,setPart]=useState<FinishPart>('frame'),[popup,setPopup]=useState<PopupPoint|null>(null);
 const [notice,setNotice]=useState(''),[exporting,setExporting]=useState<string|null>(null),[dragging,setDragging]=useState<string|null>(null);
 const [camera,setCamera]=useState<'iso'|'front'|'top'>('iso');
 const dropArea=useRef<HTMLDivElement>(null),editor=useRef<CompositionEditorHandle>(null),viewer=useRef<ViewerHandle>(null);
 useEffect(()=>{let c=initialConfiguration();try{const saved=localStorage.getItem(STORAGE);if(saved&&validConfiguration(JSON.parse(saved)))c=JSON.parse(saved);}catch{}setHistory({past:[],present:c,future:[]});},[]);
 const c=history?.present;
 useEffect(()=>{if(c)try{localStorage.setItem(STORAGE,JSON.stringify(c));}catch{setNotice('Configurazione in memoria: salvataggio locale non disponibile.');}},[c]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,textarea,select'))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
 useEffect(()=>{if(c)viewer.current?.view(camera);},[c?.modules.length,camera]);
 function commit(next:Configuration){setHistory(h=>h&&next!==h.present?{past:[...h.past.slice(-49),h.present],present:next,future:[]}:h);}
 function undo(){setPopup(null);setHistory(h=>h?.past.length?{past:h.past.slice(0,-1),present:h.past.at(-1)!,future:[h.present,...h.future]}:h);}
 function redo(){setPopup(null);setHistory(h=>h?.future.length?{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)}:h);}
 if(!c||!history)return <main className={styles.app}><div className={styles.loading}>Preparazione di Linea…</div></main>;
 const selected=selection?.kind==='module'?c.modules.find(m=>m.id===selection.id):undefined;
 const total=totals(c),selectedIndex=selected?c.modules.findIndex(m=>m.id===selected.id):-1;
 function pick(s:Selection,point?:PopupPoint){setSelection(s);setPart(s?.kind==='side'?'side':s?.kind==='module'&&c?.modules.some(m=>m.id===s.id&&product(m.code).doors)?'door':'frame');setPopup(point??null);}
 function add(code:string,index=c!.modules.length){if(c!.modules.length>=20){setNotice('Puoi inserire fino a 20 moduli.');return;}const at=Math.max(0,Math.min(index,c!.modules.length)),next=insertFromCatalog(c!,code,at);if(next===c)return;commit(next);setSelection({kind:'module',id:next.modules[at].id});setNotice(`LN ${code} aggiunto.`);}
 function drop(code:string,x:number,y:number){setDragging(null);if(CATALOG.some(p=>p.code===code))editor.current?.dropCatalog(code,x,y);}
 function reorder(id:string,slot:number){const next=reorderModule(c!,id,slot);if(next===c)return;commit(next);setSelection({kind:'module',id});setNotice('Posizione del modulo aggiornata.');}
 function randomExample(){let next:Configuration={...c!,modules:[],sides:[c!.finishes?.side??c!.sides[0]]};const size=2+Math.floor(Math.random()*3);for(let i=0;i<size;i++){const choice=CATALOG[Math.floor(Math.random()*CATALOG.length)];next=insertFromCatalog(next,choice.code,next.modules.length);}commit(next);setSelection(null);setPopup(null);}
 function removeModule(id:string){commit(remove(c!,id));setSelection(null);setPopup(null);setNotice('Modulo rimosso. Puoi annullare la modifica.');}
 function duplicate(){if(!selected||c!.modules.length>=20)return;const next=insertFromCatalog(c!,selected.code,selectedIndex+1);next.modules[selectedIndex+1]={...selected,id:next.modules[selectedIndex+1].id};commit(next);setSelection({kind:'module',id:next.modules[selectedIndex+1].id});setNotice('Modulo duplicato.');}
 async function download(format:'pdf'|'3dm'){setExporting(format);try{if(format==='pdf'){const {exportPDF}=await import('./export-pdf');await exportPDF(c!,viewer.current?.snapshot()??'');}else{const {exportModel}=await import('./export-model');await exportModel(c!);}setNotice(`${format.toUpperCase()} scaricato.`);}catch{setNotice('Esportazione non riuscita. Riprova.');}finally{setExporting(null);}}
 const group=(id:FinishPart,label:string):FinishGroup=>{
  const swatches=id==='door'&&c.modules.some(m=>product(m.code).oak)?[...STANDARD_RAL,WOOD_SWATCHES[0]]:STANDARD_RAL;
  const values=id==='side'?c.sides:c.modules.filter(m=>id!=='door'||product(m.code).doors).map(m=>m[id]);
  const selectedValue=selected&&(id!=='door'||product(selected.code).doors)?id==='side'?c.sides[selectedIndex]:selected[id]:undefined;
  return {id,label,swatches,selectedSwatches:id==='door'&&selected&&!product(selected.code).oak?STANDARD_RAL:swatches,value:commonValue(values,c.finishes?.[id]??'6021'),selectedValue,custom:'ral'};
 };
 function changeProfessional(id:string,value:string,all:boolean){
  const key=id as FinishPart;
  if(all){commit(applyFinishToAll(c!,key,value));return;}
  if(!selected)return;
  if(key==='side'){commit({...c!,sides:c!.sides.map((side,index)=>index===selectedIndex||index===selectedIndex+1?value:side)});return;}
  if(key==='door'&&(!product(selected.code).doors||value==='oak'&&!product(selected.code).oak))return;
  commit({...c!,modules:c!.modules.map(m=>m.id===selected.id?{...m,[key]:value}:m)});
 }
 return <main className={styles.app}>
  <header className={styles.header}><a href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></a><a className={styles.appTitle} href="/apps/configuratore-3d">Configuratore 3D</a></header>
  <div className={styles.workspace}><div className={styles.designColumn}><div className={styles.workspaceViews}>
   <section className={styles.stage} aria-label="Composizione Linea"><div ref={dropArea} className={styles.dropScene}>
    <div className={styles.productTitle}><div><h1>Linea</h1></div><span className={styles.dimension}>{cm(total.width)} × 48 × {cm(total.height)} cm</span></div>
    <Viewer ref={viewer} config={c} selection={null} onSelect={()=>{}} onMove={reorder}/>
    {!c.modules.length&&<div className={styles.empty}>Aggiungi un modulo dal catalogo.</div>}
   </div><div className={styles.sceneFooter}><div className={styles.exportActions}>{(['pdf','3dm'] as const).map(f=><button key={f} className={f==='pdf'?styles.primary:styles.secondary} disabled={!c.modules.length||!!exporting} onClick={()=>download(f)} aria-label={f==='pdf'?'Scarica PDF':'Scarica 3DM'}>{exporting===f?'Preparazione…':f.toUpperCase()}</button>)}</div><div className={styles.views}><ActionButton action="frame" onClick={()=>viewer.current?.view(camera)}/></div></div></section>
   <CompositionEditor ref={editor} config={c} selection={selection} onSelect={s=>{setSelection(s);setPopup(null);}} onActivate={pick} onMove={reorder} onRemove={removeModule} onInsert={add} onUndo={undo} onExample={randomExample} canUndo={!!history.past.length} onNew={()=>{commit({...c,modules:[],sides:[c.finishes?.side??c.sides[0]]});setSelection(null);setPopup(null);}} popup={popup&&selected?<QuickFinishes key={selected.id} point={popup} swatches={part==='door'&&selected.door==='oak'?WOOD_SWATCHES.slice(0,1):RAL_SWATCHES} value={part==='side'?c.sides[selectedIndex]:selected[part]} onChange={(value,all)=>{if(all)commit(applyFinishToAll(c,part,value));else if(part==='side')commit({...c,sides:c.sides.map((side,index)=>index===selectedIndex||index===selectedIndex+1?value:side)});else commit({...c,modules:c.modules.map(m=>m.id===selected.id?{...m,[part]:value}:m)});}} onClose={()=>setPopup(null)} onLeft={selectedIndex>0?()=>reorder(selected.id,selectedIndex-1):undefined} onRight={selectedIndex<c.modules.length-1?()=>reorder(selected.id,selectedIndex+2):undefined} leftLabel="Sposta a sinistra" rightLabel="Sposta a destra" onRemove={()=>removeModule(selected.id)}><label>Finitura <select aria-label="Finitura" value={part} onChange={e=>setPart(e.target.value as FinishPart)}>{product(selected.code).doors>0&&<option value="door">Ante</option>}<option value="frame">Struttura</option><option value="side">Fianchi</option></select></label>{part==='door'&&product(selected.code).oak&&<button onClick={()=>commit({...c,modules:c.modules.map(m=>m.id===selected.id?{...m,door:m.door==='oak'?'6021':'oak'}:m)})}>{selected.door==='oak'?'Verniciatura':'Rovere'}</button>}</QuickFinishes>:null}/>
   </div>
   <Catalog disabled={c.modules.length>=20} onAdd={code=>add(code)} onDrag={setDragging} onTouchDrop={drop}/>
   <ProfessionalFinishes groups={[group('frame','Struttura'),group('door','Ante'),group('side','Fianchi')]} hasSelection={!!selected} onChange={changeProfessional}/>
  </div><aside className={styles.inspector} aria-label="Prezzo della composizione"><div className={styles.price}><div><span>Prezzo di listino</span><strong>{euro(total.price)}</strong></div><p>IVA esclusa.</p></div></aside></div>
  <footer className={styles.footer}>True Design</footer>
  <div className={styles.toast} role="status" aria-live="polite">{notice}</div>
 </main>;
}
