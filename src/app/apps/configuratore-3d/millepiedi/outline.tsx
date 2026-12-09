import {CAD_OUTLINES} from './domain';
export function outlinePath(code:string){const data=CAD_OUTLINES[code];return [data.outline,...data.holes].map(poly=>'M'+poly.map(v=>v.join(' ')).join('L')+'Z').join('');}
export default function Outline({code}:{code:string}){const d=CAD_OUTLINES[code],x=Math.min(...d.outline.map(v=>v[0])),z=Math.min(...d.outline.map(v=>v[1]));return <svg viewBox={`${x-.04} ${z-.04} ${d.width+.08} ${d.depth+.08}`} aria-hidden="true"><path d={outlinePath(code)} fill="#929d83" stroke="#657354" strokeWidth=".008" fillRule="evenodd"/></svg>;}
