import * as THREE from 'three';
export function createFabricTexture(renderer:THREE.WebGLRenderer){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d')!,data=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,v=128+10*Math.sin(x*Math.PI/2)+7*Math.cos(y*Math.PI/2)+3*Math.sin((x+y)*1.3);data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}ctx.putImageData(data,0,0);
 const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
