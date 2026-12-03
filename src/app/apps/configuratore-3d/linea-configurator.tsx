'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {CATALOG,COLORS,insertFromCatalog,remove,initialConfiguration,validConfiguration,product,totals,cm,euro,colorHex,colorLabel,type Configuration} from './domain';
import type {Selection,ViewerHandle} from './viewer';
import Catalog,{MODULE_MIME} from './catalog';
import styles from './configurator.module.css';
const Viewer=dynamic(()=>import('./viewer'),{ssr:false,loading:()=> <div className={styles.loading}>Preparazione vista 3D…</div>});
const STORAGE='true-linea-3d-v1';
type History={past:Configuration[];present:Configuration;future:Configuration[]};
export default function ConfiguratorPage(){
 const [history,setHistory]=useState<History|null>(null);
 const [selection,setSelection]=useState<Selection>(null);
 const [tab,setTab]=useState<'frame'|'door'|'side'>('frame');
 const [notice,setNotice]=useState('');const [exporting,setExporting]=useState(false);
 const [dragging,setDragging]=useState<string|null>(null);const [dropOver,setDropOver]=useState(false);
 const dropArea=useRef<HTMLDivElement>(null);
 const [camera,setCamera]=useState<'iso'|'front'|'top'>('iso');const viewer=useRef<ViewerHandle>(null);
 useEffect(()=>{let c=initialConfiguration();try{const saved=localStorage.getItem(STORAGE);if(saved){const parsed=JSON.parse(saved);if(validConfiguration(parsed)){c=parsed;setNotice('Ultima configurazione ripristinata.');}}}catch{setNotice('Il salvataggio locale non è disponibile in questo browser.');}setHistory({past:[],present:c,future:[]});if(c.modules.length)setSelection({kind:'module',id:c.modules[0].id});},[]);
 const c=history?.present;
 useEffect(()=>{if(!c)return;try{localStorage.setItem(STORAGE,JSON.stringify(c));}catch{setNotice('Configurazione in memoria: salvataggio locale non disponibile.');}},[c]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),6000);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{if(c)viewer.current?.view(camera);},[c?.modules.length,camera]); // eslint-disable-line react-hooks/exhaustive-deps
 function commit(next:Configuration){setHistory(h=>h?{past:[...h.past.slice(-49),h.present],present:next,future:[]}:h);}
 function undo(){setHistory(h=>h?.past.length?{past:h.past.slice(0,-1),present:h.past.at(-1)!,future:[h.present,...h.future]}:h);}
 function redo(){setHistory(h=>h?.future.length?{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)}:h);}
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,textarea,select'))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}if(e.key==='Escape')setSelection(null);};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
 if(!c||!history)return <main className={styles.app}><div className={styles.loading}>Preparazione di Linea…</div></main>;
 const total=totals(c);const selected=selection?.kind==='module'?c.modules.find(m=>m.id===selection.id):undefined;
 const sideIndex=selection?.kind==='side'?Math.min(selection.index,c.modules.length):selected?c.modules.findIndex(m=>m.id===selected.id):0;
 const finish=tab==='side'?c.sides[sideIndex]:tab==='door'?selected?.door:selected?.frame;
 function choose(s:Selection){setSelection(s);if(s?.kind==='side')setTab('side');else if(tab==='side')setTab('frame');}
 function add(code:string,index=c!.modules.length){if(c!.modules.length>=20){setNotice('Puoi inserire fino a 20 moduli in una composizione.');return;}const at=Math.max(0,Math.min(index,c!.modules.length));const next=insertFromCatalog(c!,code,at);if(next===c)return;commit(next);choose({kind:'module',id:next.modules[at].id});setNotice(`LN ${code} aggiunto alla composizione.`);}
 function drop(code:string,x:number,y:number){const rect=dropArea.current?.getBoundingClientRect();setDragging(null);setDropOver(false);if(rect&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom&&CATALOG.some(p=>p.code===code))add(code,viewer.current?.insertionIndex(x,y));}
 function changeFinish(code:string){if(tab==='side'){commit({...c!,sides:c!.sides.map((s,i)=>i===sideIndex?code:s)});}else if(selected){commit({...c!,modules:c!.modules.map(m=>m.id===selected.id?{...m,[tab]:code}:m)});}}
 function move(direction:number){if(!selected)return;const at=c!.modules.findIndex(m=>m.id===selected.id);const to=at+direction;if(to<0||to>=c!.modules.length)return;const modules=[...c!.modules];[modules[at],modules[to]]=[modules[to],modules[at]];commit({...c!,modules});}
 async function download(){setExporting(true);try{const {exportPDF}=await import('./export-pdf');await exportPDF(c!,viewer.current?.snapshot()??'');setNotice('PDF della configurazione scaricato.');}catch{setNotice('Esportazione non riuscita. Riprova tra qualche istante.');}finally{setExporting(false);}}
 return <main className={styles.app}>
  <header className={styles.header}><a href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></a><div className={styles.appTitle}><a href="/apps/configuratore-3d" aria-label="Tutti i prodotti del configuratore">Prodotti</a><span>/ Linea</span></div><div className={styles.headerActions}><span className={styles.saved}>Salvataggio sul dispositivo</span><button className={styles.primary} onClick={download} disabled={!c.modules.length||exporting}>{exporting?'Preparazione PDF…':'Scarica PDF'}<span aria-hidden="true">↓</span></button></div></header>
  <div className={styles.workspace}>
   <div className={styles.designColumn}>
   <section className={styles.stage} aria-label="Composizione Linea">
    <div ref={dropArea} className={`${styles.dropScene} ${dropOver?styles.dropOver:''}`}
     onDragEnter={e=>{if(e.dataTransfer.types.includes(MODULE_MIME)){e.preventDefault();setDropOver(true);}}}
     onDragOver={e=>{if(e.dataTransfer.types.includes(MODULE_MIME)){e.preventDefault();e.dataTransfer.dropEffect='copy';setDropOver(true);}}}
     onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setDropOver(false);}}
     onDrop={e=>{e.preventDefault();drop(e.dataTransfer.getData(MODULE_MIME),e.clientX,e.clientY);}}>
     <div className={styles.productTitle}><div><p className={styles.eyebrow}>967 Arch / True Design</p><h1>Linea</h1></div><span className={styles.dimension}>{cm(total.width)} × 48 × {cm(total.height)} cm</span></div>
     <Viewer ref={viewer} config={c} selection={selection} onSelect={choose}/>
     {!c.modules.length&&<div className={styles.empty}>Aggiungi un modulo dal catalogo.</div>}
     {dragging&&<div className={styles.dropHint}>Rilascia qui per inserire LN {dragging}<span>Posizionalo a sinistra, a destra o tra i moduli.</span></div>}
    </div>
    <div className={styles.sceneFooter}><p>Trascina per ruotare · Scorri per ingrandire<br/><span>Tocca un modulo o un fianco per personalizzarlo.</span></p><div className={styles.views} aria-label="Vista 3D">{([['iso','3D'],['front','Frontale'],['top','Pianta']] as const).map(([v,label])=><button key={v} aria-pressed={camera===v} onClick={()=>{setCamera(v);viewer.current?.view(v);}}>{label}</button>)}<button aria-label="Inquadra composizione" onClick={()=>viewer.current?.view(camera)}>⌖</button></div></div>
   </section>
   <Catalog disabled={c.modules.length>=20} onAdd={code=>add(code)} onDrag={code=>{setDragging(code);if(!code)setDropOver(false);}} onTouchDrop={drop}/>
   </div>
   <aside className={styles.inspector} aria-label="Personalizzazione"><div className={styles.inspectorHeading}><p className={styles.eyebrow}>Personalizza</p><h2>{tab==='side'?`Fianco ${sideIndex+1}`:selected?`LN ${selected.code}`:'La tua composizione'}</h2><p>{tab==='side'?(sideIndex>0&&sideIndex<c.modules.length?'Condiviso tra due moduli':'Fianco esterno'):selected?product(selected.code).name:'Seleziona un modulo o un fianco nella scena.'}</p></div>
    <div className={styles.tabs} role="group" aria-label="Parte da personalizzare">{(['frame','door','side'] as const).map((part,i)=><button key={part} aria-pressed={tab===part} disabled={part==='door'&&(!selected||!product(selected.code).doors)} onClick={()=>setTab(part)}>{['Ripiani','Ante','Fianchi'][i]}</button>)}</div>
    {tab==='side'&&<div className={styles.boundaries} aria-label="Scegli il fianco">{c.sides.map((s,i)=><button key={i} style={{borderBottomColor:colorHex(s)}} aria-pressed={sideIndex===i} onClick={()=>choose({kind:'side',index:i})}>{i+1}<small>{i>0&&i<c.modules.length?'condiviso':'esterno'}</small></button>)}</div>}
    {(tab==='side'||selected)?<><div className={styles.finishTitle}><h3>{tab==='frame'?'Ripiani e struttura':tab==='door'?'Finitura ante':'Finitura fianco'}</h3><span>{colorLabel(finish??'6021')}</span></div><div className={styles.swatches} role="group" aria-label="Colori RAL">{COLORS.map(([code,name,hex])=><button key={code} title={`${code} · ${name}`} aria-label={`RAL ${code} ${name}`} aria-pressed={finish===code} onClick={()=>changeFinish(code)}><span className={styles.swatch} style={{backgroundColor:hex}}>{finish===code&&<span style={{color:['9005','6028','5008','8014','8012','3013','3016'].includes(code)?'#fff':'#20231e'}}>✓</span>}</span><small>{code}</small></button>)}</div>{tab==='door'&&selected&&product(selected.code).oak&&<button className={styles.wood} aria-pressed={finish==='oak'} onClick={()=>changeFinish('oak')}><span/>Rovere naturale {finish==='oak'&&'✓'}</button>}<p className={styles.colorNote}>Colori indicativi a schermo. Palette RAL True applicata a questo prototipo.</p></>:<p className={styles.colorNote}>Seleziona un modulo per modificarne le finiture.</p>}
    {selected&&tab!=='side'&&<div className={styles.moduleActions}><h3>Gestisci modulo</h3><div><button onClick={()=>move(-1)} disabled={c.modules[0].id===selected.id}>Sposta a sinistra</button><button onClick={()=>move(1)} disabled={c.modules.at(-1)!.id===selected.id}>Sposta a destra</button></div><div><button disabled={c.modules.length>=20} onClick={()=>{const copy={...selected,id:crypto.randomUUID()};commit({...c,modules:[...c.modules,copy],sides:[...c.sides,c.sides.at(-1)!]});choose({kind:'module',id:copy.id});}}>Duplica</button><button className={styles.remove} onClick={()=>{commit(remove(c,selected.id));setSelection(null);}}>Rimuovi</button></div></div>}
    <div className={styles.price}><div><span>Prezzo di listino</span><strong>{euro(total.price)}</strong></div><p>IVA esclusa.{total.deduction>0&&<><br/>{`Inclusa detrazione di ${euro(total.deduction)} per i fianchi condivisi.`}</>}</p></div>
   </aside>
  </div>
  <section className={styles.composition} aria-label="Ordine dei moduli"><div className={styles.sectionLabel}><h2>La tua composizione <span>{c.modules.length} moduli</span></h2><div className={styles.history}><button onClick={undo} disabled={!history.past.length} aria-label="Annulla ultima modifica">↶</button><button onClick={redo} disabled={!history.future.length} aria-label="Ripeti modifica">↷</button></div></div><div className={styles.moduleStrip}>{c.modules.map((m,i)=><button key={m.id} className={selected?.id===m.id?styles.selectedModule:''} onClick={()=>choose({kind:'module',id:m.id})}><span>{String(i+1).padStart(2,'0')}</span><strong>LN {m.code}</strong><small>{cm(product(m.code).width)} × {cm(product(m.code).height)} cm</small></button>)}<span className={styles.joinHint}>{c.modules.length>1?`${c.modules.length-1} fianchi condivisi · aggancio automatico`: 'Scegli un modulo dal catalogo'}</span></div></section>
  <footer className={styles.footer}><span>True Design</span><span>Linea · 967 Arch</span></footer><div className={styles.toast} role="status" aria-live="polite">{notice}</div>
 </main>;
}
