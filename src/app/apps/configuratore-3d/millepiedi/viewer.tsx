'use client';
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {meshGeometry,type MeshLibrary,type MeshData} from '../render-assets';
import {PRODUCT} from './catalog';
import {worldPose,mountingHeight,type Piece} from './domain';
import styles from './millepiedi.module.css';
import {geometryBounds} from './scene-bounds';
import {supportPlacements} from './support-layout';
import {movePiece} from './domain';
import {colorHex} from '../domain';
import {createSurfaceTextures} from '../material-textures';
import {createFabricTexture} from '../fabric-texture';
import type {SoftFinishes} from '../soft-finishes';
export type ViewerHandle={fit:()=>void;top:()=>void;point:(x:number,y:number)=>{x:number;z:number}|null};
type Props={pieces:Piece[];selected:string|null;finishes:SoftFinishes;onSelect:(id:string)=>void;onPreview:(p:Piece[])=>void;onCommit:(p:Piece[])=>void;onMessage:(s:string)=>void};
// Clip original upholstery against the occupied 60 cm bays; the wood and
// supporting frame remain the authored CAD geometry underneath the insert.
function upholstery(data:MeshData,width:number,slots:number[]){
 if(!slots.length)return meshGeometry(data);
 const allowed:[number,number][]=[];let last=-10;
 for(const slot of [...slots].sort((a,b)=>a-b)){const lo=-width/2+slot*.6,hi=lo+.6;allowed.push([last,lo]);last=hi;}allowed.push([last,10]);
 const positions:number[]=[];
 function cut(poly:number[][],x:number,above:boolean){const out:number[][]=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ina=above?a[0]>=x:a[0]<=x,inb=above?b[0]>=x:b[0]<=x;if(ina)out.push(a);if(ina!==inb){const t=(x-a[0])/(b[0]-a[0]);out.push([x,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}return out;}
 for(let i=0;i<data.i.length;i+=3){const triangle=data.i.slice(i,i+3).map(n=>data.p.slice(n*3,n*3+3));for(const [lo,hi] of allowed){if(hi-lo<.001)continue;const polygon=cut(cut(triangle,lo,true),hi,false);for(let n=1;n<polygon.length-1;n++)positions.push(...polygon[0],...polygon[n],...polygon[n+1]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();return g;
}
export default forwardRef<ViewerHandle,Props>(function Viewer({pieces,selected,finishes,onSelect,onPreview,onCommit,onMessage},ref){
 const host=useRef<HTMLDivElement>(null),latest=useRef({pieces,selected,finishes,onSelect,onPreview,onCommit,onMessage});latest.current={pieces,selected,finishes,onSelect,onPreview,onCommit,onMessage};
 const api=useRef<{update:()=>void;fit:(top?:boolean)=>void;point:(x:number,y:number)=>{x:number;z:number}|null}|null>(null);const [status,setStatus]=useState('Caricamento dei modelli Millepiedi…'),[failed,setFailed]=useState(false);
 useImperativeHandle(ref,()=>({fit:()=>api.current?.fit(),top:()=>api.current?.fit(true),point:(x,y)=>api.current?.point(x,y)??null}),[]);
 useEffect(()=>{
  if(!host.current)return;const el=host.current;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch{setStatus('La vista 3D richiede un browser con WebGL attivo.');setFailed(true);return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor('#eeeee8');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;el.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','Millepiedi in 3D. Trascina per ruotare la vista.');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.01,100),controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;controls.enablePan=false;controls.dampingFactor=.09;controls.rotateSpeed=.32;controls.zoomSpeed=.55;controls.panSpeed=.45;controls.minDistance=.5;controls.maxDistance=30;controls.maxPolarAngle=Math.PI/2-.02;
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(room,.05);scene.environment=environment.texture;scene.environmentIntensity=.55;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#ffffff','#a6a394',.45));const key=new THREE.DirectionalLight('#ffffff',2.4);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.002;key.shadow.bias=-.0001;key.shadow.radius=4;scene.add(key);scene.add(key.target);
  const fill=new THREE.DirectionalLight('#ffffff',.4);fill.position.set(4,3,-4);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=-.003;floor.receiveShadow=true;scene.add(floor);
  const textures=createSurfaceTextures(renderer),fabric=createFabricTexture(renderer);
  const group=new THREE.Group();scene.add(group);const cache=new Map<MeshData,THREE.BufferGeometry>(),cuts=new Map<MeshData,Map<string,THREE.BufferGeometry>>(),surfaceMaterials=new Map<string,THREE.MeshStandardMaterial>(),transient:THREE.BufferGeometry[]=[],materials:THREE.Material[]=[];let library:MeshLibrary|null=null,disposed=false,frame=0,lastCount=-1;
  function materialFor(role:string,piece?:Piece){const f={...latest.current.finishes,...(piece?.fabric?{fabric:piece.fabric}:{}),...(piece?.wood?{wood:piece.wood}:{}),...(piece?.metal?{metal:piece.metal}:{})},key=[role,f.fabric,f.wood,f.metal].join("|");let material=surfaceMaterials.get(key);const soft=role==='seat'||role==='back',metal=role==='metal',table=role==='table';if(!material){material=new THREE.MeshStandardMaterial({roughness:soft?.98:metal?.75:.86,metalness:metal?.24:0,side:THREE.DoubleSide});surfaceMaterials.set(key,material);}material.color.set(soft?f.fabric:metal?colorHex(f.metal):table?(f.wood==='oak'?'#ffffff':colorHex(f.wood)):'#c3beaf');material.map=table&&f.wood==='oak'?textures.oak:null;material.bumpMap=soft?fabric:table?(f.wood==='oak'?textures.oakBump:textures.lacquerBump):null;material.bumpScale=soft?.00015:table&&f.wood==='oak'?.0006:.000055;material.needsUpdate=true;return material;}
  function clear(){group.clear();transient.splice(0).forEach(g=>g.dispose());materials.splice(0).forEach(m=>m.dispose());}
  function fit(top=false){
   const box=geometryBounds(group);if(box.isEmpty())box.set(new THREE.Vector3(-1,0,-.5),new THREE.Vector3(1,.8,.5));
   const center=box.getCenter(new THREE.Vector3()),direction=(top?new THREE.Vector3(0,1,.001):new THREE.Vector3(1,.65,1.4)).normalize(),right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize(),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
   const topSpace=Math.max(.15,1-2*106/el.clientHeight),bottom=-1+2*62/el.clientHeight,middle=(topSpace+bottom)/2,half=(topSpace-bottom)/2;let distance=2;
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new THREE.Vector3(x,y,z).sub(center),depth=p.dot(direction),vertical=p.dot(up);distance=Math.max(distance,depth+Math.abs(p.dot(right))/(tan*camera.aspect*.85),(vertical+topSpace*tan*depth)/(half*tan),(-vertical-bottom*tan*depth)/(half*tan));}
   distance*=1.08;controls.target.copy(center.addScaledVector(up,-middle*distance*tan));camera.position.copy(controls.target).addScaledVector(direction,distance);camera.far=Math.max(100,distance*6);controls.maxDistance=Math.max(30,distance*3);camera.updateProjectionMatrix();controls.update();
  }
  function update(){if(!library)return;clear();const c=latest.current;
   const supports=supportPlacements(c.pieces);
   for(const p of c.pieces){const pose=worldPose(p,c.pieces),root=new THREE.Group();root.position.set(pose.x,mountingHeight(p,c.pieces),pose.z);root.rotation.y=-THREE.MathUtils.degToRad(pose.rotation);group.add(root);
    const slots=c.pieces.filter(a=>a.hostId===p.id&&PRODUCT[a.code].kind==='insert').map(a=>a.slot??0);
    for(const [partIndex,data] of (library[p.code]??[]).entries()){if(supports.hidden[p.id]?.includes(partIndex))continue;let geometry:THREE.BufferGeometry;if(data.role==='seat'&&slots.length){let masks=cuts.get(data);if(!masks){masks=new Map();cuts.set(data,masks);}const mask=[...slots].sort((a,b)=>a-b).join(',');let clipped=masks.get(mask);if(!clipped){clipped=upholstery(data,PRODUCT[p.code].width,slots);masks.set(mask,clipped);}geometry=clipped;}else{let cached=cache.get(data);if(!cached){cached=meshGeometry(data);cache.set(data,cached);}geometry=cached;}
     const mesh=new THREE.Mesh(geometry,materialFor(data.role,p));mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.id=p.id;root.add(mesh);
    }
    if(c.selected===p.id){const box=new THREE.Box3().setFromObject(root).expandByScalar(.012),outline=new THREE.Box3Helper(box,new THREE.Color('#506b3b'));group.add(outline);transient.push(outline.geometry);materials.push(outline.material as THREE.Material);}
   }
   for(const support of supports.shared){const root=new THREE.Group();root.position.set(support.x,0,support.z);root.rotation.y=-THREE.MathUtils.degToRad(support.rotation);group.add(root);for(const index of support.meshIndices){const data=library[support.code]?.[index];if(!data)continue;let geometry=cache.get(data);if(!geometry){geometry=meshGeometry(data);cache.set(data,geometry);}const mesh=new THREE.Mesh(geometry,materialFor(data.role,c.pieces.find(p=>p.id===support.pieceId)));mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.id=support.pieceId;root.add(mesh);}}
   const box=geometryBounds(group),center=box.isEmpty()?new THREE.Vector3():box.getCenter(new THREE.Vector3()),size=box.isEmpty()?new THREE.Vector3(3,1,3):box.getSize(new THREE.Vector3());key.target.position.copy(center);key.position.set(center.x-3,7,center.z+5);const extent=Math.max(3,size.x,size.z);Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});key.shadow.camera.updateProjectionMatrix();
   if(c.pieces.length!==lastCount){lastCount=c.pieces.length;fit();}
  }
  const resize=()=>{const {width,height}=el.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.setFocalLength(70);camera.updateProjectionMatrix();fit();};const observer=new ResizeObserver(resize);observer.observe(el);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let drag:{id:string;clickedId:string;start:THREE.Vector3;piece:Piece;pieces:Piece[];last:Piece[];x:number;y:number;moved:boolean}|null=null;let down=[0,0];
  function world(x:number,y:number){const r=renderer.domElement.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.ray.intersectPlane(plane,new THREE.Vector3());}
  const onDown=(e:PointerEvent)=>{down=[e.clientX,e.clientY];const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(group.children,true).find(h=>h.object.userData.id);if(!hit)return;const found=latest.current.pieces.find(p=>p.id===hit.object.userData.id);const piece=found?.hostId?latest.current.pieces.find(p=>p.id===found.hostId):found;const p=world(e.clientX,e.clientY);if(!piece||!p)return;controls.enabled=false;renderer.domElement.setPointerCapture(e.pointerId);drag={id:piece.id,clickedId:found!.id,start:p,piece,pieces:latest.current.pieces,last:latest.current.pieces,x:e.clientX,y:e.clientY,moved:false};e.stopImmediatePropagation();};
  const onMove=(e:PointerEvent)=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5&&!drag.moved)return;drag.moved=true;const p=world(e.clientX,e.clientY);if(!p)return;const result=movePiece(drag.pieces,drag.id,{...drag.piece,x:drag.piece.x+p.x-drag.start.x,z:drag.piece.z+p.z-drag.start.z});if(!result.error){drag.last=result.pieces;latest.current.onPreview(result.pieces);}};
  const onUp=(e:PointerEvent)=>{if(drag){const d=drag;drag=null;controls.enabled=true;if(d.moved){latest.current.onCommit(d.last);latest.current.onMessage('Posizione aggiornata.');}else latest.current.onSelect(d.clickedId);return;}if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;};
  const onCancel=()=>{if(drag){latest.current.onCommit(drag.pieces);drag=null;controls.enabled=true;}};
  api.current={update,fit,point:(x,y)=>{const p=world(x,y);return p?{x:p.x,z:p.z}:null;}};resize();
  const abort=new AbortController();fetch('/apps/configuratore-3d/millepiedi/meshes',{signal:abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then((data:MeshLibrary)=>{if(disposed)return;library=data;update();fit();setStatus('');}).catch(e=>{if(e.name!=='AbortError'){setFailed(true);setStatus('Modelli non disponibili. Ricarica la pagina per riprovare.');}});
  function animate(){frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
  return()=>{disposed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('pointerdown',onDown,true);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onCancel);clear();cache.forEach(g=>g.dispose());cuts.forEach(masks=>masks.forEach(g=>g.dispose()));surfaceMaterials.forEach(m=>m.dispose());textures.dispose();fabric.dispose();controls.dispose();environment.dispose();floor.geometry.dispose();(floor.material as THREE.Material).dispose();key.shadow.dispose();renderer.dispose();renderer.domElement.remove();api.current=null;};
 },[]);
 useEffect(()=>{api.current?.update();},[pieces,selected,finishes]);
 return <div className={styles.viewport}><div ref={host}/>{status&&<p className={styles.loading} role={failed?'alert':'status'}>{status}</p>}</div>;
});
