import {describe,it,expect} from 'vitest';
import {initialPieces,bounds,changeSlot,readSaved,addPiece,movePiece,removePiece,duplicatePiece,worldPose,ports,footprint,intersects,rotatePiece,type Piece} from './domain';
const seat=(id:string,code='2L00',x=0,z=0,rotation=0):Piece=>({id,code,x,z,rotation});
describe('Millepiedi: composizione strutturale',()=>{
 it('orienta automaticamente due terminali accostati nello stesso verso',()=>{
  const a=seat('a'),b=seat('b','2L00',2,0,0);
  const r=movePiece([a,b],'b',{x:1.24,z:.02,rotation:0});
  expect(r.error).toBeUndefined();expect(r.snapped).toBe(true);
  expect(r.pieces[1].rotation).toBe(180);
  expect(ports(r.pieces[0])[0].x).toBeCloseTo(ports(r.pieces[1])[0].x,5);
 });
 it('permette di staccare un elemento con un passo da tastiera',()=>{
  const p=[seat('a'),seat('b','2L00',1.2,0,180)];
  const r=movePiece(p,'b',{x:1.3,z:0,rotation:180},{snap:false});
  expect(r.error).toBeUndefined();expect(r.pieces[1].x).toBe(1.3);expect(r.snapped).toBe(false);
 });
 it('aggancia due terminali contrapposti, senza sovrapporli',()=>{
  const a=seat('a');const b=seat('b','2L00',1.25,0,180);
  const result=movePiece([a,b],'b',{x:1.22,z:.02,rotation:180});
  expect(result.error).toBeUndefined();expect(result.snapped).toBe(true);
  const pa=ports(result.pieces[0])[0],pb=ports(result.pieces[1])[0];
  expect(pa.x).toBeCloseTo(pb.x,5);expect(pa.z).toBeCloseTo(pb.z,5);
 });
 it('impedisce una sovrapposizione e conserva la posizione precedente',()=>{
  const pieces=[seat('a'),seat('b','2C00',2)];
  const r=movePiece(pieces,'b',{x:0,z:0,rotation:0});
  expect(r.error).toBeTruthy();expect(r.pieces).toEqual(pieces);
 });
 it('lo schienale segue posizione e rotazione della seduta',()=>{
  const a=seat('a','2000',2,1,90);
  const r=addPiece([a],'220W',{x:2,z:1},'back','a');
  expect(r.error).toBeUndefined();const back=r.pieces[1];
  expect(back.hostId).toBe('a');expect(worldPose(back,r.pieces)).toMatchObject({x:2,z:1,rotation:90});
  const moved=movePiece(r.pieces,'a',{x:3,z:2,rotation:180});
  expect(worldPose(moved.pieces[1],moved.pieces)).toMatchObject({x:3,z:2,rotation:180});
 });
 it('rifiuta lo schienale di lunghezza incompatibile e un secondo schienale',()=>{
  expect(addPiece([seat('a','2000')],'330W',{x:0,z:0},'b','a').error).toBeTruthy();
  const r=addPiece([seat('a','2000')],'220W',{x:0,z:0},'b','a');
  expect(addPiece(r.pieces,'220W',{x:0,z:0},'c','a').error).toBeTruthy();
 });
 it('rimuovendo la seduta rimuove anche i suoi accessori',()=>{
  const p=addPiece([seat('a','2000')],'220W',{x:0,z:0},'b','a').pieces;
  expect(removePiece(p,'a')).toEqual([]);
 });
 it('duplica seduta e accessori con riferimenti indipendenti',()=>{
  const p=addPiece([seat('a','2000')],'220W',{x:0,z:0},'b','a').pieces;
  const r=duplicatePiece(p,'a','copy');
  expect(r.error).toBeUndefined();expect(r.pieces).toHaveLength(4);
  expect(r.pieces.find(x=>x.id==='copy')).toBeTruthy();
  expect(r.pieces.find(x=>x.hostId==='copy')).toBeTruthy();
 });
 it('le rotazioni di 90 gradi scambiano larghezza e profondità',()=>{
  const p=footprint(seat('a','3000',0,0,90),[]);
  const span=(axis:0|1)=>Math.max(...p.map(v=>v[axis]))-Math.min(...p.map(v=>v[axis]));
  expect(span(1)).toBeGreaterThan(span(0)*2);
 });
 it('un contatto sui bordi non è una collisione',()=>{
  expect(intersects([[0,0],[1,0],[1,1],[0,1]],[[1,0],[2,0],[2,1],[1,1]])).toBe(false);
 });
 it('blocca codici non disponibili e non accetta componenti elettrici',()=>{
  expect(addPiece([],'PS01',{x:0,z:0},'e').error).toBeTruthy();
 });
 it('non sposta gli accessori come pezzi indipendenti',()=>{
  const p=addPiece([seat('a','2000')],'220W',{x:0,z:0},'b','a').pieces;
  expect(movePiece(p,'b',{x:10,z:10,rotation:0}).error).toBeTruthy();
 });
 it('può ruotare una seduta senza perdere il collegamento allo schienale',()=>{
  const p=addPiece([seat('a','2000')],'220W',{x:0,z:0},'b','a').pieces;
  const r=rotatePiece(p,'a');expect(worldPose(r.pieces[1],r.pieces).rotation).toBe(90);
 });
});

describe('Vincoli della composizione CAD',()=>{
 it('usa il lato rimasto libero dopo avere girato il primo tavolino',()=>{
  const base=seat('s','2000');
  const first=addPiece([base],'TL3R',base,'one','s').pieces;
  const flipped=rotatePiece(first,'one').pieces;
  const result=addPiece(flipped,'TL4R',base,'two','s');
  expect(result.error).toBeUndefined();
  expect(result.pieces.map(p=>p.side)).toEqual([undefined,-1,1]);
 });
 it('controlla gli ingombri dei tavolini durante aggiunta e movimento della seduta',()=>{
  const base=seat('s','2000'),other=seat('o','2000',1.45);
  expect(addPiece([base,other],'TL4R',base,'t','s').pieces.find(p=>p.id==='t')?.side).toBe(-1);
  const mounted=addPiece([base],'TL4R',base,'t','s').pieces;
  const far=seat('f','2000',3);
  expect(movePiece([...mounted,far],'s',{x:1.55,z:0,rotation:0}).error).toBeTruthy();
 });
 it('consente il coffee table piccolo nel foro e blocca uno spostamento sul bordo',()=>{
  const ring=seat('r','5P0R');
  const result=addPiece([ring],'TR0H',ring,'coffee');
  expect(result.error).toBeUndefined();
  expect(movePiece(result.pieces,'coffee',{x:.05,z:0,rotation:0}).error).toBeTruthy();
 });
 it('controlla il limite di 60 anche duplicando seduta e accessori',()=>{
  const base=seat('s','2000'),mounted=addPiece([base],'220W',base,'back','s').pieces;
  const distant=Array.from({length:57},(_,i)=>seat('other'+i,'2000',10+i*2));
  expect(duplicatePiece([...mounted,...distant],'s','copy').error).toBeTruthy();
 });
 it('scarta host, lato e posto salvati incoerenti',()=>{
  const base=seat('s','2000'),wrong={...seat('bad','330W'),hostId:'s',side:1};
  expect(readSaved([base,wrong])).toBeNull();
  expect(readSaved([base,{...wrong,code:'TR01',slot:2}])).toBeNull();
  expect(readSaved([base,{...wrong,code:'TL4R',side:7}])).toBeNull();
  expect(readSaved([base,{...wrong,code:'TL4R'},{...wrong,code:'TL3R',id:'more'}])).toBeNull();
 });
});

describe('Agganci e posti disponibili',()=>{
 it('sceglie il bersaglio più vicino senza sommare due correzioni',()=>{
  const left=seat('left','2L00',-1.30),right=seat('right','2L00',1.2,0,180),mid=seat('mid','2C00',0);
  const r=movePiece([left,right,mid],'mid',{x:.015,z:0,rotation:0});
  expect(r.snapped).toBe(true);
  expect(r.pieces[2].x).toBeCloseTo(0,5);
 });
 it('sposta un inserto solo su un posto libero della propria seduta',()=>{
  const host=seat('s','3000');
  const first=addPiece([host],'TR01',host,'one','s').pieces;
  const second=addPiece(first,'TR02',host,'two','s').pieces;
  expect(changeSlot(second,'one',1).error).toBeTruthy();
  expect(changeSlot(second,'one',3).error).toBeTruthy();
  expect(changeSlot(second,'one',.5).error).toBeTruthy();
  const moved=changeSlot(second,'one',2);
  expect(moved.error).toBeUndefined();
  expect(worldPose(moved.pieces[1],moved.pieces).x).toBeCloseTo(.6);
 });
});

describe('Geometria dei fissaggi',()=>{
 it('aggancia la seduta alla posizione decentrata del raccordo angolare',()=>{
  const corner=seat('c','A000'),terminal=seat('t','2L00',-1,0);
  const r=movePiece([corner,terminal],'t',{x:-.98,z:.06,rotation:0});
  expect(r.snapped).toBe(true);
  const mount=ports(r.pieces[1])[0];
  expect(mount.x).toBeCloseTo(-.339);
  expect(mount.z).toBeCloseTo(.065);
 });
 it('impedisce il cambio lato se porterebbe un tavolino sopra un altro',()=>{
  const a=seat('a','2000'),b=seat('b','2000',1.65);
  const first=addPiece([a,b],'TL4R',a,'tabA','a').pieces;
  const second=addPiece(first,'TL4R',b,'tabB','b').pieces;
  expect(rotatePiece(second,'tabB').error).toBeTruthy();
 });
 it('monta due tavolini frontali su lati distinti della trave',()=>{
  const base=seat('s','3000');
  const first=addPiece([base],'TF0R',base,'one','s').pieces;
  const second=addPiece(first,'TF0R',base,'two','s');
  expect(second.error).toBeUndefined();
  expect(second.pieces.map(p=>p.side)).toEqual([undefined,1,-1]);
  expect(addPiece(second.pieces,'TF0R',base,'three','s').error).toBeTruthy();
 });
 it('usa la quota CAD installata per le misure e conserva un salvataggio valido',()=>{
  const a=seat('a','2000'),p=addPiece([a],'TL4R',a,'t','a').pieces;
  expect(bounds(p).height).toBeCloseTo(.52912,4);
  expect(readSaved(JSON.parse(JSON.stringify(p)))).toEqual(p);
 });
});

it('ricarica la composizione iniziale e scarta una compenetrazione salvata',()=>{
 expect(readSaved(initialPieces())).toEqual(initialPieces());
 expect(readSaved([seat('a'),seat('b')])).toBeNull();
});
