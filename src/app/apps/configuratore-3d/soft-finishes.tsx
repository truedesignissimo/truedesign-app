'use client';
import {useEffect,useRef,useState} from 'react';
import {COLORS} from './domain';
import styles from './soft-finishes.module.css';
export type SoftFinishes={fabric:string;metal:string;wood:string};
// Representative colours sampled from the product photographs in the technical documentation.
export const FABRIC_SAMPLES=[{name:'Blu grigio',hex:'#687784'},{name:'Blu notte',hex:'#3e445f'},{name:'Lilla',hex:'#9a9dae'},{name:'Rosa',hex:'#ad9192'},{name:'Rosso',hex:'#883020'},{name:'Verde',hex:'#646b66'},{name:'Marrone',hex:'#52302a'}] as const;
export const DEFAULT_SOFT_FINISHES:SoftFinishes={fabric:FABRIC_SAMPLES[0].hex,metal:'9005',wood:'oak'};
export default function SoftFinishesControl({value,onChange}:{value:SoftFinishes;onChange:(value:SoftFinishes)=>void}){
 const [open,setOpen]=useState(false),[draft,setDraft]=useState(value.fabric),picker=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!picker.current?.contains(e.target as Node))setOpen(false);},escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape);};},[open]);
 const set=(key:keyof SoftFinishes,v:string)=>onChange({...value,[key]:v});
 return <section className={styles.section} aria-label="Finiture"><div><h2>Finiture</h2><p>Colori applicati alla composizione</p></div><div className={styles.groups}>
  <fieldset><legend>Tessuto</legend><div className={styles.swatches}>{FABRIC_SAMPLES.map(c=><button type="button" key={c.hex} title={c.name} aria-label={c.name} aria-pressed={value.fabric===c.hex} onClick={()=>set('fabric',c.hex)} style={{background:c.hex}}/>)}<div className={styles.customWrap} ref={picker}><button type="button" className={styles.custom} aria-label="Colore tessuto personalizzato" aria-expanded={open} onClick={()=>{setDraft(value.fabric);setOpen(!open);}}>+</button>{open&&<div className={styles.popover}><label>Colore personalizzato <input type="color" aria-label="Scegli colore tessuto" value={draft} onChange={e=>setDraft(e.target.value)}/></label><button type="button" onClick={()=>{set('fabric',draft);setOpen(false);}}>OK</button></div>}</div></div><small>Colori indicativi dalle immagini della scheda</small></fieldset>
  <fieldset><legend>Piedini e struttura</legend><div className={styles.swatches}>{COLORS.map(([code,name,hex])=><button type="button" key={code} title={`RAL ${code} · ${name}`} aria-label={`RAL ${code} ${name}`} aria-pressed={value.metal===code} onClick={()=>set('metal',code)} style={{background:hex}}/>)}</div><small>RAL {value.metal}</small></fieldset>
  <fieldset><legend>Piano tavolino</legend><div className={styles.swatches}><button type="button" className={styles.oak} title="Rovere naturale" aria-label="Rovere naturale" aria-pressed={value.wood==='oak'} onClick={()=>set('wood','oak')}/>{COLORS.map(([code,name,hex])=><button type="button" key={code} title={`RAL ${code} · ${name}`} aria-label={`Piano RAL ${code} ${name}`} aria-pressed={value.wood===code} onClick={()=>set('wood',code)} style={{background:hex}}/>)}</div><small>{value.wood==='oak'?'Rovere naturale':`RAL ${value.wood}`}</small></fieldset>
 </div></section>;
}
