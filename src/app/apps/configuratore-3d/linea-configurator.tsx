'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {CATALOG,insertFromCatalog,remove,reorderModule,applyFinishToAll,initialConfiguration,validConfiguration,product,totals,cm,euro,type Configuration,type FinishPart} from './domain';
import {applyTonalPalette} from './color-tools';
import type {Selection,ViewerHandle} from './viewer';
import Catalog from './catalog';
import CompositionEditor,{type CompositionEditorHandle} from './composition-editor';
import FinishControls from './finish-controls';
import styles from './configurator.module.css';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <div className={styles.loading}>Preparazione vista 3D…</div>});
const STORAGE='true-linea-3d-v1';
type History={past:Configuration[];present:Configuration;future:Configuration[]};
export default function ConfiguratorPage(){
 const [history,setHistory]=useState<History|null>(null),[selection,setSelection]=useState<Selection>(null);
 const [part,setPart]=useState<FinishPart>('frame'),[localDoors,setLocalDoors]=useState(false),[quick,setQuick]=useState(false);
 const [notice,setNotice]=useState(''),[exporting,setExporting]=useState<string|null>(null),[dragging,setDragging]=useState<string|null>(null);
 const [camera,setCamera]=useState<'iso'|'front'|'top'>('iso');
 const dropArea=useRef<HTMLDivElement>(null),editor=useRef<CompositionEditorHandle>(null),viewer=useRef<ViewerHandle>(null),dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{let c=initialConfiguration();try{const saved=localStorage.getItem(STORAGE);if(saved&&validConfiguration(JSON.parse(saved)))c=JSON.parse(saved);}catch{}c=applyFinishToAll(applyFinishToAll(c,'frame',c.finishes?.frame??c.modules[0]?.frame??'6021'),'side',c.finishes?.side??c.sides[0]??'6021');setHistory({past:[],present:c,future:[]});},[]);
 const c=history?.present;
 useEffect(()=>{if(c)try{localStorage.setItem(STORAGE,JSON.stringify(c));}catch{setNotice('Configurazione in memoria: salvataggio locale non disponibile.');}},[c]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{if(quick&&!dialog.current?.open)dialog.current?.showModal();else if(!quick&&dialog.current?.open)dialog.current.close();},[quick]);
 useEffect(()=>{if(!quick)setLocalDoors(false);},[quick]);
 useEffect(()=>{const close=(e:PointerEvent)=>{document.querySelectorAll('details[open]').forEach(el=>{if(!el.contains(e.target as Node))el.removeAttribute('open');});};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')document.querySelectorAll('details[open]').forEach(el=>el.removeAttribute('open'));};window.addEventListener('pointerdown',close);window.addEventListener('keydown',escape);return()=>{window.removeEventListener('pointerdown',close);window.removeEventListener('keydown',escape);};},[]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,textarea,select'))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
 useEffect(()=>{if(c)viewer.current?.view(camera);},[c?.modules.length,camera]);
 function commit(next:Configuration){setHistory(h=>h&&next!==h.present?{past:[...h.past.slice(-49),h.present],present:next,future:[]}:h);}
 function undo(){setQuick(false);setHistory(h=>h?.past.length?{past:h.past.slice(0,-1),present:h.past.at(-1)!,future:[h.present,...h.future]}:h);}
 function redo(){setQuick(false);setHistory(h=>h?.future.length?{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)}:h);}
 if(!c||!history)return <main className={styles.app}><div className={styles.loading}>Preparazione di Linea…</div></main>;
 const selected=selection?.kind==='module'?c.modules.find(m=>m.id===selection.id):undefined;
 const total=totals(c),selectedIndex=selected?c.modules.findIndex(m=>m.id===selected.id):-1;
 const finish=part==='side'?c.finishes?.side??c.sides[0]:part==='door'&&localDoors&&selected?selected.door:c.finishes?.[part]??c.modules[0]?.[part]??'6021';
 function pick(s:Selection){setSelection(s);setLocalDoors(false);if(s?.kind==='side')setPart('side');setQuick(!!s);}
 function add(code:string,index=c!.modules.length){if(c!.modules.length>=20){setNotice('Puoi inserire fino a 20 moduli.');return;}const at=Math.max(0,Math.min(index,c!.modules.length)),next=insertFromCatalog(c!,code,at);if(next===c)return;commit(next);setSelection({kind:'module',id:next.modules[at].id});setNotice(`LN ${code} aggiunto.`);}
 function drop(code:string,x:number,y:number){setDragging(null);if(!CATALOG.some(p=>p.code===code))return;const rect=dropArea.current?.getBoundingClientRect();if(rect&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom)add(code,viewer.current?.insertionIndex(x,y));else editor.current?.dropCatalog(code,x,y);}
 function change(code:string){if(part==='door'&&localDoors&&selected){if(code==='oak'&&!product(selected.code).oak)return;commit({...c!,modules:c!.modules.map(m=>m.id===selected.id?{...m,door:code}:m)});}else commit(applyFinishToAll(c!,part,code));}
 function reorder(id:string,slot:number){const next=reorderModule(c!,id,slot);if(next===c)return;commit(next);setSelection({kind:'module',id});setNotice('Posizione del modulo aggiornata.');}
 function removeModule(id:string){commit(remove(c!,id));setSelection(null);setQuick(false);setNotice('Modulo rimosso. Puoi annullare la modifica.');}
 function duplicate(){if(!selected||c!.modules.length>=20)return;const next=insertFromCatalog(c!,selected.code,selectedIndex+1);next.modules[selectedIndex+1]={...selected,id:next.modules[selectedIndex+1].id};commit(next);setSelection({kind:'module',id:next.modules[selectedIndex+1].id});setNotice('Modulo duplicato.');}
 function tonal(){commit(applyTonalPalette(c!,finish));setLocalDoors(false);setNotice('Palette tono su tono applicata alla composizione.');}
 async function download(format:'pdf'|'3dm'|'glb'){setExporting(format);try{if(format==='pdf'){const {exportPDF}=await import('./export-pdf');await exportPDF(c!,viewer.current?.snapshot()??'');}else{const {exportModel}=await import('./export-model');await exportModel(c!,format);}setNotice(`${format.toUpperCase()} scaricato.`);}catch{setNotice('Esportazione non riuscita. Riprova.');}finally{setExporting(null);}}
 const controls=(local:boolean)=><FinishControls part={part} finish={finish} onPart={p=>{setPart(p);setLocalDoors(false);}} onChange={change} allowOak={!localDoors||!!selected&&!!product(selected.code).oak} localDoors={localDoors} onLocalDoors={local&&selected&&product(selected.code).doors?setLocalDoors:undefined} onTonal={tonal}/>;
 return <main className={styles.app}>
  <header className={styles.header}><a href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></a><a className={styles.appTitle} href="/apps/configuratore-3d">Prodotti <span>/ Linea</span></a><div className={styles.headerActions}><span className={styles.saved}>Salvataggio sul dispositivo</span><details className={styles.downloadMenu}><summary>{exporting?'Preparazione…':'Scarica'} <span>↓</span></summary><div>{(['pdf','3dm','glb'] as const).map(f=><button key={f} disabled={!c.modules.length||!!exporting} onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');download(f);}}>{f==='pdf'?'PDF quotato':f==='3dm'?'Modello 3DM':'Modello GLB'}</button>)}</div></details></div></header>
  <div className={styles.workspace}><div className={styles.designColumn}>
   <section className={styles.stage} aria-label="Composizione Linea"><div ref={dropArea} className={styles.dropScene}>
    <div className={styles.productTitle}><div><p className={styles.eyebrow}>967 Arch / True Design</p><h1>Linea</h1></div><span className={styles.dimension}>{cm(total.width)} × 48 × {cm(total.height)} cm</span></div>
    <Viewer ref={viewer} config={c} selection={selection} onSelect={pick}/>
    {!c.modules.length&&<div className={styles.empty}>Aggiungi un modulo dal catalogo.</div>}{dragging&&<div className={styles.dropHint}>Rilascia per inserire LN {dragging}</div>}
   </div><div className={styles.sceneFooter}><p>Trascina per ruotare · Scorri per ingrandire</p><div className={styles.views} aria-label="Vista 3D">{([['iso','3D'],['front','Frontale'],['top','Pianta']] as const).map(([v,label])=><button key={v} aria-pressed={camera===v} onClick={()=>{setCamera(v);viewer.current?.view(v);}}>{label}</button>)}<button aria-label="Inquadra composizione" onClick={()=>viewer.current?.view(camera)}>⌖</button></div></div></section>
   <Catalog disabled={c.modules.length>=20} onAdd={code=>add(code)} onDrag={setDragging} onTouchDrop={drop}/>
  </div><aside className={styles.inspector} aria-label="Finiture della composizione"><div className={styles.inspectorHeading}><p className={styles.eyebrow}>La tua palette</p><h2>Finiture</h2></div>{controls(false)}<div className={styles.price}><div><span>Prezzo di listino</span><strong>{euro(total.price)}</strong></div><p>IVA esclusa.</p></div></aside></div>
  <CompositionEditor ref={editor} config={c} selection={selection} onSelect={setSelection} onActivate={pick} onMove={reorder} onRemove={removeModule} onInsert={add} onUndo={undo} onRedo={redo} canUndo={!!history.past.length} canRedo={!!history.future.length}/>
  <footer className={styles.footer}>True Design</footer>
  <dialog ref={dialog} className={styles.quickDialog} aria-labelledby="quick-title" onCancel={()=>setQuick(false)} onClose={()=>setQuick(false)} onClick={e=>{if(e.target===e.currentTarget)setQuick(false);}}><div className={styles.quickHeading}><div><p className={styles.eyebrow}>Modifica rapida</p><h2 id="quick-title">{selected?`LN ${selected.code}`:'Fianchi della composizione'}</h2></div><button aria-label="Chiudi modifica rapida" onClick={()=>setQuick(false)}>×</button></div>{selected&&<div className={styles.quickActions}><button onClick={duplicate} disabled={c.modules.length>=20}>Duplica</button><button className={styles.remove} onClick={()=>removeModule(selected.id)}>Rimuovi modulo</button></div>}{controls(true)}<p className={styles.colorNote}>Piani e fianchi cambiano su tutta la composizione. Le ante possono avere una finitura diversa per modulo.</p></dialog>
  <div className={styles.toast} role="status" aria-live="polite">{notice}</div>
 </main>;
}
