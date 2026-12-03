import fronts from './data/fronts.json';
import {product,colorHex} from './domain';
export default function Thumbnail({code,frame='6021',door='6021',side='6021'}:{code:string;frame?:string;door?:string;side?:string}){
 const p=product(code);const shapes=fronts[code as keyof typeof fronts];
 return <svg viewBox={`-.08 -.08 ${p.width+.16} 1.65`} aria-hidden="true"><g transform={`translate(0,1.46) scale(1,-1)`}>{[...shapes].sort((a,b)=>Number(a[0]==='door')-Number(b[0]==='door')).map((s,i)=>{const [role,x,y,w,h]=s;const back=role==='frame'&&Number(w)>.1&&Number(h)>.1;return <rect key={i} x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={back?'none':role==='door'?(door==='oak'?'#be9366':colorHex(door)):role==='left'||role==='right'?colorHex(side):colorHex(frame)} stroke="#485542" strokeWidth=".006"/>;})}</g></svg>;
}
