import * as THREE from 'three';
import {colorHex} from './domain';
export type MeshData={role:string;p:number[];i:number[]};
export type MeshLibrary=Record<string,MeshData[]>;
export function meshGeometry(data:MeshData){
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
 geometry.setIndex(data.i);geometry.computeVertexNormals();geometry.computeBoundingBox();
 if(data.role==='door'){
  const uv=[];for(let i=0;i<data.p.length;i+=3)uv.push(data.p[i]*2,data.p[i+1]*1.4);
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 }
 return geometry;
}
export function finishMaterial(finish:string,role:string,wood:THREE.Texture,active=false){
 return new THREE.MeshPhysicalMaterial({
  color:role==='hardware'?'#272727':finish==='oak'?'#ffffff':colorHex(finish),
  map:finish==='oak'?wood:null,roughness:finish==='oak'?.62:.43,
  metalness:role==='hardware'?.55:0,clearcoat:finish==='oak'?.06:.22,
  clearcoatRoughness:.48,envMapIntensity:.35,
  emissive:active?'#a78336':'#000000',emissiveIntensity:active?.08:0,
 });
}
