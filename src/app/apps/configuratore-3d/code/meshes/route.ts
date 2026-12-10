import {NextResponse} from 'next/server';
import meshes from '../meshes.json';
export function GET(){return NextResponse.json(meshes,{headers:{'Cache-Control':'public, max-age=86400'}});}
