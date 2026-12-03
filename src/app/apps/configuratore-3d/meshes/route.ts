import {NextResponse} from 'next/server';
import meshes from '../data/linea-meshes.json';
export function GET(){return NextResponse.json(meshes,{headers:{'Cache-Control':'private, max-age=86400'}});}
