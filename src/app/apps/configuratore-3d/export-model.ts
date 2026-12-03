import {layout,sideVisible,colorHex,type Configuration} from './domain';
import type {MeshLibrary} from './render-assets';
function save(data:Blob,filename:string){const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export async function exportModel(config:Configuration,format:'3dm'|'glb'){
 if(format==='3dm'){const response=await fetch('/apps/configuratore-3d/export-3dm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(config)});if(!response.ok)throw Error('CAD export failed');save(await response.blob(),'True-Linea-composizione.3dm');return;}
 const [{GLTFExporter},THREE,{meshGeometry}]=await Promise.all([import('three/addons/exporters/GLTFExporter.js'),import('three'),import('./render-assets')]);
 const response=await fetch('/apps/configuratore-3d/meshes?v=2');if(!response.ok)throw Error('Mesh unavailable');const library:MeshLibrary=await response.json();const scene=new THREE.Scene();
 for(const [index,row] of layout(config).entries())for(const data of library[row.module.code]){
  if(!sideVisible(config,index,data.role))continue;const finish=data.role==='left'?config.sides[index]:data.role==='right'?config.sides[index+1]:data.role==='door'?row.module.door:row.module.frame;
  const material=new THREE.MeshStandardMaterial({color:data.role==='hardware'?'#272727':finish==='oak'?'#b58f65':colorHex(finish),roughness:.8});
  const mesh=new THREE.Mesh(meshGeometry(data),material);mesh.position.x=row.x;mesh.name=`${index+1}_LN${row.module.code}_${data.role}_${finish}`;mesh.userData={moduleId:row.module.id,finish,units:'metres'};scene.add(mesh);
 }
 try{const buffer=await new GLTFExporter().parseAsync(scene,{binary:true});save(new Blob([buffer as ArrayBuffer],{type:'model/gltf-binary'}),'True-Linea-composizione.glb');}
 finally{scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as InstanceType<typeof THREE.Material>).dispose();}});}
}
