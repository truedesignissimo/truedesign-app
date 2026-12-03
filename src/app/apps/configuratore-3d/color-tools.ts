import ral from './data/ral-classic.json';
import {COLORS,colorHex,applyFinishToAll,type Configuration} from './domain';

/** sRGB D65 -> CIELAB. Delta E 1976 is used for the digital RAL approximation. */
export function lab(hex:string){
 const rgb=hex.replace('#','').match(/../g)!.map(c=>{const v=parseInt(c,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
 const [r,g,b]=rgb;const f=(v:number)=>v>.008856?Math.cbrt(v):7.787*v+16/116;
 const x=f((r*.4124564+g*.3575761+b*.1804375)/.95047),y=f(r*.2126729+g*.7151522+b*.072175),z=f((r*.0193339+g*.119192+b*.9503041)/1.08883);
 return [116*y-16,500*(x-y),200*(y-z)];
}
const delta=(a:number[],b:number[])=>Math.hypot(...a.map((v,i)=>v-b[i]));
export function nearestRal(hex:string){
 if(!/^#[\da-f]{6}$/i.test(hex))throw Error('Invalid RGB color');
 const target=lab(hex);return Object.keys(ral).reduce((best,code)=>delta(lab(colorHex(code)),target)<delta(lab(colorHex(best)),target)?code:best,Object.keys(ral)[0]);
}
export function tonalPair(base:string){
 const first=base==='oak'?'6021':base,a=lab(colorHex(first));
 const options=COLORS.map(c=>c[0]).filter(c=>c!==first);
 // Prefer nearby hue/chroma with a visible, restrained lightness difference.
 const score=(code:string)=>{const b=lab(colorHex(code)),dl=Math.abs(a[0]-b[0]);return Math.hypot(a[1]-b[1],a[2]-b[2])+Math.abs(dl-16)*.8+(dl<6?30:0);};
 return [first,options.reduce((best,c)=>score(c)<score(best)?c:best,options[0])] as const;
}
export function applyTonalPalette(c:Configuration,base:string){
 const [a,b]=tonalPair(base);return applyFinishToAll(applyFinishToAll(applyFinishToAll(c,'frame',a),'side',b),'door',a);
}
