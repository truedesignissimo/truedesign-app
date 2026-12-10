import {Box3, Vector3} from 'three';
const round=value=>Math.round(value*100000)/100000;
export function project(parts) {
  const box=new Box3(), v=new Vector3();
  for (const {p} of parts) for(let j=0;j<p.length;j+=3) box.expandByPoint(v.fromArray(p,j));
  const width=Math.ceil((box.max.x-box.min.x)/.002), depth=Math.ceil((box.max.z-box.min.z)/.002);
  const sx=(box.max.x-box.min.x)/width, sz=(box.max.z-box.min.z)/depth;
  const stride=width+2, pixels=new Uint8Array(stride*(depth+2));
  for (const {p,i} of parts) {
    for(let j=0;j<i.length;j+=3) {
      const t=[i[j],i[j+1],i[j+2]].map(n=>[(p[n*3]-box.min.x)/sx,(p[n*3+2]-box.min.z)/sz]);
      const rowMin=Math.max(0,Math.ceil(Math.min(...t.map(q=>q[1]))-.5));
      const rowMax=Math.min(depth-1,Math.floor(Math.max(...t.map(q=>q[1]))-.5));
      for(let row=rowMin;row<=rowMax;row++) {
        const y=row+.5, xs=[];
        for(let k=0;k<3;k++) {
          const [a,b]=[t[k],t[(k+1)%3]];
          if ((a[1]>y)!==(b[1]>y)) xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
        }
        if(xs.length!==2) continue;
        const left=Math.max(0,Math.ceil(Math.min(...xs)-.5)), right=Math.min(width-1,Math.floor(Math.max(...xs)-.5));
        if(right>=left) pixels.fill(1,(row+1)*stride+1+left,(row+1)*stride+2+right);
      }
    }
  }
  const edges=new Map();
  function add(a,b) {if(!edges.has(a))edges.set(a,[]); edges.get(a).push(b);}
  for(let row=1;row<=depth;row++) for(let col=1;col<=width;col++) {
    const n=row*stride+col;
    if(!pixels[n]) continue;
    if(!pixels[n-stride]) add(n,n+1);
    if(!pixels[n+1]) add(n+1,n+1+stride);
    if(!pixels[n+stride]) add(n+1+stride,n+stride);
    if(!pixels[n-1]) add(n+stride,n);
  }
  const loops=[];
  while(edges.size) {
    const start=edges.keys().next().value;
    let n=start;
    const points=[];
    do {
      points.push([round(box.min.x+(n%stride-1)*sx),round(box.min.z+(Math.floor(n/stride)-1)*sz)]);
      const next=edges.get(n);
      const from=n;
      n=next.pop();
      if(!next.length)edges.delete(from);
    } while(n!==start);
    if(points.length<4) continue;
    function simplify(start,end) {
      const a=points[start], b=points[end], dx=b[0]-a[0],dy=b[1]-a[1], length=dx*dx+dy*dy;
      let far=-1, max=.0025**2;
      for(let k=start+1;k<end;k++) {
        const p=points[k], u=length?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length)):0;
        const dist=(p[0]-a[0]-u*dx)**2+(p[1]-a[1]-u*dy)**2;
        if(dist>max){max=dist;far=k;}
      }
      return far<0 ? [a] : [...simplify(start,far),...simplify(far,end)];
    }
    points.push(points[0]);
    const short=simplify(0,points.length-1);
    if(short.length>=3) loops.push(short);
  }
  const area=poly=>poly.reduce((v,p,k)=>{const q=poly[(k+1)%poly.length];return v+p[0]*q[1]-q[0]*p[1];},0)/2;
  loops.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
  if(!loops.length) throw new Error('Empty CAD projection');
  return {outline:loops[0],holes:loops.slice(1).filter(loop=>area(loop)<-.0001)};
}
