'use client';
import {useRef,useState} from 'react';
import {CATALOG,catalogFinish,cm} from './domain';
import Thumbnail from './thumbnail';
import styles from './configurator.module.css';
export const MODULE_MIME='application/x-true-linea';
type Props={disabled:boolean;onAdd:(code:string)=>void;onDrag:(code:string|null)=>void;onTouchDrop:(code:string,x:number,y:number)=>void};
export default function Catalog({disabled,onAdd,onDrag,onTouchDrop}:Props){
 const [filter,setFilter]=useState('all');
 const [ghost,setGhost]=useState<{code:string;x:number;y:number}|null>(null);
 const gesture=useRef<{code:string;x:number;y:number;active:boolean}|null>(null);
 const suppressClick=useRef(false);
 const strip=useRef<HTMLDivElement>(null);
 return <section className={styles.catalog} aria-label="Catalogo moduli">
  <div className={styles.catalogHeading}>
   <div><h2>Aggiungi un modulo</h2><p>Trascina un modulo nel 3D oppure selezionalo.</p></div>
   <div className={styles.filters} aria-label="Filtra per altezza">
    {([['all','Tutti'],['0.6','H 60'],['1.03','H 103'],['1.46','H 146']] as const).map(([value,label])=><button key={value} aria-pressed={filter===value} onClick={()=>{setFilter(value);strip.current?.scrollTo({left:0});}}>{label}</button>)}
   </div>
  </div>
  <div className={styles.catalogGrid} ref={strip}>
   {CATALOG.filter(p=>filter==='all'||p.height===Number(filter)).map(p=>{
    const finish=catalogFinish(p.code);
    return <button key={p.code} className={styles.productCard} disabled={disabled} draggable={!disabled}
     aria-label={`Aggiungi LN ${p.code}, ${p.name}`}
     onClick={e=>{if(suppressClick.current){suppressClick.current=false;e.preventDefault();return;}onAdd(p.code);}}
     onDragStart={e=>{e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData(MODULE_MIME,p.code);e.dataTransfer.setData('text/plain',`LN ${p.code}`);onDrag(p.code);}}
     onDragEnd={()=>onDrag(null)}>
     <div className={styles.thumbnail}
      onPointerDown={e=>{if(e.pointerType!=='touch'||disabled)return;gesture.current={code:p.code,x:e.clientX,y:e.clientY,active:false};e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{const g=gesture.current;if(!g||g.code!==p.code)return;if(!g.active&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>9){g.active=true;onDrag(p.code);}if(g.active){setGhost({code:p.code,x:e.clientX,y:e.clientY});if(e.clientY<90)window.scrollBy(0,-18);else if(e.clientY>window.innerHeight-60)window.scrollBy(0,18);}}}
      onPointerUp={e=>{const g=gesture.current;gesture.current=null;if(g?.active){suppressClick.current=true;onTouchDrop(g.code,e.clientX,e.clientY);setTimeout(()=>{suppressClick.current=false;},0);}setGhost(null);onDrag(null);}}
      onPointerCancel={()=>{gesture.current=null;setGhost(null);onDrag(null);}}>
      <Thumbnail code={p.code} {...finish}/>
     </div>
     <div className={styles.cardText}><strong>LN {p.code}</strong><span>{cm(p.width)} × 48 × {cm(p.height)} cm</span><span className={styles.addMark} aria-hidden="true">+</span></div>
    </button>;
   })}
  </div>
  <div className={styles.catalogNavigation}><span>12 moduli · profondità 48 cm</span><div><button aria-label="Moduli precedenti" onClick={()=>strip.current?.scrollBy({left:-420,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>‹</button><button aria-label="Moduli successivi" onClick={()=>strip.current?.scrollBy({left:420,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>›</button></div></div>
  {ghost&&<div className={styles.dragGhost} style={{left:ghost.x,top:ghost.y}}><Thumbnail code={ghost.code} {...catalogFinish(ghost.code)}/><span>LN {ghost.code}</span></div>}
 </section>;
}
