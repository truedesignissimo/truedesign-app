'use client';
import {useState} from 'react';
import {COLORS,colorHex,colorLabel,type FinishPart} from './domain';
import {nearestRal} from './color-tools';
import ColorPicker from './color-picker';
import styles from './configurator.module.css';
type Props={part:FinishPart;finish:string;onPart:(part:FinishPart)=>void;onChange:(code:string)=>void;allowOak:boolean;localDoors?:boolean;onLocalDoors?:(value:boolean)=>void;onTonal?:()=>void};
export default function FinishControls({part,finish,onPart,onChange,allowOak,localDoors=false,onLocalDoors,onTonal}:Props){
 const [picker,setPicker]=useState(false);
 return <>
  <div className={styles.tabs} role="group" aria-label="Parte da personalizzare">{(['frame','door','side'] as const).map((p,i)=><button key={p} aria-pressed={p===part} onClick={()=>onPart(p)}>{['Ripiani','Ante','Fianchi'][i]}</button>)}</div>
  {part==='door'&&onLocalDoors&&<label className={styles.localDoor}><input type="checkbox" checked={localDoors} onChange={e=>onLocalDoors(e.target.checked)}/>Solo le ante del modulo selezionato</label>}
  <div className={styles.finishTitle}><h3>{part==='frame'?'Tutti i ripiani e la struttura':part==='side'?'Tutti i fianchi':localDoors?'Ante del modulo':'Tutte le ante'}</h3><span>{colorLabel(finish)}</span></div>
  <div className={styles.swatches} role="group" aria-label="Colori RAL">{COLORS.map(([code,name,hex])=><button key={code} title={`${code} · ${name}`} aria-label={`RAL ${code} ${name}`} aria-pressed={finish===code} onClick={()=>onChange(code)}><span className={styles.swatch} style={{backgroundColor:hex}}>{finish===code&&<span style={{color:['9005','6028','5008','8014','8012','3013','3016'].includes(code)?'#fff':'#20231e'}}>✓</span>}</span><small>{code}</small></button>)}</div>
  {part==='door'&&allowOak&&<button className={styles.wood} aria-pressed={finish==='oak'} onClick={()=>onChange('oak')}><span/>Rovere naturale {finish==='oak'&&'✓'}</button>}
  <div className={styles.customColor}><button onClick={()=>setPicker(true)} aria-label="Apri selettore colore personalizzato"><i style={{background:colorHex(finish)}}/>Colore personalizzato</button></div>
  <ColorPicker value={colorHex(finish)} open={picker} onCancel={()=>setPicker(false)} onConfirm={hex=>{onChange(nearestRal(hex));setPicker(false);}}/>
  <p className={styles.colorNote}>RAL più vicino al colore scelto. Resa a schermo indicativa.</p>
  {onTonal&&<button className={styles.tonal} onClick={onTonal}>Applica palette tono su tono<span>Due tonalità vicine per tutta la composizione</span></button>}
 </>;
}
