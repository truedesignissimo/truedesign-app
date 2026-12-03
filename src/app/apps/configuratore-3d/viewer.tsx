'use client';
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {layout,totals,type Configuration} from './domain';
import {meshGeometry,finishMaterial,type MeshData,type MeshLibrary} from './render-assets';
import styles from './configurator.module.css';

export type Selection={kind:'module';id:string}|{kind:'side';index:number}|null;
export type ViewerHandle={snapshot:()=>string;view:(name:'iso'|'front'|'top')=>void;insertionIndex:(x:number,y:number)=>number};
type Props={config:Configuration;selection:Selection;onSelect:(s:Selection)=>void};
export default forwardRef<ViewerHandle,Props>(function Viewer({config,selection,onSelect},ref){
 const host=useRef<HTMLDivElement>(null);
 const latest=useRef({config,selection,onSelect});latest.current={config,selection,onSelect};
 const api=useRef<(ViewerHandle&{update:()=>void})|null>(null);
 const [status,setStatus]=useState('Caricamento dei modelli Linea…');
 const [failed,setFailed]=useState(false);
 useImperativeHandle(ref,()=>({snapshot:()=>api.current?.snapshot()??'',view:name=>api.current?.view(name),insertionIndex:(x,y)=>api.current?.insertionIndex(x,y)??latest.current.config.modules.length}),[]);
 useEffect(()=>{
  if(!host.current)return;
  let disposed=false,frame=0;let renderer:THREE.WebGLRenderer;let activeView:'iso'|'front'|'top'='iso';
  try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});}
  catch{setFailed(true);setStatus('La vista 3D richiede WebGL. Prova un browser con accelerazione grafica attiva.');return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor('#efeee8');renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const el=host.current;el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Vista 3D interattiva di Linea. Trascina per ruotare, usa la rotella per ingrandire.');
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.01,150);
  const room=new RoomEnvironment();const pmrem=new THREE.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.1;controls.maxPolarAngle=Math.PI/2-.025;controls.minDistance=.5;controls.maxDistance=30;
  scene.add(new THREE.HemisphereLight('#ffffff','#b5b2a7',.65));
  const key=new THREE.DirectionalLight('#fff8eb',2);key.position.set(-3,8,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=10;key.shadow.blurSamples=16;key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.012;key.shadow.bias=-.00005;scene.add(key);scene.add(key.target);
  const fill=new THREE.DirectionalLight('#e3edff',.6);fill.position.set(4,3,-4);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-.002;floor.receiveShadow=true;scene.add(floor);
  const group=new THREE.Group();scene.add(group);
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let down={x:0,y:0};
  const onDown=(e:PointerEvent)=>{down={x:e.clientX,y:e.clientY};};
  const onUp=(e:PointerEvent)=>{if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(group.children,true).find(h=>h.object.userData.selection);if(hit)latest.current.onSelect(hit.object.userData.selection);};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);
  const resize=()=>{const {width,height}=el.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();if(api.current)api.current.view(activeView);};const observer=new ResizeObserver(resize);observer.observe(el);resize();
  const geometries=new Map<MeshData,THREE.BufferGeometry>();const materials:THREE.Material[]=[];let library:MeshLibrary|null=null;
  const woodCanvas=document.createElement('canvas');woodCanvas.width=256;woodCanvas.height=512;const wc=woodCanvas.getContext('2d')!;wc.fillStyle='#be9366';wc.fillRect(0,0,256,512);for(let i=0;i<180;i++){wc.strokeStyle=`rgba(92,56,26,${.025+(i%7)*.006})`;wc.lineWidth=.5+(i%3);wc.beginPath();for(let y=0;y<=512;y+=8){const x=(i*17)%256+Math.sin(y*.025+i)*3;wc.lineTo(x,y);}wc.stroke();}const wood=new THREE.CanvasTexture(woodCanvas);wood.colorSpace=THREE.SRGBColorSpace;
  const contactCanvas=document.createElement('canvas');contactCanvas.width=128;contactCanvas.height=128;const cc=contactCanvas.getContext('2d')!;const falloff=cc.createRadialGradient(64,64,5,64,64,64);falloff.addColorStop(0,'rgba(30,35,27,.28)');falloff.addColorStop(.45,'rgba(30,35,27,.16)');falloff.addColorStop(1,'rgba(30,35,27,0)');cc.fillStyle=falloff;cc.fillRect(0,0,128,128);const contactMap=new THREE.CanvasTexture(contactCanvas);
  function clear(){while(group.children.length)group.remove(group.children[0]);materials.splice(0).forEach(m=>m.dispose());}
  function view(name:'iso'|'front'|'top'){
   activeView=name;
   const t=totals(latest.current.config);const width=Math.max(1.2,t.width);const target=new THREE.Vector3(width/2,Math.max(.35,t.height*.47),0);controls.target.copy(target);
   const horizontal=width/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(.5,camera.aspect));const distance=Math.max(2.4,horizontal*1.3,t.height*2.8);
   camera.position.copy(target).add(name==='front'?new THREE.Vector3(0,.01,distance):name==='top'?new THREE.Vector3(0,distance,.001):new THREE.Vector3(distance*.58,distance*.33,distance));controls.update();renderer.render(scene,camera);
  }
  function update(){
   if(!library)return;clear();const c=latest.current.config;const selected=latest.current.selection;const rows=layout(c);
   const width=totals(c).width;key.position.set(width/2-3,8,4);key.target.position.set(width/2,0,0);const extent=Math.max(3,width*.7);key.shadow.camera.left=-extent;key.shadow.camera.right=extent;key.shadow.camera.updateProjectionMatrix();
   rows.forEach((row,index)=>{
    const contactGeometry=new THREE.PlaneGeometry(row.product.width+.3,.95);const contactMaterial=new THREE.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false});const contact=new THREE.Mesh(contactGeometry,contactMaterial);contact.rotation.x=-Math.PI/2;contact.position.set(row.x+row.product.width/2,-.001,0);group.add(contact);transient.push(contactGeometry);materials.push(contactMaterial);
    for(const data of library![row.module.code]){
     const side=data.role==='left'||data.role==='right';const boundary=data.role==='left'?index:index+1;
     if(data.role==='left'&&index>0&&rows[index-1].product.height>=row.product.height)continue;
     if(data.role==='right'&&index<rows.length-1&&rows[index+1].product.height>row.product.height)continue;
     let geometry=geometries.get(data);if(!geometry){geometry=meshGeometry(data);geometries.set(data,geometry);}
     const finish=side?c.sides[boundary]:data.role==='door'?row.module.door:row.module.frame;
     const active=selected?.kind==='side'&&side&&selected.index===boundary;
     const material=finishMaterial(finish,data.role,wood,active);materials.push(material);
     const mesh=new THREE.Mesh(geometry,material);mesh.position.x=row.x;mesh.castShadow=true;mesh.receiveShadow=!side;mesh.userData.selection=side?{kind:'side',index:boundary}:{kind:'module',id:row.module.id};group.add(mesh);
    }
    if(selected?.kind==='module'&&selected.id===row.module.id){const geom=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(row.x,.003,.29),new THREE.Vector3(row.x+row.product.width,.003,.29)]);const mat=new THREE.LineBasicMaterial({color:'#827653'});const line=new THREE.Line(geom,mat);group.add(line);transient.push(geom);materials.push(mat);}
   });
  }
  const transient:THREE.BufferGeometry[]=[];
  api.current={update:()=>{transient.splice(0).forEach(g=>g.dispose());update();},view,
   insertionIndex:(x,y)=>{
    const rect=renderer.domElement.getBoundingClientRect();pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObjects(group.children,true).find(h=>h.object.userData.selection);
    const point=hit?.point??raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.4),new THREE.Vector3());
    const rows=layout(latest.current.config);if(!point)return x<rect.left+rect.width/2?0:rows.length;
    const index=rows.findIndex(row=>point.x<row.x+row.product.width/2);return index<0?rows.length:index;
   },
   snapshot:()=>{const position=camera.position.clone();const target=controls.target.clone();const previous=activeView;view('iso');const image=renderer.domElement.toDataURL('image/png');camera.position.copy(position);controls.target.copy(target);activeView=previous;controls.update();renderer.render(scene,camera);return image;}};
  const controller=new AbortController();fetch('/apps/configuratore-3d/meshes?v=2',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then((data:MeshLibrary)=>{if(disposed)return;library=data;
   update();view('iso');setStatus('');
  }).catch(e=>{if(e.name!=='AbortError'){setFailed(true);setStatus('Non è stato possibile caricare i modelli. Ricarica la pagina per riprovare.');}});
  const animate=()=>{frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);};animate();
  return()=>{disposed=true;controller.abort();cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointerup',onUp);controls.dispose();clear();transient.forEach(g=>g.dispose());geometries.forEach(g=>g.dispose());wood.dispose();contactMap.dispose();environment.dispose();key.shadow.dispose();floor.geometry.dispose();(floor.material as THREE.Material).dispose();renderer.dispose();renderer.domElement.remove();api.current=null;};
 },[]);
 useEffect(()=>{api.current?.update();},[config,selection]);
 return <div className={styles.viewport}><div ref={host} style={{position:'absolute',inset:0}}/>{status&&<div className={styles.loading} role={failed?'alert':'status'}>{!failed&&<span className={styles.spinner}/>}<p>{status}</p></div>}</div>;
});
