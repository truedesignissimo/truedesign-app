import type {Piece,Point} from './domain';
import {PRODUCT} from './catalog';

type Beam={minX:number;maxX:number;minY:number;maxY:number;minZ:number;maxZ:number;frontMin:number;frontMax:number};
// CAD beam extents and clear interval between floor-bearing legs, in metres.
// Mesh indices are verified against data/meshes.json in assets.test.ts.
export const BEAMS:Record<string,Beam>={
 '2000':{minX:-.4,maxX:.4,minY:.28,maxY:.33,minZ:-.01378,maxZ:.01622,frontMin:-.34,frontMax:.34},
 '3000':{minX:-.7,maxX:.7,minY:.28,maxY:.33,minZ:-.01378,maxZ:.01622,frontMin:-.64,frontMax:.64},
 '2L00':{minX:-.40956,maxX:.58956,minY:.28,maxY:.33,minZ:-.01411,maxZ:.01589,frontMin:-.34956,frontMax:.55956},
 '3L00':{minX:-.71044,maxX:.89044,minY:.28,maxY:.33,minZ:-.01411,maxZ:.01589,frontMin:-.65044,frontMax:.86044},
 '2C00':{minX:-.6,maxX:.6,minY:.27996,maxY:.32996,minZ:-.01411,maxZ:.01589,frontMin:-.57,frontMax:.57},
 '3C00':{minX:-.90089,maxX:.90089,minY:.27996,maxY:.32996,minZ:-.01496,maxZ:.01504,frontMin:-.87089,frontMax:.87089},
};
const PLATE_CENTER_Y:Record<string,number>={TF0R:.28034,TLOR:.29543,TL3R:.27994,TL4R:.27994};
const FRONT_PLATE_HALF_WIDTH=.033;
export type TableMount={local:Point;angle:number;height:number};

/** The accessory model's mounting plate lies on its local X=0 plane. */
export function tableMount(piece:Piece,host:Piece):TableMount|undefined{
 const beam=BEAMS[host.code],plateCenter=PLATE_CENTER_Y[piece.code];
 if(!beam||plateCenter===undefined)return undefined;
 const side=piece.side??1;
 const height=(beam.minY+beam.maxY)/2-plateCenter;
 if(piece.code==='TF0R'){
  // The plate faces the front of the steel beam, underneath the seat. Keep
  // its entire width inside the free span between the supports.
  const clearance=FRONT_PLATE_HALF_WIDTH+.004;
  const outerSeat=side*(PRODUCT[host.code].width/2-.3);
  const x=Math.max(Math.max(beam.minX,beam.frontMin)+clearance,Math.min(Math.min(beam.maxX,beam.frontMax)-clearance,outerSeat));
  return {local:[x,beam.maxZ],angle:90,height};
 }
 return {local:[side===1?beam.maxX:beam.minX,(beam.minZ+beam.maxZ)/2],angle:side===1?0:180,height};
}
