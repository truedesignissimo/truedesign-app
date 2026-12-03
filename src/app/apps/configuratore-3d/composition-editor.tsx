'use client';
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import {CATALOG,cm,layout,totals,type Configuration} from './domain';
import {elevationSlot} from './elevation';
import ElevationDrawing from './elevation-drawing';
import Thumbnail from './thumbnail';
import {MODULE_MIME} from './catalog';
import type {Selection} from './viewer';
import styles from './composition-editor.module.css';

export const EXISTING_MODULE_MIME='application/x-true-linea-instance';
export type CompositionEditorHandle={dropCatalog:(code:string,x:number,y:number)=>boolean};
type Props={config:Configuration;selection:Selection;onSelect:(selection:Selection)=>void;onActivate:(selection:Selection)=>void;onMove:(id:string,slot:number)=>void;onRemove:(id:string)=>void;onInsert:(code:string,slot:number)=>void;onUndo:()=>void;onRedo:()=>void;canUndo:boolean;canRedo:boolean};

export default forwardRef<CompositionEditorHandle,Props>(function CompositionEditor({config,selection,onSelect,onActivate,onMove,onRemove,onInsert,onUndo,onRedo,canUndo,canRedo},ref){
 const scroll=useRef<HTMLDivElement>(null),canvas=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const [available,setAvailable]=useState(900),[slot,setSlot]=useState<number|null>(null),[menu,setMenu]=useState<number|null>(null);
 const [dragged,setDragged]=useState<string|null>(null),[ghost,setGhost]=useState<{id:string;x:number;y:number}|null>(null);
 const gesture=useRef<{id:string;x:number;y:number;active:boolean}|null>(null),suppressClick=useRef(false);
 useEffect(()=>{const el=scroll.current;if(!el)return;const observer=new ResizeObserver(()=>setAvailable(el.clientWidth));observer.observe(el);setAvailable(el.clientWidth);return()=>observer.disconnect();},[]);
 useEffect(()=>{if(menu!==null&&!dialog.current?.open)dialog.current?.showModal();else if(menu===null&&dialog.current?.open)dialog.current.close();},[menu]);
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setSlot(null);setDragged(null);setGhost(null);gesture.current=null;setMenu(null);}};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[]);
 const rows=layout(config),total=totals(config);
 const scale=Math.max(130,Math.min(210,(available-80)/Math.max(total.width,1)));
 const width=Math.max(available,total.width*scale+80),origin=(width-total.width*scale)/2;
 const drawingHeight=Math.max(1.03,total.height)+.03,drawingPixels=drawingHeight*scale;
 const selectedIndex=selection?.kind==='module'?config.modules.findIndex(m=>m.id===selection.id):-1;
 const selected=selectedIndex<0?null:config.modules[selectedIndex];
 const gapX=(i:number)=>origin+(i<rows.length?rows[i].x:total.width)*scale;
 const dropSlot=(x:number)=>{const rect=canvas.current?.getBoundingClientRect();return rect?elevationSlot(config,(x-rect.left-origin)/scale):rows.length;};
 const inside=(x:number,y:number)=>{const rect=canvas.current?.getBoundingClientRect();return !!rect&&x>=Math.max(rect.left,scroll.current?.getBoundingClientRect().left??rect.left)&&x<=Math.min(rect.right,scroll.current?.getBoundingClientRect().right??rect.right)&&y>=rect.top&&y<=rect.bottom;};
 const reset=()=>{gesture.current=null;setDragged(null);setGhost(null);setSlot(null);};
 const ghostIndex=ghost?config.modules.findIndex(m=>m.id===ghost.id):-1;
 useImperativeHandle(ref,()=>({dropCatalog:(code,x,y)=>{if(!inside(x,y))return false;onInsert(code,dropSlot(x));return true;}}));

 return <section className={styles.editor} aria-label="Editor 2D della composizione">
  <header className={styles.heading}><div><h2>La tua composizione <span>{config.modules.length} moduli</span></h2><p>Vista frontale 2D. Trascina i moduli per spostarli; usa + per aggiungerne uno.</p></div><div className={styles.history}><button onClick={onUndo} disabled={!canUndo} aria-label="Annulla ultima modifica">↶</button><button onClick={onRedo} disabled={!canRedo} aria-label="Ripeti modifica">↷</button></div></header>
  <div className={styles.toolbar}><span>{selected?`LN ${selected.code} · posizione ${selectedIndex+1}`:'Seleziona un modulo per modificarlo.'}</span><div><button disabled={!selected||selectedIndex===0} onClick={()=>selected&&onMove(selected.id,selectedIndex-1)}>Sposta a sinistra</button><button disabled={!selected||selectedIndex===rows.length-1} onClick={()=>selected&&onMove(selected.id,selectedIndex+2)}>Sposta a destra</button><button className={styles.remove} disabled={!selected} onClick={()=>selected&&onRemove(selected.id)}>Rimuovi</button></div></div>
  <div className={styles.scroll} ref={scroll}>
   <div ref={canvas} className={styles.canvas} style={{width,height:drawingPixels+170}}
    onDragOver={e=>{if(e.dataTransfer.types.includes(MODULE_MIME)||e.dataTransfer.types.includes(EXISTING_MODULE_MIME)){e.preventDefault();e.dataTransfer.dropEffect=e.dataTransfer.types.includes(EXISTING_MODULE_MIME)?'move':'copy';setSlot(dropSlot(e.clientX));}}}
    onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setSlot(null);}}
    onDrop={e=>{e.preventDefault();const position=dropSlot(e.clientX),id=e.dataTransfer.getData(EXISTING_MODULE_MIME),code=e.dataTransfer.getData(MODULE_MIME);reset();if(id)onMove(id,position);else if(code)onInsert(code,position);}}>
    {!rows.length&&<p className={styles.empty}>Aggiungi un modulo con + oppure trascinalo dal catalogo.</p>}
    {rows.map((row,index)=><button key={row.module.id} draggable={false} className={`${styles.module} ${selected?.id===row.module.id?styles.selected:''} ${dragged===row.module.id?styles.dragged:''}`} style={{left:origin+row.x*scale,top:8,width:row.product.width*scale,height:drawingPixels+30}}
     aria-label={`Seleziona LN ${row.module.code}, posizione ${index+1}. Usa le frecce per spostarlo.`} aria-pressed={selected?.id===row.module.id}
     onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}onActivate({kind:'module',id:row.module.id});}}
     onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();onSelect({kind:'module',id:row.module.id});onMove(row.module.id,e.key==='ArrowLeft'?index-1:index+2);}}}
     onPointerDown={e=>{if(e.button!==0)return;gesture.current={id:row.module.id,x:e.clientX,y:e.clientY,active:false};e.currentTarget.setPointerCapture(e.pointerId);}}
     onPointerMove={e=>{const g=gesture.current;if(!g||g.id!==row.module.id)return;if(!g.active&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>9){g.active=true;setDragged(g.id);onSelect({kind:'module',id:g.id});}if(g.active){setGhost({id:g.id,x:e.clientX,y:e.clientY});setSlot(inside(e.clientX,e.clientY)?dropSlot(e.clientX):null);const rect=scroll.current?.getBoundingClientRect();if(rect&&e.clientX>rect.right-36)scroll.current?.scrollBy(16,0);else if(rect&&e.clientX<rect.left+36)scroll.current?.scrollBy(-16,0);}}}
     onPointerUp={e=>{const g=gesture.current;if(g?.active){suppressClick.current=true;if(inside(e.clientX,e.clientY))onMove(g.id,dropSlot(e.clientX));setTimeout(()=>{suppressClick.current=false;},0);}reset();}}
     onPointerCancel={reset}>
     <svg viewBox={`0 0 ${row.product.width} ${drawingHeight}`} width="100%" height={drawingPixels} aria-hidden="true"><ElevationDrawing config={config} index={index} height={drawingHeight}/>{selected?.id===row.module.id&&<rect x=".006" y={drawingHeight-row.product.height} width={row.product.width-.012} height={row.product.height} fill="none" stroke="#405839" strokeWidth="3" vectorEffect="non-scaling-stroke"/>}</svg>
     <span className={styles.moduleLabel}>{index+1}. LN {row.module.code}</span>
     <span className={styles.moduleHeight} style={{top:(drawingHeight-row.product.height)*scale+8}}>H {cm(row.product.height)}</span>
     <span className={styles.moduleDimension} style={{top:drawingPixels+84}}>{cm(row.product.width)} cm</span>
    </button>)}
    {slot!==null&&<div className={styles.dropMarker} style={{left:gapX(slot),height:drawingPixels+15}} aria-hidden="true"><span>{dragged?'Sposta qui':'Inserisci qui'}</span></div>}
    {Array.from({length:rows.length+1},(_,index)=><button key={index} className={styles.add} style={{left:gapX(index)-22,top:drawingPixels+48}} onClick={()=>setMenu(index)} disabled={config.modules.length>=20} aria-label={`Aggiungi modulo in posizione ${index+1}`}>+</button>)}
    {!!rows.length&&<><div className={styles.dimension} style={{left:origin,width:total.width*scale,top:drawingPixels+138}}><span>{cm(total.width)} cm complessivi</span></div><div className={styles.totalHeight} style={{left:origin-20,top:8+(drawingHeight-total.height)*scale,height:total.height*scale}}><span>{cm(total.height)} cm</span></div><div className={styles.depth}>Profondità 48 cm · Quote in cm</div></>}
   </div>
  </div>
  <p className={styles.footnote}>Colori sincronizzati con il 3D · Fianchi condivisi · Profondità 48 cm</p>
  <dialog ref={dialog} className={styles.dialog} aria-labelledby="linea-add-title" onCancel={()=>setMenu(null)} onClose={()=>setMenu(null)} onClick={e=>{if(e.target===e.currentTarget)setMenu(null);}}>
   <div className={styles.dialogHeading}><div><h3 id="linea-add-title">Aggiungi un modulo</h3><p>Posizione {(menu??0)+1} nella composizione</p></div><button aria-label="Chiudi selezione moduli" onClick={()=>setMenu(null)}>×</button></div>
   <div className={styles.choices}>{CATALOG.map(p=><button key={p.code} onClick={()=>{if(menu!==null)onInsert(p.code,menu);setMenu(null);}} aria-label={`Inserisci LN ${p.code} in posizione ${(menu??0)+1}`}><Thumbnail code={p.code}/><strong>LN {p.code}</strong><span>{cm(p.width)} × 48 × {cm(p.height)} cm</span></button>)}</div>
  </dialog>
  {ghost&&ghostIndex>=0&&<div className={styles.ghost} style={{left:ghost.x,top:ghost.y}}><svg viewBox={`0 0 ${rows[ghostIndex].product.width} ${drawingHeight}`}><ElevationDrawing config={config} index={ghostIndex} height={drawingHeight}/></svg></div>}
 </section>;
});
