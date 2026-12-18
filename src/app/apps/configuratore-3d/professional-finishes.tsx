'use client';
import {useState} from 'react';
import {COLORS,colorHex,colorLabel} from './domain';
import {nearestRal} from './color-tools';
import ColorPicker from './color-picker';
import {WOOD_SWATCHES,type Swatch} from './quick-finishes';
import type {SoftFinishes} from './soft-finishes';
import styles from './professional-finishes.module.css';

export type FinishGroup={id:string;label:string;swatches:Swatch[];value:string|null;selectedValue?:string|null;selectedSwatches?:Swatch[];custom?:'ral'|'fabric'};
export const STANDARD_RAL:Swatch[]=COLORS.map(([value,name,hex])=>({name:`RAL ${value} · ${name}`,value,hex}));

// True Design, Material Finishes and Color Swatches 2025, pp. 15–16.
// Camira ERA: RGB averages of the actual digital swatches. CSE30 and CSE01
// have the same averaged RGB and share a chip.
export const ERA_SWATCHES:Swatch[]=[
 ['CSE30 Transition / CSE01 Futurist','#D4CEC4'],
 ['CSE31 Splitsecond','#D6B47D'],['CSE03 Lifetime','#E0CD6F'],['CSE32 Occasion','#E7C033'],['CSE27 Measure','#DF8B48'],
 ['CSE25 Sequence','#EEAA82'],['CSE05 Span','#ED8748'],['CSE26 Turn','#E47864'],['CSE29 Experience','#DC6447'],['CSE28 Extent','#D34A4B'],
 ['CSE19 Calendar','#DCC2C1'],['CSE24 Date','#D5A2A3'],['CSE06 Cycle','#BB4B50'],['CSE17 Phase','#A2455E'],['CSE09 Prime','#735C74'],
 ['CSE38 Allowance','#BFCBD7'],['CSE08 Chapter','#6E91BE'],['CSE12 Perennial','#345891'],['CSE42 Range','#66789F'],['CSE40 Maturity','#2C4D80'],
 ['CSE36 Notation','#A3C4A8'],['CSE37 Rest','#5DBEAF'],['CSE20 Aeon','#8ECAC6'],['CSE10 Everlasting','#0090B7'],['CSE15 Stage','#1F5C81'],
 ['CSE07 Period','#BBD554'],['CSE34 Endurance','#BFBC7B'],['CSE16 Timelapse','#81A347'],['CSE18 Event','#60AB72'],['CSE35 Signature','#236B44'],
 ['CSE33 Analogue','#CACBB0'],['CSE45 Prompt','#AEA99A'],['CSE02 Generation','#97918E'],['CSE23 Occurrence','#D0B4AE'],['CSE21 History','#625655'],
 ['CSE46 Memo','#C7C5C3'],['CSE41 Quota','#CCC4C1'],['CSE11 Forecast','#888888'],['CSE13 Present','#63656B'],
 ['CSE39 Youth','#B5BECC'],['CSE43 Late','#8FA0A8'],['CSE44 Elapse','#5D6C71'],['CSE14 Forward','#131C26'],
].map(([name,value])=>({name:'Camira ERA '+name,value,hex:value}));

export function commonValue(values:string[],fallback:string):string|null{
 return values.length===0?fallback:values.every(value=>value===values[0])?values[0]:null;
}
type FinishedPiece=Partial<SoftFinishes>;
export function inheritedFinishes(pieces:FinishedPiece[],defaults:SoftFinishes):SoftFinishes{
 return {
  fabric:commonValue(pieces.map(p=>p.fabric??defaults.fabric),defaults.fabric)??defaults.fabric,
  metal:commonValue(pieces.map(p=>p.metal??defaults.metal),defaults.metal)??defaults.metal,
  wood:commonValue(pieces.map(p=>p.wood??defaults.wood),defaults.wood)??defaults.wood,
 };
}
export function softFinishGroups(pieces:FinishedPiece[],defaults:SoftFinishes,selected:FinishedPiece|undefined,ash:boolean):FinishGroup[]{
 const group=(id:keyof SoftFinishes,label:string,swatches:Swatch[],custom?:FinishGroup['custom']):FinishGroup=>({
  id,label,swatches,custom,value:commonValue(pieces.map(p=>p[id]??defaults[id]),defaults[id]),selectedValue:selected?selected[id]??defaults[id]:undefined,
 });
 return [group('fabric','Tessuto',ERA_SWATCHES,'fabric'),group('metal','Metallo',STANDARD_RAL,'ral'),group('wood','Legno e finiture',ash?WOOD_SWATCHES:[WOOD_SWATCHES[0],...STANDARD_RAL],ash?undefined:'ral')];
}

export default function ProfessionalFinishes({groups,hasSelection,onChange}:{groups:FinishGroup[];hasSelection:boolean;onChange:(group:string,value:string,all:boolean)=>void}){
 const [active,setActive]=useState(groups[0].id),[search,setSearch]=useState(''),[single,setSingle]=useState(false),[picker,setPicker]=useState(false);
 const group=groups.find(g=>g.id===active)??groups[0];
 const all=!single||!hasSelection||group.selectedValue===undefined;
 const value=all?group.value:group.selectedValue??null;
 const swatches=all?group.swatches:group.selectedSwatches??group.swatches;
 const current=swatches.find(s=>s.value.toLowerCase()===value?.toLowerCase());
 const color=current?.hex??(value?.startsWith('#')?value:value==='oak'?'#c9aa83':value==='ash'?'#e6d5b9':value?colorHex(value):'#8a9977');
 const label=current?.name??(value?value.startsWith('#')?value:colorLabel(value):'Finiture diverse');
 const visible=swatches.filter(s=>s.name.toLowerCase().includes(search.trim().toLowerCase())||s.value.toLowerCase().includes(search.trim().toLowerCase()));
 return <section className={styles.section} aria-label="Finiture professionali">
  <header className={styles.heading}>
   <h2>Finiture</h2>
   <div className={styles.scope} role="group" aria-label="Applica finitura"><button type="button" aria-pressed={all} onClick={()=>setSingle(false)}>Composizione</button><button type="button" aria-pressed={!all} disabled={!hasSelection||group.selectedValue===undefined} onClick={()=>setSingle(true)}>Modulo selezionato</button></div>
  </header>
  <div className={styles.bar}>
   <div className={styles.tabs} role="group" aria-label="Materiali">{groups.map(g=><button type="button" key={g.id} aria-pressed={group.id===g.id} onClick={()=>{setActive(g.id);setSearch('');}}>{g.label}</button>)}</div>
   <label className={styles.search}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input placeholder="Cerca codice o colore" aria-label="Cerca finitura" value={search} onChange={e=>setSearch(e.target.value)}/></label>
  </div>
  <div className={styles.current}>
   <div className={styles.finish}><i style={{background:color}}/><div><strong>{label}</strong>{group.id==='fabric'&&current&&<small>Camira ERA · Cat. S</small>}</div></div>
   {group.custom&&<button className={styles.custom} type="button" onClick={()=>setPicker(true)}>Colore personalizzato</button>}
  </div>
  <div className={styles.palette}>{visible.map(s=><button type="button" key={s.name} aria-label={s.name} title={s.name} aria-pressed={s.value.toLowerCase()===value?.toLowerCase()} onClick={()=>onChange(group.id,s.value,all)}><span className={styles.chip} style={{background:s.hex}}/><span className={styles.swatchName}>{s.name.replace('Camira ERA ','').replace('RAL ','')}</span></button>)}</div>
  {!visible.length&&<p className={styles.empty}>Nessun campione corrisponde alla ricerca.</p>}
  {group.custom&&<ColorPicker value={color} open={picker} matchRal={group.custom==='ral'} onCancel={()=>setPicker(false)} onConfirm={hex=>{onChange(group.id,group.custom==='ral'?nearestRal(hex):hex,all);setPicker(false);}}/>}
 </section>;
}
