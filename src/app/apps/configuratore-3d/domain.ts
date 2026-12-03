import ral from './data/ral-classic.json';
export const COLORS = [
  ['1002','Giallo sabbia','#d2aa6d'],['1013','Bianco perla','#e3d9c6'],['1017','Giallo zafferano','#f6a950'],
  ['2001','Arancio rossastro','#ba481b'],['3013','Rosso pomodoro','#972e25'],['3016','Rosso corallo','#b81a00'],
  ['5008','Blu grigio','#2b3a44'],['6013','Verde canna','#7d765a'],['6021','Verde pallido','#8a9977'],
  ['6028','Verde pino','#315442'],['7000','Grigio vaio','#78858b'],['7010','Grigio tenda','#585c56'],
  ['7033','Grigio cemento','#7f8274'],['7044','Grigio seta','#b7b3a8'],['8001','Marrone ocra','#955f20'],
  ['8012','Marrone rossiccio','#66332b'],['8014','Marrone seppia','#4a3526'],['9005','Nero intenso','#202020'],['9010','Bianco puro','#f6f5f0'],
] as const;
export const isRal=(code:string)=>Object.hasOwn(ral,code)||COLORS.some(c=>c[0]===code);
export const colorHex = (code:string) => COLORS.find(c=>c[0]===code)?.[2] ?? (ral as Record<string,{hex:string}>)[code]?.hex ?? '#8a9977';
export const colorLabel = (code:string) => code==='oak'?'Rovere naturale':`RAL ${code} · ${COLORS.find(c=>c[0]===code)?.[1] ?? (ral as Record<string,{name:string}>)[code]?.name ?? ''}`;
export type Product = {code:string;width:number;height:number;name:string;price:number;oak?:number;doors:number};
export const CATALOG:Product[] = [
  {code:'6001',width:.84,height:.6,name:'Madia bassa · 1 anta',price:1185,oak:1244,doors:1},
  {code:'6002',width:1.24,height:.6,name:'Madia bassa · 2 ante',price:1565,oak:1643,doors:2},
  {code:'6003',width:1.24,height:.6,name:'Madia bassa · vano a giorno',price:1458,oak:1531,doors:1},
  {code:'10301',width:.84,height:1.03,name:'Madia · 2 ante',price:2095,oak:2200,doors:2},
  {code:'10302',width:.84,height:1.03,name:'Madia · anta e vano a giorno',price:1545,oak:1622,doors:1},
  {code:'10303',width:.84,height:1.03,name:'Madia · a giorno',price:995,doors:0},
  {code:'10304',width:1.24,height:1.03,name:'Madia larga · 4 ante',price:2945,oak:3092,doors:4},
  {code:'10305',width:1.24,height:1.03,name:'Madia larga · 2 ante',price:2075,oak:2179,doors:2},
  {code:'10306',width:1.24,height:1.03,name:'Madia larga · a giorno',price:1675,doors:0},
  {code:'10307',width:1.24,height:1.03,name:'Locker · 6 ante',price:2740,oak:2877,doors:6},
  {code:'14601',width:.84,height:1.46,name:'Locker alto · 6 ante',price:2820,oak:2961,doors:6},
  {code:'14602',width:1.24,height:1.46,name:'Madia alta · 4 ante',price:3495,oak:3670,doors:4},
];
export type Module = {id:string;code:string;frame:string;door:string};
export type Configuration = {version:1;modules:Module[];sides:string[];finishes?:{frame:string;side:string;door:string}};
export type CatalogFinish = {frame:string;door:string;side:string};
export const CATALOG_FINISH:CatalogFinish={frame:'6021',door:'6021',side:'6021'};
export const catalogFinish=(_code:string):CatalogFinish=>CATALOG_FINISH;
export const product = (code:string) => CATALOG.find(p=>p.code===code)!;
export const euro = (n:number) => new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
export const cm = (n:number) => new Intl.NumberFormat('it-IT',{maximumFractionDigits:1}).format(n*100);
export function createModule(code:string):Module { return {id:crypto.randomUUID(),code,frame:'6028',door:'6028'}; }
export function initialConfiguration():Configuration {return {version:1,modules:[createModule('10302'),createModule('6002')],sides:['6021','6021','6021']};}
export function layout(config:Configuration) {
  let x=0;
  return config.modules.map(m=>{const p=product(m.code);const at=x;x+=p.width-.019;return {module:m,product:p,x:at};});
}
export function totals(c:Configuration) {
  const rows=layout(c);const subtotal=c.modules.reduce((sum,m)=>sum+(m.door==='oak'?product(m.code).oak??product(m.code).price:product(m.code).price),0);
  const deduction=Math.max(0,c.modules.length-1)*75;
  return {subtotal,deduction,price:subtotal-deduction,width:rows.length?rows.at(-1)!.x+rows.at(-1)!.product.width:0,height:Math.max(0,...rows.map(r=>r.product.height))};
}
export function append(c:Configuration,code:string):Configuration {return {...c,modules:[...c.modules,createModule(code)],sides:[...c.sides,c.sides.at(-1)??'6021']};}
export function insertFromCatalog(c:Configuration,code:string,index=c.modules.length):Configuration {
 if(!CATALOG.some(p=>p.code===code)||c.modules.length>=20)return c;
 const at=Math.max(0,Math.min(c.modules.length,index));const finish=catalogFinish(code);
 const defaults=c.finishes;
 const modules=[...c.modules];modules.splice(at,0,{...createModule(code),frame:defaults?.frame??c.modules[0]?.frame??finish.frame,door:defaults?.door==='oak'&&!product(code).oak?finish.door:defaults?.door??finish.door});
 const sides=[...c.sides];sides.splice(at+1,0,defaults?.side??c.sides[0]??finish.side);
 return {...c,modules,sides};
}
export function remove(c:Configuration,id:string):Configuration {const at=c.modules.findIndex(m=>m.id===id);if(at<0)return c;return {...c,modules:c.modules.filter(m=>m.id!==id),sides:c.sides.filter((_,i)=>i!==at+1)};}
/** Slot is a gap in the current order, from 0 (before first) to n (after last). */
export function reorderModule(c:Configuration,id:string,slot:number):Configuration {
 const from=c.modules.findIndex(m=>m.id===id);if(from<0||!Number.isFinite(slot))return c;
 const gap=Math.max(0,Math.min(c.modules.length,Math.trunc(slot)));
 const to=gap>from?gap-1:gap;if(to===from)return c;
 const modules=[...c.modules];const [moving]=modules.splice(from,1);modules.splice(to,0,moving);
 return {...c,modules};
}
export function sideVisible(c:Configuration,index:number,role:string){
 const p=product(c.modules[index].code);
 if(role==='left'&&index>0)return product(c.modules[index-1].code).height<p.height;
 if(role==='right'&&index<c.modules.length-1)return product(c.modules[index+1].code).height<=p.height;
 return true;
}
export type FinishPart='frame'|'door'|'side';
export function applyFinishToAll(c:Configuration,part:FinishPart,finish:string):Configuration {
 const isColor=isRal(finish);
 if(!isColor&&!(part==='door'&&finish==='oak'))return c;
 const finishes={frame:c.finishes?.frame??c.modules[0]?.frame??'6021',door:c.finishes?.door??c.modules[0]?.door??'6021',side:c.finishes?.side??c.sides[0]??'6021',[part]:finish};
 if(part==='side')return c.sides.every(s=>s===finish)&&c.finishes?.side===finish?c:{...c,finishes,sides:c.sides.map(()=>finish)};
 const modules=c.modules.map(m=>{
  if(part==='door'&&(!product(m.code).doors||(finish==='oak'&&!product(m.code).oak)))return m;
  return m[part]===finish?m:{...m,[part]:finish};
 });
 return modules.every((m,i)=>m===c.modules[i])&&c.finishes?.[part]===finish?c:{...c,finishes,modules};
}
export function validConfiguration(value:unknown):value is Configuration {
  if(!value||typeof value!=='object')return false;
  const c=value as Configuration;const allowed=(s:unknown)=>typeof s==='string'&&isRal(s);
  return c.version===1&&(!c.finishes||(allowed(c.finishes.frame)&&allowed(c.finishes.side)&&(allowed(c.finishes.door)||c.finishes.door==='oak')))&&Array.isArray(c.modules)&&c.modules.length<=20&&Array.isArray(c.sides)&&c.sides.length===c.modules.length+1&&c.sides.every(allowed)&&c.modules.every(m=>m&&typeof m.id==='string'&&CATALOG.some(p=>p.code===m.code)&&allowed(m.frame)&&(allowed(m.door)||(m.door==='oak'&&!!product(m.code).oak)))&&new Set(c.modules.map(m=>m.id)).size===c.modules.length;
}
