import {NextResponse} from 'next/server';
import straight from '../straight-meshes.json';
import special from '../special-meshes.json';
import terminal from '../terminal-arms.json';
export function GET(){return NextResponse.json({...straight,...special,...Object.fromEntries(Object.entries(terminal).map(([code,mesh])=>[code,[mesh]]))},{headers:{'Cache-Control':'public, max-age=86400'}});}
