import type {Metadata} from 'next';
import Link from 'next/link';
import {CONFIGURABLE_PRODUCTS} from './products';
import illustrations from './catalog-illustrations.json';
import styles from './products.module.css';
export const metadata:Metadata={title:'Configuratore 3D | True Design',description:'Scegli un prodotto True Design e personalizza la tua configurazione in 3D.'};
export default function ProductsPage(){
 return <main className={styles.page}>
  <header className={styles.header}><Link href="/" aria-label="True Design, home"><img src="/Assets/Logo%20True.png" alt="true"/></Link><span>Configuratore 3D</span></header>
  <section className={styles.content}>
   <div className={styles.intro}><h1>Configuratore 3D</h1><p>Scegli il prodotto da configurare.</p></div>
   <div className={styles.products}>
    {CONFIGURABLE_PRODUCTS.map(p=>{const art=illustrations[p.slug as keyof typeof illustrations];return <Link className={styles.product} href={p.url} key={p.slug} aria-label={`Configura ${p.name}`}>
     <div className={`${styles.visual} ${styles[p.slug]}`}><svg viewBox={art.viewBox} aria-hidden="true">{p.slug==='code'&&<defs><radialGradient id="catalog-code-upholstery" cx="38%" cy="24%" r="80%"><stop stopColor="#b6c4c6"/><stop offset="1" stopColor="#87999c"/></radialGradient></defs>}{art.paths.filter(path=>p.slug!=='code'||path.role!=='seatTop').map((path,i)=><polygon key={i} points={path.points.map(point=>point.join(',')).join(' ')} className={path.role==='metal'||path.role==='support'?styles.ink:path.role==='wood'||path.role==='door'||path.role==='back'||path.role==='seatSide'?styles.mid:styles.light} style={p.slug==='code'&&path.role==='seatSide'?{fill:'url(#catalog-code-upholstery)'}:undefined} strokeLinejoin="round"/>)}</svg></div>
     <div className={styles.details}><div><h2>{p.name}</h2><p>{p.description}</p></div><span className={styles.action}>Configura <span aria-hidden="true">↗</span></span></div>
     <div className={styles.meta}><span>{p.designer}</span><span>{p.moduleCount} moduli</span></div>
    </Link>;})}
   </div>
  </section>
  <footer className={styles.footer}>True Design</footer>
 </main>;
}
