'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {colorHex,colorLabel} from './domain';
import {nearestRal} from './color-tools';
import styles from './color-picker.module.css';
function fromHex(hex:string){const [r,g,b]=hex.slice(1).match(/../g)!.map(c=>parseInt(c,16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let hue=0;if(d)hue=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;return {h:(hue*60+360)%360,s:max?d/max:0,v:max};}
function toHex(h:number,s:number,v:number){const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+rgb.map(n=>Math.round((n+m)*255).toString(16).padStart(2,'0')).join('');}
type Props={value:string;open:boolean;matchRal?:boolean;onCancel:()=>void;onConfirm:(hex:string)=>void};
export default function ColorPicker({value,open,matchRal=true,onCancel,onConfirm}:Props){
 const dialog=useRef<HTMLDialogElement>(null),id=useId(),[hsv,setHSV]=useState(()=>fromHex(value)),[text,setText]=useState(value);
 const hex=toHex(hsv.h,hsv.s,hsv.v),ral=nearestRal(hex);
 useEffect(()=>{if(open){setHSV(fromHex(value));setText(value);dialog.current?.showModal();}else if(dialog.current?.open)dialog.current.close();},[open,value]);
 function update(next:typeof hsv){setHSV(next);setText(toHex(next.h,next.s,next.v));}
 function point(e:React.PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();update({...hsv,s:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),v:Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height))});}
 const valid=/^#[\da-f]{6}$/i.test(text);
 return <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${id}-title`} onCancel={e=>{e.preventDefault();e.stopPropagation();onCancel();}} onClose={e=>{e.stopPropagation();onCancel();}} onClick={e=>{if(e.target===e.currentTarget)onCancel();}}>
  <header><h2 id={`${id}-title`}>Colore personalizzato</h2><button aria-label="Chiudi selettore colore" onClick={onCancel}>×</button></header>
  <div className={styles.spectrum} style={{backgroundColor:`hsl(${hsv.h},100%,50%)`}} role="slider" tabIndex={0} aria-label="Spettro colore" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(hsv.s*100)} aria-valuetext={`Saturazione ${Math.round(hsv.s*100)}%, luminosità ${Math.round(hsv.v*100)}%`} aria-describedby={`${id}-help`}
   onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);point(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))point(e);}}
   onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const step=e.shiftKey?.1:.01;update({...hsv,s:Math.max(0,Math.min(1,hsv.s+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0))),v:Math.max(0,Math.min(1,hsv.v+(e.key==='ArrowUp'?step:e.key==='ArrowDown'?-step:0)))});}}><span style={{left:`${hsv.s*100}%`,top:`${(1-hsv.v)*100}%`,background:hex}}/></div>
  <p id={`${id}-help`} className={styles.help}>Trascina nello spettro oppure usa le frecce.</p>
  <label className={styles.hue}>Tonalità<input type="range" min="0" max="359" value={Math.round(hsv.h)} aria-label="Tonalità colore" onChange={e=>update({...hsv,h:Number(e.target.value)})}/></label>
  <label className={styles.hex}>HEX<input value={text} aria-label="Codice colore HEX" spellCheck={false} maxLength={7} aria-invalid={!valid} onChange={e=>{setText(e.target.value);if(/^#[\da-f]{6}$/i.test(e.target.value))setHSV(fromHex(e.target.value));}}/></label>
  {matchRal&&<div className={styles.match}><i style={{background:hex}}/><span>RAL più vicino<strong>{colorLabel(ral)}</strong></span><i style={{background:colorHex(ral)}}/></div>}
  <footer><button onClick={onCancel}>Annulla</button><button className={styles.confirm} disabled={!valid} onClick={()=>{onConfirm(hex);}}>OK</button></footer>
 </dialog>;
}
