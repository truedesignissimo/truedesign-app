import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Box3, Vector3} from 'three';
import {TDSLoader} from 'three/examples/jsm/loaders/TDSLoader.js';

import {MeshoptSimplifier} from 'three/examples/jsm/libs/meshopt_simplifier.module.js';

await MeshoptSimplifier.ready;
const sourceDir = process.argv[2];
if (!sourceDir) throw new Error('Usage: node prepare-cad.mjs <directory containing original 3DS files> [--inspect]');
const directory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const benchFile = 'TRUE_Millepiedi benches_3D.3ds';
const coffeeFile = 'TRUE_Millepiedi coffee table_3D.3ds';
function readObjects(filename) {
  const bytes = fs.readFileSync(path.join(sourceDir, filename));
  const scene = new TDSLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  scene.updateMatrixWorld(true);
  return scene.children.map((mesh, id) => {
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    return {id, name:mesh.name, geometry, box, center:box.getCenter(new Vector3())};
  });
}
const benches = readObjects(benchFile);
const coffee = readObjects(coffeeFile);
if (process.argv.includes('--inspect')) {
  for (const [label, collection] of [['B', benches], ['C', coffee]]) {
    for (const {id,name,box} of collection) console.log(label,id,name,...[...box.min,...box.max].map(n=>n.toFixed(1)));
  }
  process.exit();
}
const round = value => Math.round(value * 100000) / 100000;
const definitions = [];
function region(code, kind, xmin, xmax, ymin, ymax) {
  const objects = benches.filter(({center}) => center.x >= xmin && center.x <= xmax && center.y >= ymin && center.y <= ymax);
  definitions.push({code, kind, objects});
}
for (const [code, min, max] of [
  ['2000',-125,0],['3000',65,260],['2L00',325,460],['3L00',520,715],['2C00',800,940],['3C00',1000,1200],
]) region(code,'seat',min,max,300,380);
region('SR00','seat',1240,1380,280,405);
region('SL00','seat',1450,1595,280,405);
region('A000','seat',1610,1720,295,410);
region('5P0S','seat',-130,0,470,610);
region('5P0R','seat',60,300,460,680);
region('220W','back',1035,1170,130,175);
region('330W','back',790,980,130,175);
region('TR01','insert',-125,-55,-45,25);
region('TR02','insert',5,80,-45,25);
function byId(code,kind,collection,ids,topId) {
  definitions.push({code,kind,objects:ids.map(id=>collection[id]),topId});
}
byId('TL3R','side',benches,[18,20,26,27],27);
byId('TL4R','side',benches,[17,19,24,23],23);
byId('TLOR','side',benches,[16,21,25,22],22);
byId('TF0R','side',benches,[42,41,43,40],40);
byId('BB00','arm',benches,[369]);
byId('TR0L','coffee',coffee,[5,6,7,8,13],5);
byId('TR0H','coffee',coffee,[9,10,11,12,14],14);
byId('TR00','coffee',coffee,[0,1,2,3,4],1);
function roleOf(definition,object,base) {
  const {kind,topId} = definition;
  const {box,id} = object;
  if (kind === 'insert') return 'table';
  if (kind === 'arm') return 'seat';
  if (kind === 'coffee' || kind === 'side') return id === topId ? 'table' : 'metal';
  if (kind === 'back') {
    if (box.max.x-box.min.x < 2) return 'metal';
    return box.max.z > 52 ? 'back' : 'support';
  }
  if (box.max.z-base > 40) return 'seat';
  if (box.min.z-base >= 32.8) return 'support';
  return 'metal';
}
function extract(object, origin, scale, role, direction) {
  const {geometry} = object;
  const position = geometry.getAttribute('position');
  const p = [], i = [], ids = [], seen = new Map(), uniqueFaces = new Set();
  for (let index=0; index<position.count; index++) {
    const point = [direction*(position.getX(index)-origin.x),position.getZ(index)-origin.z,direction*(origin.y-position.getY(index))].map(n=>round(n/scale));
    if (!point.every(Number.isFinite)) throw new Error('Invalid CAD vertex');
    const key = point.join(',');
    if (!seen.has(key)) {
      seen.set(key,p.length/3);
      p.push(...point);
    }
    ids.push(seen.get(key));
  }
  const indices = geometry.getIndex();
  for (let j=0; j<(indices?.count ?? ids.length); j+=3) {
    const face = [0,1,2].map(k=>ids[indices ? indices.getX(j+k) : j+k]);
    const [a,b,c] = face.map(index=>new Vector3().fromArray(p,index*3));
    if (b.sub(a).cross(c.sub(a)).lengthSq() <= 1e-22) continue;
    const key = [...face].sort((a,b)=>a-b).join(',');
    if (!uniqueFaces.has(key)) {i.push(...face);uniqueFaces.add(key);}
  }
  if (i.length < 3000) return {role,p,i};
  // Bound the quadric simplification error in metres. Only original vertices
  // are retained, and open boundaries shared by adjoining shells are locked.
  const [optimized] = MeshoptSimplifier.simplify(
    new Uint32Array(i), new Float32Array(p), 3, 3*Math.floor(i.length/12),
    0.00025, ['ErrorAbsolute','LockBorder'],
  );
  const compact = [], remap = new Map(), triangles=[];
  for (let j=0;j<optimized.length;j+=3) {
    const face=optimized.subarray(j,j+3);
    const [a,b,c]=Array.from(face,n=>new Vector3().fromArray(p,n*3));
    if (b.sub(a).cross(c.sub(a)).lengthSq() <= 1e-22) continue;
    for (const index of face) {
      if (!remap.has(index)) {
        remap.set(index,compact.length/3);
        compact.push(p[index*3],p[index*3+1],p[index*3+2]);
      }
      triangles.push(remap.get(index));
    }
  }
  return {role,p:compact,i:triangles};
}
// Rasterize the orthographic projection and trace its exposed edges. Unlike
// a convex hull this preserves the S bends, corners and circular bench opening.
// A two-millimetre grid bounds the quantization of the 2D plan only.
function project(parts) {
  const box=new Box3(), v=new Vector3();
  for (const {p} of parts) for(let j=0;j<p.length;j+=3) box.expandByPoint(v.fromArray(p,j));
  const width=Math.ceil((box.max.x-box.min.x)/.002), depth=Math.ceil((box.max.z-box.min.z)/.002);
  const sx=(box.max.x-box.min.x)/width, sz=(box.max.z-box.min.z)/depth;
  const stride=width+2, pixels=new Uint8Array(stride*(depth+2));
  for (const {p,i} of parts) {
    for(let j=0;j<i.length;j+=3) {
      const t=[i[j],i[j+1],i[j+2]].map(n=>[(p[n*3]-box.min.x)/sx,(p[n*3+2]-box.min.z)/sz]);
      const rowMin=Math.max(0,Math.ceil(Math.min(...t.map(q=>q[1]))-.5));
      const rowMax=Math.min(depth-1,Math.floor(Math.max(...t.map(q=>q[1]))-.5));
      for(let row=rowMin;row<=rowMax;row++) {
        const y=row+.5, xs=[];
        for(let k=0;k<3;k++) {
          const [a,b]=[t[k],t[(k+1)%3]];
          if ((a[1]>y)!==(b[1]>y)) xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
        }
        if(xs.length!==2) continue;
        const left=Math.max(0,Math.ceil(Math.min(...xs)-.5)), right=Math.min(width-1,Math.floor(Math.max(...xs)-.5));
        if(right>=left) pixels.fill(1,(row+1)*stride+1+left,(row+1)*stride+2+right);
      }
    }
  }
  const edges=new Map();
  function add(a,b) {if(!edges.has(a))edges.set(a,[]); edges.get(a).push(b);}
  for(let row=1;row<=depth;row++) for(let col=1;col<=width;col++) {
    const n=row*stride+col;
    if(!pixels[n]) continue;
    if(!pixels[n-stride]) add(n,n+1);
    if(!pixels[n+1]) add(n+1,n+1+stride);
    if(!pixels[n+stride]) add(n+1+stride,n+stride);
    if(!pixels[n-1]) add(n+stride,n);
  }
  const loops=[];
  while(edges.size) {
    const start=edges.keys().next().value;
    let n=start;
    const points=[];
    do {
      points.push([round(box.min.x+(n%stride-1)*sx),round(box.min.z+(Math.floor(n/stride)-1)*sz)]);
      const next=edges.get(n);
      const from=n;
      n=next.pop();
      if(!next.length)edges.delete(from);
    } while(n!==start);
    if(points.length<4) continue;
    function simplify(start,end) {
      const a=points[start], b=points[end], dx=b[0]-a[0],dy=b[1]-a[1], length=dx*dx+dy*dy;
      let far=-1, max=.0025**2;
      for(let k=start+1;k<end;k++) {
        const p=points[k], u=length?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length)):0;
        const dist=(p[0]-a[0]-u*dx)**2+(p[1]-a[1]-u*dy)**2;
        if(dist>max){max=dist;far=k;}
      }
      return far<0 ? [a] : [...simplify(start,far),...simplify(far,end)];
    }
    points.push(points[0]);
    const short=simplify(0,points.length-1);
    if(short.length>=3) loops.push(short);
  }
  const area=poly=>poly.reduce((v,p,k)=>{const q=poly[(k+1)%poly.length];return v+p[0]*q[1]-q[0]*p[1];},0)/2;
  loops.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
  if(!loops.length) throw new Error('Empty CAD projection');
  return {outline:loops[0],holes:loops.slice(1).filter(loop=>area(loop)<-.0001)};
}
// Nominal dimensions in metres from the manufacturer's technical sheet.
const nominal = {
  '2000':[1.2,.58,.43], '3000':[1.8,.58,.43], '2L00':[1.2,.58,.43], '3L00':[1.8,.58,.43],
  '2C00':[1.2,.58,.43], '3C00':[1.8,.58,.43], 'SR00':[.97,.97,.43],'SL00':[.97,.97,.43],
  'A000':[.69,.69,.43],'5P0S':[1.2,1.2,.40],'5P0R':[1.56,1.56,.40],
  '220W':[1.2,null,.80],'330W':[1.8,null,.80],'TR01':[.6,.6,.045],'TR02':[.6,.6,null],
  'TL3R':[.30,.30,null],'TL4R':[.40,.40,null],'TLOR':[.3,.4,null],
  'BB00':[.16,.60,.13],
  'TF0R':[.30,.40,null],
  'TR00':[.50,.50,.29],'TR0L':[.60,.60,.37],'TR0H':[.40,.40,.45],
};
const meshes = {}, footprints = {}, coverage = {};
for (const def of definitions) {
  const {code,kind,objects}=def;
  if (!objects.length) throw new Error('Empty region '+code);
  const bounds = objects.reduce((box,o)=>box.union(o.box),new Box3());
  const scale = kind==='coffee' ? 1000 : 100;
  const origin = bounds.getCenter(new Vector3());
  origin.z = bounds.min.z;
  if (kind==='back') {origin.y=132.5;origin.z=-26.49;}
  if (kind==='insert') origin.z=-33;
  if (kind==='arm') origin.z=-41.7;
  // Align the mounting face with x=0, then yaw 180° so the tabletop extends towards +X.
  if (kind==='side') {
    const bracket=objects[0].box;
    origin.x=bracket.max.x; origin.y=(bracket.min.y+bracket.max.y)/2; origin.z=-50;
  }
  if (code==='TF0R') origin.z=-13.5;
  const parts=objects.map(o=>extract(o,origin,scale,roleOf(def,o,bounds.min.z),kind==='side'?-1:1)).filter(m=>m.i.length);
  if (!parts.length) throw new Error('No triangles for '+code);
  meshes[code]=parts;
  const size=bounds.getSize(new Vector3()).divideScalar(scale);
  footprints[code]={...project(parts),width:round(size.x),depth:round(size.y),height:round(size.z),yMax:round((bounds.max.z-origin.z)/scale)};
  coverage[code]={nominalWidthDepthHeightM:nominal[code],source:kind==='coffee'?coffeeFile:benchFile,sourceUnits:kind==='coffee'?'mm':'cm',origin:[...origin].map(round),yawDegrees:kind==='side'?180:0,
    bounds:[[...bounds.min].map(round),[...bounds.max].map(round)],objects:objects.map(o=>({id:o.id,name:o.name,role:roleOf(def,o,bounds.min.z)}))};
  console.log(code,parts.length,parts.reduce((sum,m)=>sum+m.i.length/3,0),footprints[code].width,footprints[code].depth,footprints[code].height);
}
fs.mkdirSync(directory,{recursive:true});
for (const [name,data] of Object.entries({meshes,footprints,coverage})) fs.writeFileSync(path.join(directory,name+'.json'),JSON.stringify(data)+'\n');
