import type {Metadata} from 'next';
import Configurator from './configurator';
export const metadata:Metadata={title:'Millepiedi — Configuratore 3D | True Design',description:'Componi Millepiedi in pianta e in 3D con sedute, schienali e tavolini.'};
export default function Page(){return <Configurator/>;}
