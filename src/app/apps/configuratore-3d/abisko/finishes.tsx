'use client';
import {useState} from 'react';
import {COLORS} from '../domain';
import {FABRIC_SAMPLES,type SoftFinishes} from '../soft-finishes';
import styles from '../soft-finishes.module.css';
export default function Finishes({value,onChange}:{value:SoftFinishes;onChange:(value:SoftFinishes)=>void}){
 const [open,setOpen]=useState(false),[draft,setDraft]=useState(value.fabric);
 const set=(key:keyof SoftFinishes,v:string)=>onChange({...value,[key]:v});
 return <section className={styles.section} aria-label="Finiture"><div><h2>Finiture</h2><p>Colori applicati alla composizione</p></div><div className={styles.groups}>
 <fieldset><legend>Tessuto</legend><div className={styles.swatches}>{FABRIC_SAMPLES.map(c=><button type="button" key={c.hex} title={c.name} aria-label={c.name} aria-pressed={value.fabric===c.hex} onClick={()=>set('fabric',c.hex)} style={{background:c.hex}}/>)}<div className={styles.customWrap}><button className={styles.custom} aria-label="Colore tessuto personalizzato" aria-expanded={open} onClick={()=>{setDraft(value.fabric);setOpen(!open);}}>+</button>{open&&<div className={styles.popover}><label>Colore personalizzato<input type="color" value={draft} onChange={e=>setDraft(e.target.value)}/></label><button onClick={()=>{set('fabric',draft);setOpen(false);}}>OK</button></div>}</div></div><small>Colori indicativi</small></fieldset>
 <fieldset><legend>Gambe in acciaio</legend><div className={styles.swatches}>{COLORS.map(([code,name,hex])=><button key={code} title={`RAL ${code} · ${name}`} aria-label={`RAL ${code} ${name}`} aria-pressed={value.metal===code} onClick={()=>set('metal',code)} style={{background:hex}}/>)}</div><small>RAL {value.metal}</small></fieldset>
 <fieldset><legend>Struttura in legno</legend><div className={styles.swatches}><button className={styles.oak} title="Rovere naturale" aria-label="Rovere naturale" aria-pressed={value.wood==='oak'} onClick={()=>set('wood','oak')}/><button title="Frassino" aria-label="Frassino" aria-pressed={value.wood==='ash'} onClick={()=>set('wood','ash')} style={{background:'repeating-linear-gradient(78deg,#d9c6a9,#e7d8bd 5px,#d5c2a4 8px,#ecdfc8 12px)'}}/></div><small>{value.wood==='ash'?'Frassino':'Rovere naturale'}</small></fieldset>
 </div></section>;
}
