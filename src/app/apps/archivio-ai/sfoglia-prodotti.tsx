"use client";

import { useEffect, useRef, useState } from "react";
import { IconaAvanti, IconaIndietro } from "./icone";
import styles from "./archivio-ai.module.css";

export function SfogliaProdotti({ nomi }: { nomi: string[] }) {
  const lista = useRef<HTMLDivElement>(null);
  const [inizio, setInizio] = useState(true);
  const [fine, setFine] = useState(true);

  useEffect(() => {
    const nodo = lista.current;
    if (!nodo) return;
    const aggiorna = () => {
      setInizio(nodo.scrollLeft <= 1);
      setFine(nodo.scrollLeft + nodo.clientWidth >= nodo.scrollWidth - 1);
    };
    const observer = new ResizeObserver(aggiorna);
    observer.observe(nodo);
    observer.observe(nodo.children[0]);
    nodo.addEventListener("scroll", aggiorna);
    return () => {
      observer.disconnect();
      nodo.removeEventListener("scroll", aggiorna);
    };
  }, [nomi]);

  function scorri(verso: number) {
    const nodo = lista.current;
    if (nodo) nodo.scrollBy({ left: verso * nodo.clientWidth * .8 });
  }

  return (
    <nav className={styles.perProdotto} aria-labelledby="titolo-prodotti">
      <div className={styles.testaProdotti}>
        <h2 id="titolo-prodotti">Sfoglia per prodotto</h2>
        {!(inizio && fine) && (
          <>
            <button type="button" className={styles.tondo} disabled={inizio}
              aria-label="Prodotti precedenti" onClick={() => scorri(-1)}><IconaIndietro /></button>
            <button type="button" className={styles.tondo} disabled={fine}
              aria-label="Prodotti successivi" onClick={() => scorri(1)}><IconaAvanti /></button>
          </>
        )}
      </div>
      <div ref={lista} className={styles.scorrimentoProdotti}>
        <div className={styles.nomiProdotti}>
          {nomi.map((nome) => (
            <a key={nome} href={`?collezione=${encodeURIComponent(nome)}`}>{nome}</a>
          ))}
        </div>
      </div>
    </nav>
  );
}
