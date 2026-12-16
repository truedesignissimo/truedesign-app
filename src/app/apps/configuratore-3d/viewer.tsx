'use client';
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {layout,totals,sideVisible,type Configuration} from './domain';
import {createSurfaceTextures} from './material-textures';
import {meshGeometry,finishMaterial,type MeshData,type MeshLibrary} from './render-assets';
import styles from './configurator.module.css';

export type Selection={kind:'module';id:string}|{kind:'side';index:number}|null;
export type ViewerHandle={snapshot:()=>string;view:(name:'iso'|'front'|'top')=>void;insertionIndex:(x:number,y:number)=>number};
type Props={config:Configuration;selection:Selection;onSelect:(s:Selection)=>void;onMove:(id:string,slot:number)=>void};
export default forwardRef<ViewerHandle,Props>(function Viewer({config,selection,onSelect,onMove},ref){
 const host=useRef<HTMLDivElement>(null);
 const latest=useRef({config,selection,onSelect,onMove});latest.current={config,selection,onSelect,onMove};
 const api=useRef<(ViewerHandle&{update:()=>void})|null>(null);
 const [status,setStatus]=useState('Caricamento dei modelli Linea…');
 const [failed,setFailed]=useState(false);
 useImperativeHandle(ref,()=>({snapshot:()=>api.current?.snapshot()??'',view:name=>api.current?.view(name),insertionIndex:(x,y)=>api.current?.insertionIndex(x,y)??latest.current.config.modules.length}),[]);
 useEffect(()=>{
  if(!host.current)return;
  let disposed=false,frame=0;let renderer:THREE.WebGLRenderer;let activeView:'iso'|'front'|'top'='iso';
  try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});}
  catch{setFailed(true);setStatus('La vista 3D richiede WebGL. Prova un browser con accelerazione grafica attiva.');return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor('#efeee8');renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;
  const el=host.current;el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Vista 3D interattiva di Linea. Trascina per ruotare, usa la rotella per ingrandire.');
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.01,150);
  const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});
  const composer=new EffectComposer(renderer,target);composer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  const renderPass=new RenderPass(scene,camera),ao=new SSAOPass(scene,camera,1,1,16),output=new OutputPass();
  ao.kernelRadius=.12;ao.minDistance=.00002;ao.maxDistance=.0015;composer.addPass(renderPass);composer.addPass(ao);composer.addPass(output);
  const render=()=>composer.render();
  const room=new RoomEnvironment();const pmrem=new THREE.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.48;room.dispose();pmrem.dispose();
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;controls.dampingFactor=.09;controls.rotateSpeed=.32;controls.zoomSpeed=.55;controls.panSpeed=.45;controls.maxPolarAngle=Math.PI/2-.025;controls.minDistance=.5;controls.maxDistance=30;
  scene.add(new THREE.HemisphereLight('#ffffff','#c2beb5',.18));
  const key=new THREE.DirectionalLight('#ffffff',1.8);key.position.set(-3,8,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=7;key.shadow.blurSamples=12;key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.0015;key.shadow.bias=-.00004;scene.add(key);scene.add(key.target);
  RectAreaLightUniformsLib.init();const softbox=new THREE.RectAreaLight('#ffffff',1.8,4,3);softbox.position.set(-2,4,4);softbox.lookAt(0,.7,0);scene.add(softbox);
  const fill=new THREE.DirectionalLight('#ffffff',.2);fill.position.set(4,3,-4);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-.002;floor.receiveShadow=true;floor.userData.aoExclude=true;scene.add(floor);
  const group=new THREE.Group();scene.add(group);
  // Transparent shadow catchers have no surface color: excluding them from the
  // normal/depth pass avoids false AO bands across the empty studio background.
  const renderAO=ao.render.bind(ao);ao.render=(...args:Parameters<typeof ao.render>)=>{const hidden:THREE.Object3D[]=[];scene.traverse(o=>{if(o.visible&&o.userData.aoExclude){hidden.push(o);o.visible=false;}});try{renderAO(...args);}finally{hidden.forEach(o=>{o.visible=true;});}};
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let down={x:0,y:0};
  let dragged:{id:string;pointer:number}|null=null;
  function pickAt(e:PointerEvent):Selection{
   const rect=renderer.domElement.getBoundingClientRect();
   pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
   raycaster.setFromCamera(pointer,camera);
   const hit=raycaster.intersectObjects(group.children,true).find(h=>h.object.userData.selection);
   return hit?.object.userData.selection??null;
  }
  const onDown=(e:PointerEvent)=>{
   if(e.button!==0||dragged)return;
   down={x:e.clientX,y:e.clientY};
   const selection=pickAt(e);
   if(selection?.kind!=='module')return;
   dragged={id:selection.id,pointer:e.pointerId};
   controls.enabled=false;
   renderer.domElement.setPointerCapture(e.pointerId);
   e.stopImmediatePropagation();
  };
  const onUp=(e:PointerEvent)=>{
   if(dragged&&dragged.pointer!==e.pointerId)return;
   const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>5;
   if(dragged){
    const {id}=dragged;
    cancelDrag();
    if(moved){const slot=api.current?.insertionIndex(e.clientX,e.clientY);if(slot!==undefined)latest.current.onMove(id,slot);return;}
    latest.current.onSelect({kind:'module',id});
   }else if(!moved){const selection=pickAt(e);if(selection)latest.current.onSelect(selection);}
  };
  function cancelDrag(){if(dragged){dragged=null;controls.enabled=true;}}
  renderer.domElement.addEventListener('pointerdown',onDown,true);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',cancelDrag);renderer.domElement.addEventListener('lostpointercapture',cancelDrag);
  const resize=()=>{const {width,height}=el.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);composer.setSize(width,height);camera.aspect=width/height;camera.setFocalLength(70);camera.updateProjectionMatrix();if(api.current)api.current.view(activeView);};const observer=new ResizeObserver(resize);observer.observe(el);resize();
  const geometries=new Map<MeshData,THREE.BufferGeometry>();const materials:THREE.Material[]=[];let library:MeshLibrary|null=null;
  const textures=createSurfaceTextures(renderer);
  const contactCanvas=document.createElement('canvas');contactCanvas.width=128;contactCanvas.height=128;const cc=contactCanvas.getContext('2d')!;const falloff=cc.createRadialGradient(64,64,5,64,64,64);falloff.addColorStop(0,'rgba(30,35,27,.28)');falloff.addColorStop(.45,'rgba(30,35,27,.16)');falloff.addColorStop(1,'rgba(30,35,27,0)');cc.fillStyle=falloff;cc.fillRect(0,0,128,128);const contactMap=new THREE.CanvasTexture(contactCanvas);
  function clear(){while(group.children.length)group.remove(group.children[0]);materials.splice(0).forEach(m=>m.dispose());}
  function view(name:'iso'|'front'|'top'){
   activeView=name;
   const t=totals(latest.current.config),width=Math.max(1.2,t.width),height=Math.max(.6,t.height);
   const direction=(name==='front'?new THREE.Vector3(0,.001,1):name==='top'?new THREE.Vector3(0,1,.001):new THREE.Vector3(.55,.28,1)).normalize();
   const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize();
   const center=new THREE.Vector3(width/2,height/2,0),tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
   // Fit all eight corners in camera space, reserving title and control space.
   const top=1-2*112/el.clientHeight,bottom=-1+2*26/el.clientHeight,middle=(top+bottom)/2,half=(top-bottom)/2;
   let distance=2.4;
   for(const x of [0,width])for(const y of [0,height])for(const z of [-.24,.24]){const p=new THREE.Vector3(x,y,z).sub(center),depth=p.dot(direction),vertical=p.dot(up);distance=Math.max(distance,depth+Math.abs(p.dot(right))/(tangent*camera.aspect*.86),(vertical+top*tangent*depth)/(half*tangent),(-vertical-bottom*tangent*depth)/(half*tangent));}
   distance*=1.04;const target=center.clone().addScaledVector(up,-middle*distance*tangent);controls.target.copy(target);
   camera.position.copy(target).addScaledVector(direction,distance);camera.far=Math.max(150,distance*6);camera.updateProjectionMatrix();ao.ssaoMaterial.uniforms.cameraFar.value=camera.far;ao.minDistance=.003/camera.far;ao.maxDistance=.225/camera.far;controls.maxDistance=Math.max(30,distance*3);controls.update();render();
  }
  function update(){
   if(!library)return;clear();const c=latest.current.config;const selected=latest.current.selection;const rows=layout(c);
   const width=totals(c).width;key.position.set(width/2-3,8,4);key.target.position.set(width/2,0,0);softbox.position.set(width/2-2,4,4);softbox.lookAt(width/2,.7,0);const extent=Math.max(3,width*.7);key.shadow.camera.left=-extent;key.shadow.camera.right=extent;key.shadow.camera.updateProjectionMatrix();
   rows.forEach((row,index)=>{
    const contactGeometry=new THREE.PlaneGeometry(row.product.width+.3,.95);const contactMaterial=new THREE.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false});const contact=new THREE.Mesh(contactGeometry,contactMaterial);contact.rotation.x=-Math.PI/2;contact.position.set(row.x+row.product.width/2,-.001,0);contact.userData.aoExclude=true;group.add(contact);transient.push(contactGeometry);materials.push(contactMaterial);
    for(const data of library![row.module.code]){
     const side=data.role==='left'||data.role==='right';const boundary=data.role==='left'?index:index+1;
     if(!sideVisible(c,index,data.role))continue;
     let geometry=geometries.get(data);if(!geometry){geometry=meshGeometry(data);geometries.set(data,geometry);}
     const finish=side?c.sides[boundary]:data.role==='door'?row.module.door:row.module.frame;
     const active=selected?.kind==='side'&&side;
     const material=finishMaterial(finish,data.role,textures);materials.push(material);
     const mesh=new THREE.Mesh(geometry,material);mesh.position.x=row.x;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.selection=side?{kind:'side',index:boundary}:{kind:'module',id:row.module.id};group.add(mesh);
     if(active&&geometry.boundingBox){const box=geometry.boundingBox.clone().translate(new THREE.Vector3(row.x,0,0)).expandByScalar(.003);const outline=new THREE.Box3Helper(box,new THREE.Color('#405839'));group.add(outline);transient.push(outline.geometry);materials.push(outline.material as THREE.Material);}
    }
    if(selected?.kind==='module'&&selected.id===row.module.id){const box=new THREE.Box3(new THREE.Vector3(row.x-.008,-.002,-.248),new THREE.Vector3(row.x+row.product.width+.008,row.product.height+.008,.248));const outline=new THREE.Box3Helper(box,new THREE.Color('#405839'));group.add(outline);transient.push(outline.geometry);materials.push(outline.material as THREE.Material);}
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
   snapshot:()=>{const position=camera.position.clone();const target=controls.target.clone();const previous=activeView;view('iso');const image=renderer.domElement.toDataURL('image/png');camera.position.copy(position);controls.target.copy(target);activeView=previous;controls.update();render();return image;}};
  const controller=new AbortController();fetch('/apps/configuratore-3d/meshes?v=2',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then((data:MeshLibrary)=>{if(disposed)return;library=data;
   update();view('iso');setStatus('');
  }).catch(e=>{if(e.name!=='AbortError'){setFailed(true);setStatus('Non è stato possibile caricare i modelli. Ricarica la pagina per riprovare.');}});
  const animate=()=>{frame=requestAnimationFrame(animate);controls.update();render();};animate();
  return()=>{disposed=true;controller.abort();cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('pointerdown',onDown,true);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',cancelDrag);renderer.domElement.removeEventListener('lostpointercapture',cancelDrag);controls.dispose();clear();transient.forEach(g=>g.dispose());geometries.forEach(g=>g.dispose());textures.dispose();contactMap.dispose();environment.dispose();key.shadow.dispose();floor.geometry.dispose();(floor.material as THREE.Material).dispose();ao.dispose();output.dispose();composer.dispose();renderer.dispose();renderer.domElement.remove();api.current=null;};
 },[]);
 useEffect(()=>{api.current?.update();},[config,selection]);
 return <div className={styles.viewport}><div ref={host} style={{position:'absolute',inset:0}}/>{status&&<div className={styles.loading} role={failed?'alert':'status'}>{!failed&&<span className={styles.spinner}/>}<p>{status}</p></div>}</div>;
});
