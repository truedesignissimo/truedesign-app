import { ports, transform, type Piece, type Point, type Pose } from './domain';

type SupportEnd = 'left' | 'right' | 'rear';

// Mesh indices refer to the unmodified order in the 3DS extraction. The long
// beam is a different object from the floor-bearing, laser-cut steel blades.
const legParts: Record<string, Partial<Record<SupportEnd, number[]>>> = {
  '2000': { left: [3, 4], right: [5, 6] },
  '3000': { left: [6, 7], right: [1, 2] },
  '2L00': { left: [7, 8], right: [0, 1] },
  '3L00': { left: [4, 5], right: [0, 1] },
  '2C00': { left: [0, 1], right: [5, 6] },
  '3C00': { left: [0, 1], right: [5, 6] },
  // SR00's left foot is split across three mesh objects at ground level.
  SR00: { left: [3, 5, 6, 7], right: [0, 1] },
  SL00: { left: [0, 1], right: [3, 7] },
  A000: { left: [2], rear: [1] },
};

type SharedSupport = Pose & { jointId: string; pieceId: string; code: string; meshIndices: number[] };
type SupportLayout = { hidden: Record<string, number[]>; shared: SharedSupport[] };
const template = { code: '2C00', meshIndices: [5, 6], center: [.6, .00089] as Point };

function supportsAt(piece: Piece) {
  if (piece.hostId || !legParts[piece.code]) return [];
  return ports(piece).flatMap(port => {
    const angle = (Math.round(port.angle - piece.rotation) % 360 + 360) % 360;
    const end = angle === 0 ? 'right' : angle === 180 ? 'left' : angle === 270 ? 'rear' : undefined;
    const indices = end && legParts[piece.code][end];
    return indices ? [{ port, indices, piece }] : [];
  });
}

/** World transforms for the original CAD meshes of each assembled support. */
export function supportPlacements(pieces: Piece[]): SupportLayout {
  const hidden: Record<string, number[]> = Object.create(null);
  const shared: SharedSupport[] = [];
  const endpoints = [...pieces].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).flatMap(supportsAt);
  const occupied = new Set<number>();
  for (let i=0; i<endpoints.length; i++) {
    if (occupied.has(i)) continue;
    const a=endpoints[i];
    for (let j=i+1; j<endpoints.length; j++) {
      const b=endpoints[j];
      if (occupied.has(j) || a.piece.id===b.piece.id) continue;
      const separation=Math.hypot(a.port.x-b.port.x,a.port.z-b.port.z);
      const oppositionError=Math.abs((a.port.angle-b.port.angle+720)%360-180);
      if (separation>.002 || oppositionError>=1) continue;
      for (const endpoint of [a,b]) (hidden[endpoint.piece.id] ??= []).push(...endpoint.indices);
      // The untransformed template's mounting face points along +X. Its two
      // blades meet the beam at z=0.00089 m in the source coordinate system.
      const rotation=a.port.angle;
      const [dx,dz]=transform(template.center,{x:0,z:0,rotation});
      shared.push({
        jointId: JSON.stringify([[a.piece.id,a.port.index],[b.piece.id,b.port.index]]),
        pieceId: a.piece.id, code: template.code, meshIndices: template.meshIndices,
        x: (a.port.x+b.port.x)/2-dx, z: (a.port.z+b.port.z)/2-dz, rotation,
      });
      occupied.add(i);
      occupied.add(j);
      break;
    }
  }
  // At free ends, central modules also require the angled terminal support.
  for(let i=0;i<endpoints.length;i++){
    const e=endpoints[i];
    if(occupied.has(i)||!['2C00','3C00'].includes(e.piece.code))continue;
    (hidden[e.piece.id] ??= []).push(...e.indices);
    const rotation=e.port.angle;
    const [dx,dz]=transform([.6,.00089],{x:0,z:0,rotation});
    shared.push({jointId:`terminal-${e.piece.id}-${e.port.index}`,pieceId:e.piece.id,code:'2000',meshIndices:[5,6],x:e.port.x-dx,z:e.port.z-dz,rotation});
  }
  return { hidden, shared };
}
