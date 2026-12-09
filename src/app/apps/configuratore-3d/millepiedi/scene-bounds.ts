import * as THREE from 'three';
/** Measures product meshes, excluding selection outlines and other helpers. */
export function geometryBounds(group:THREE.Group){
 const bounds=new THREE.Box3();group.updateWorldMatrix(true,true);
 group.traverse(object=>{if(object instanceof THREE.Mesh)bounds.expandByObject(object);});
 return bounds;
}
