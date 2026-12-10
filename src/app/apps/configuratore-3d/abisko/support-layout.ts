import supports from './supports.json';
import {transform,baseCode,type Piece} from './domain';
type Support={index:number;x:number;z:number};
const all=supports as Record<string,Support[]>;
/** Indici delle gambe da nascondere: le gambe coincidenti restano singole. */
export function sharedSupports(pieces:Piece[]):Record<string,number[]>{
 const result:Record<string,number[]>={},occupied:{x:number;z:number;owner:string}[]=[];
 for(const piece of [...pieces].sort((a,b)=>(a.code==='CXT25'?-1:0)-(b.code==='CXT25'?-1:0))){
  result[piece.id]=[];
  for(const leg of all[baseCode(piece.code)]??[]){
   const point=transform([leg.x,leg.z],piece);
   // I modelli nominalmente in comune possono differire di pochi millimetri.
   if(occupied.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<.025))result[piece.id].push(leg.index);
   else occupied.push({...point,owner:piece.id});
  }
 }
 return result;
}
