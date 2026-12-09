import type {Metadata} from 'next';
import Link from 'next/link';
import Thumbnail from './thumbnail';
import {CONFIGURABLE_PRODUCTS} from './products';
import styles from './products.module.css';
import MillepiediOutline from './millepiedi/outline';
export const metadata:Metadata={title:'Configuratore 3D | True Design',description:'Scegli un prodotto True Design e personalizza la tua configurazione in 3D.'};
export default function ProductsPage(){
 return <main className={styles.page}>
  <header className={styles.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><span>Configuratore 3D</span></header>
  <section className={styles.content}>
   <div className={styles.intro}><h1>Configuratore 3D</h1><p>Scegli il prodotto da configurare.</p></div>
   <div className={styles.products}>
    {CONFIGURABLE_PRODUCTS.map(p=><Link className={styles.product} href={p.url} key={p.slug} aria-label={`Configura ${p.name}`}>
     <div className={styles.visual}>{p.slug==='millepiedi'?<div className={styles.millepiedi}><MillepiediOutline code="5P0R"/><MillepiediOutline code="2000"/></div>:<><div className={styles.high}><Thumbnail code="10302"/></div><div className={styles.low}><Thumbnail code="6002"/></div></>}</div>
     <div className={styles.details}><div><h2>{p.name}</h2><p>{p.description}</p></div><span className={styles.action}>Configura</span></div>
     <div className={styles.meta}><span>{p.designer}</span><span>{p.moduleCount} moduli</span></div>
    </Link>)}
   </div>
  </section>
  <footer className={styles.footer}>True Design</footer>
 </main>;
}
