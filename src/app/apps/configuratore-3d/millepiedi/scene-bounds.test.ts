import {it,expect} from 'vitest';
import * as THREE from 'three';
import {geometryBounds} from './scene-bounds';
it('inquadra il prodotto senza includere la geometria di servizio della selezione',()=>{
 const group=new THREE.Group(),root=new THREE.Group();group.add(root);root.position.x=3;
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(1,.4,.6));mesh.position.y=.2;root.add(mesh);
 const box=new THREE.Box3().setFromObject(root),helper=new THREE.Box3Helper(box);group.add(helper);
 const result=geometryBounds(group);
 expect(result.min.x).toBeCloseTo(2.5);expect(result.max.x).toBeCloseTo(3.5);
 expect(result.max.y).toBeCloseTo(.4);expect(result.min.y).toBeCloseTo(0);
 mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();helper.geometry.dispose();(helper.material as THREE.Material).dispose();
});
