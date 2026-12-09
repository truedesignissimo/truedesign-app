import { describe, expect, it } from 'vitest';
import { ports, transform, type Piece } from './domain';
import { supportPlacements } from './support-layout';
import library from './data/meshes.json';

const piece = (id:string,code:string,x=0,z=0,rotation=0):Piece => ({id,code,x,z,rotation});

describe('Millepiedi shared CAD supports',()=>{
  it('replaces both terminal end assemblies with one centered two-blade support',()=>{
    const a=piece('a','2L00'), b=piece('b','2L00',1.2,0,180);
    const layout=supportPlacements([a,b]);
    expect(layout).toEqual(supportPlacements([b,a]));
    expect(layout.hidden).toEqual({a:[0,1],b:[0,1]});
    expect(layout.shared).toHaveLength(1);
    const shared=layout.shared[0];
    const center=transform([.6,.00089],shared);
    expect(center[0]).toBeCloseTo(.6,6);
    expect(center[1]).toBeCloseTo(0,6);
    expect(shared.meshIndices).toEqual([5,6]);
    for(const n of shared.meshIndices){
      const mesh=library['2C00'][n];
      expect(mesh.role).toBe('metal');
      const heights=mesh.p.filter((_,i)=>i%3===1);
      expect(Math.min(...heights)).toBe(0);
      expect(Math.max(...heights)).toBeCloseTo(.33,3);
    }
    expect(supportPlacements([a,{...b,x:1.203}])).toEqual({hidden:{},shared:[]});
  });

  it('keeps the original beams and exterior legs in a mixed three-piece row',()=>{
    const row=[piece('a','2L00'),piece('b','3C00',1.5),piece('c','3L00',3.3,0,180)];
    const {hidden,shared}=supportPlacements(row);
    expect(shared).toHaveLength(2);
    expect(hidden.a).toEqual([0,1]);
    expect([...hidden.b].sort()).toEqual([0,1,5,6]);
    expect(hidden.c).toEqual([0,1]);
    expect([...supportPlacements(row.slice(1)).hidden.b].sort()).toEqual([0,1,5,6]);
    expect(supportPlacements(row.slice(1)).shared.filter(s=>s.jointId.startsWith('terminal-'))).toHaveLength(1);
  });

  it.each([
    ['SR00',0,[0,1]], ['SR00',1,[3,5,6,7]],
    ['SL00',0,[3,7]], ['SL00',1,[0,1]],
    ['A000',0,[2]], ['A000',1,[1]],
  ] as const)('uses the specific %s end %s when angled and rotated', (code,end,indices)=>{
    const curved=piece('curve',code,2,3,90);
    const target=ports(curved)[end];
    const neighbor=piece('straight','2L00',0,0,(target.angle+180)%360);
    const local=ports(neighbor)[0];
    neighbor.x=target.x-local.x;neighbor.z=target.z-local.z;
    const layout=supportPlacements([curved,neighbor]);
    expect(layout.hidden.curve).toEqual(indices);
    const source=library[code];
    for(const n of indices){
      const m=source[n];expect(m.role).toBe('metal');
      expect(Math.min(...m.p.filter((_,i)=>i%3===1))).toBeLessThan(.006);
    }
    expect(layout.shared).toHaveLength(1);
    const center=transform([.6,.00089],layout.shared[0]);
    expect(center[0]).toBeCloseTo(target.x,6);
    expect(center[1]).toBeCloseTo(target.z,6);
  });
  it('ignores a nearby unjoined support and independently placed tables',()=>{
    const pieces=[piece('a','2C00'),piece('b','2C00',1.2,.03),piece('t','TR00',.6)];
    expect(supportPlacements(pieces).shared.every(s=>s.jointId.startsWith('terminal-'))).toBe(true);
    expect(supportPlacements(pieces).shared).toHaveLength(4);
  });
});
