import * as THREE from 'three';
import {colorHex} from './domain';
import type {SurfaceTextures} from './material-textures';
export type MeshData={role:string;p:number[];i:number[]};
export type MeshLibrary=Record<string,MeshData[]>;
export function meshGeometry(data:MeshData){
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
 geometry.setIndex(data.i);geometry.computeVertexNormals();geometry.computeBoundingBox();
 const uv:number[]=[];const normals=geometry.getAttribute('normal');
 for(let i=0;i<data.p.length;i+=3){const n=i/3;const nx=Math.abs(normals.getX(n)),ny=Math.abs(normals.getY(n)),nz=Math.abs(normals.getZ(n));
  if(nx>ny&&nx>nz)uv.push(data.p[i+2],data.p[i+1]);else if(ny>nz)uv.push(data.p[i],data.p[i+2]);else uv.push(data.p[i],data.p[i+1]);
 }
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return geometry;
}
export function finishMaterial(finish:string,role:string,textures:SurfaceTextures){
 const wood=finish==='oak',hardware=role==='hardware';
 return new THREE.MeshPhysicalMaterial({
  color:role==='hardware'?'#272727':finish==='oak'?'#ffffff':colorHex(finish),
  map:wood?textures.oak:null,roughness:hardware?.36:wood?.85:.86,
  roughnessMap:hardware?null:wood?textures.oakRoughness:textures.lacquerRoughness,
  bumpMap:hardware?null:wood?textures.oakBump:textures.lacquerBump,bumpScale:wood?.0006:.000055,
  metalness:hardware?.65:0,clearcoat:0,
  clearcoatRoughness:.7,envMapIntensity:1,
 });
}
