'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {COLORS} from './domain';
import styles from './quick-finishes.module.css';

export type Swatch={name:string;value:string;hex:string};
export type PopupPoint={x:number;y:number};
// True Design, Material Finishes and Color Swatches 2025, pp. 15–16.
// Camira ERA. RGB values are averaged from the official digital swatches.
export const FABRIC_SWATCHES:Swatch[]=[
 ['CSE30 Transition','#D4CEC4'],['CSE31 Splitsecond','#D6B47D'],['CSE27 Measure','#DF8B48'],['CSE26 Turn','#E47864'],['CSE24 Date','#D5A2A3'],
 ['CSE33 Analogue','#CACBB0'],['CSE36 Notation','#A3C4A8'],['CSE37 Rest','#5DBEAF'],['CSE43 Late','#8FA0A8'],['CSE09 Prime','#735C74'],
].map(([name,hex])=>({name:'Camira ERA '+name,value:hex,hex}));
export const RAL_SWATCHES:Swatch[]=['1013','1002','1017','2001','3013','6021','6028','5008','7000','7044'].map(code=>{
 const [value,name,hex]=COLORS.find(c=>c[0]===code)!;
 return {value,name:`RAL ${value} · ${name}`,hex};
});
export const WOOD_SWATCHES:Swatch[]=[{value:'oak',name:'Rovere naturale',hex:'#c9aa83'},{value:'ash',name:'Frassino',hex:'#e6d5b9'}];
export const LACQUER_WOOD_SWATCHES=[...WOOD_SWATCHES.slice(0,1),...RAL_SWATCHES];
export function popupPoint(container:HTMLElement,x:number,y:number):PopupPoint{
 const r=container.getBoundingClientRect();
 return {x:Math.max(Math.min(170,r.width/2),Math.min(r.width-Math.min(170,r.width/2),x-r.left)),y:Math.max(52,Math.min(r.height-148,y-r.top))};
}

export default function QuickFinishes({point,swatches,value,onChange,onClose,onLeft,onRight,onRemove,children,headerAccessory,leftLabel='Ruota a sinistra',rightLabel='Ruota a destra'}:{
 point:PopupPoint;swatches:Swatch[];value:string;onChange:(value:string,all:boolean)=>void;onClose:()=>void;
 onLeft?:()=>void;onRight?:()=>void;onRemove:()=>void;children?:ReactNode;headerAccessory?:ReactNode;leftLabel?:string;rightLabel?:string;
}){
 const ref=useRef<HTMLDivElement>(null),[all,setAll]=useState(false);
 const close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))close.current();};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')close.current();};
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape);};
 },[]);
 return <div ref={ref} className={styles.popup} data-below={point.y<(children?210:165)} style={{left:point.x,top:point.y}} role="toolbar" aria-label="Modifica rapida">
  <div className={styles.scope}><button type="button" aria-pressed={!all} onClick={()=>setAll(false)}>Modulo</button><button type="button" aria-pressed={all} onClick={()=>setAll(true)}>Composizione</button>{headerAccessory}</div>
  <div className={styles.controls}>
   <div className={styles.swatches} style={{gridTemplateColumns:`repeat(${Math.min(5,swatches.length)},1fr)`}}>{swatches.map(s=><button type="button" key={s.value} title={s.name} aria-label={s.name} aria-pressed={value===s.value} onClick={()=>onChange(s.value,all)}><span style={{background:s.hex}}/></button>)}</div>
   <div className={styles.tools}>{onLeft&&<button type="button" aria-label={leftLabel} title={leftLabel} onClick={onLeft}><svg viewBox="0 0 24 24"><path d="M9 10 5 6l4-4M5 6h7a8 8 0 1 1-8 9"/></svg></button>}{onRight&&<button type="button" aria-label={rightLabel} title={rightLabel} onClick={onRight}><svg viewBox="0 0 24 24"><path d="m15 10 4-4-4-4m4 4h-7a8 8 0 1 0 8 9"/></svg></button>}<button type="button" aria-label="Elimina" title="Elimina" onClick={onRemove}><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg></button></div>
  </div>{children&&<div className={styles.extra}>{children}</div>}
 </div>;
}
