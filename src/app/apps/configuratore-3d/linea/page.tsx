import type {Metadata} from 'next';
import LineaConfigurator from '../linea-configurator';
export const metadata:Metadata={title:'Linea — Configuratore 3D | True Design',description:'Componi Linea in 3D e personalizza moduli, fianchi, ripiani e ante.'};
export default function LineaPage(){return <LineaConfigurator/>;}
