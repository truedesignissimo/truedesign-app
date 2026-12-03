import {useId} from 'react';
import {colorHex,type Configuration} from './domain';
import {elevationParts} from './elevation';
export default function ElevationDrawing({config,index,height}:{config:Configuration;index:number;height:number}){
 const woodId=`oak-${useId().replace(/:/g,'')}`;const module=config.modules[index];
 if(!module)return null;
 const parts=elevationParts(config,index);
 return <g transform={`translate(0,${height}) scale(1,-1)`}>
  <defs><pattern id={woodId} width=".075" height=".35" patternUnits="userSpaceOnUse"><rect width=".075" height=".35" fill="#be9366"/><path d="M.012 0 Q.021 .13 .012 .35 M.03 0 Q.045 .2 .03 .35 M.061 0 Q.05 .16 .061 .35" fill="none" stroke="#936b42" strokeWidth=".002" opacity=".4"/></pattern></defs>
  {parts.map((p,i)=><rect key={i} x={p.x} y={p.y} width={p.width} height={p.height} fill={p.finish==='oak'?`url(#${woodId})`:colorHex(p.finish)} stroke="#30382d" strokeOpacity=".38" strokeWidth=".65" vectorEffect="non-scaling-stroke" data-side-index={p.sideIndex}/>)}
 </g>;
}
