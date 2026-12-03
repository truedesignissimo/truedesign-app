import * as THREE from 'three';

export type SurfaceTextures={oak:THREE.CanvasTexture;oakBump:THREE.CanvasTexture;oakRoughness:THREE.CanvasTexture;lacquerBump:THREE.CanvasTexture;lacquerRoughness:THREE.CanvasTexture;dispose:()=>void};

/** Deterministic, metre-scaled surface maps; no external assets or requests. */
export function createSurfaceTextures(renderer:THREE.WebGLRenderer):SurfaceTextures{
 let seed=8731;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const texture=(width:number,height:number,pixel:(x:number,y:number)=>number[])=>{
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d')!;const data=ctx.createImageData(width,height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const color=pixel(x,y);const i=(y*width+x)*4;data.data[i]=color[0];data.data[i+1]=color[1];data.data[i+2]=color[2];data.data[i+3]=255;}
  ctx.putImageData(data,0,0);const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map;
 };
 const hash=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
 const noise=(x:number)=>{const i=Math.floor(x),f=x-i,t=f*f*(3-2*f);return hash(i)*(1-t)+hash(i+1)*t;};
 const grain=(x:number,y:number)=>{const warp=6*Math.sin(y*.004)+3*Math.sin(y*.013+x*.009),u=x+warp;const fibers=(noise(u*.15)-.5)*11+(noise(u*.63)-.5)*4;const broad=(noise(u*.025+noise(y*.003)*.6)-.5)*12;const pores=Math.pow(noise(u*1.7+Math.sin(y*.03)*.12),8)*-6;return fibers+broad+pores;};
 const oak=texture(512,1024,(x,y)=>{const g=grain(x,y)+(random()-.5)*8;const pore=random()>.991?-22:0;return [181+g+pore,143+g*.8+pore,101+g*.6+pore];});
 oak.colorSpace=THREE.SRGBColorSpace;
 const oakBump=texture(512,1024,(x,y)=>{const v=128+grain(x,y)*2+(random()-.5)*30;return [v,v,v];});
 const oakRoughness=texture(256,512,(x,y)=>{const v=210+grain(x*2,y*2)*.7+(random()-.5)*10;return [v,v,v];});
 const lacquerBump=texture(256,256,()=>{const v=128+(random()-.5)*42;return [v,v,v];});
 const lacquerRoughness=texture(256,256,()=>{const v=226+(random()-.5)*18;return [v,v,v];});
 [oak,oakBump,oakRoughness].forEach(t=>t.repeat.set(1.8,1));
 [lacquerBump,lacquerRoughness].forEach(t=>t.repeat.set(40,40));
 return {oak,oakBump,oakRoughness,lacquerBump,lacquerRoughness,dispose:()=>[oak,oakBump,oakRoughness,lacquerBump,lacquerRoughness].forEach(t=>t.dispose())};
}
