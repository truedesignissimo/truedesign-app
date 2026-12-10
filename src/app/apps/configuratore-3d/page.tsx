import type {Metadata} from 'next';
import Link from 'next/link';
import Thumbnail from './thumbnail';
import {CONFIGURABLE_PRODUCTS} from './products';
import styles from './products.module.css';
import MillepiediOutline from './millepiedi/outline';
import abiskoThumbnails from './abisko/thumbnails.json';
export const metadata:Metadata={title:'Configuratore 3D | True Design',description:'Scegli un prodotto True Design e personalizza la tua configurazione in 3D.'};
export default function ProductsPage(){
 return <main className={styles.page}>
  <header className={styles.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><span>Configuratore 3D</span></header>
  <section className={styles.content}>
   <div className={styles.intro}><h1>Configuratore 3D</h1><p>Scegli il prodotto da configurare.</p></div>
   <div className={styles.products}>
    {CONFIGURABLE_PRODUCTS.map(p=><Link className={styles.product} href={p.url} key={p.slug} aria-label={`Configura ${p.name}`}>
     <div className={styles.visual}>{p.slug==='millepiedi'?<div className={styles.millepiedi}><MillepiediOutline code="5P0R"/><MillepiediOutline code="2000"/></div>:p.slug==='abisko'?<svg viewBox="-1.6 -1.05 3.2 1.7" aria-hidden="true">{abiskoThumbnails['90CX'].map((part,i)=><polygon key={i} points={part.points.map(q=>q.join(',')).join(' ')} fill={part.role==='metal'?'#9b9b97':part.role==='wood'?'#e3e3df':'#fafaf8'} stroke="#373b35" strokeWidth=".009"/>)}</svg>:p.slug==='code'?<svg viewBox="0 0 240 140" aria-hidden="true"><path d="M22 76 72 49 121 76 71 103Z M72 49V76L121 103V76 M121 76l43-22 49 27-43 23Z M121 76v27l49 27v-26 M170 104v26l43-23V81" fill="#eceee7" stroke="#535b50" strokeWidth="1.5"/></svg>:<><div className={styles.high}><Thumbnail code="10302"/></div><div className={styles.low}><Thumbnail code="6002"/></div></>}</div>
     <div className={styles.details}><div><h2>{p.name}</h2><p>{p.description}</p></div><span className={styles.action}>Configura</span></div>
     <div className={styles.meta}><span>{p.designer}</span><span>{p.moduleCount} moduli</span></div>
    </Link>)}
   </div>
  </section>
  <footer className={styles.footer}>True Design</footer>
 </main>;
}
