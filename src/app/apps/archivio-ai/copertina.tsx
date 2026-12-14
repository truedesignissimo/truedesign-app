"use client";

import { useState } from "react";
import type { ImmagineArchivio } from "./data/tipi";
import { categorie, type Copertina } from "./domain/cartelle";
import styles from "./archivio-ai.module.css";

interface Props {
  immagine: ImmagineArchivio;
  salva: (scelte: Copertina[]) => Promise<void>;
}

export function ImpostaCopertina({ immagine, salva }: Props) {
  const [aperto, setAperto] = useState(false);
  const [categoria, setCategoria] = useState(false);
  const [cartella, setCartella] = useState(false);
  const [stato, setStato] = useState<"pronto" | "salvo" | "errore" | "fatto">("pronto");
  const voce = categorie.find(([id]) => id === immagine.tipologiaShooting);
  if (!voce || !immagine.visibile || !(immagine.anteprimaPath || immagine.miniaturaPath)) return null;
  const [id, nome] = voce;
  const occupato = stato === "salvo";

  async function conferma() {
    const scelte: Copertina[] = [];
    if (categoria) scelte.push({ categoria: id, cartella: "", immagine_id: immagine.id });
    if (cartella) scelte.push({ categoria: id, cartella: immagine.nomeShooting, immagine_id: immagine.id });
    setStato("salvo");
    try {
      await salva(scelte);
      setStato("fatto");
      setAperto(false);
    } catch {
      setStato("errore");
    }
  }

  return (
    <div className={styles.correzione}>
      <button type="button" className={styles.bottone} aria-expanded={aperto} disabled={occupato}
        onClick={() => { setAperto(!aperto); setCategoria(false); setCartella(false); setStato("pronto"); }}>
        {aperto ? "Annulla copertina" : "Imposta copertina"}
      </button>
      {aperto && (
        <div role="group" aria-label="Usa questa foto come copertina">
          <label className={styles.destinazione}>
            <input type="checkbox" checked={categoria} disabled={occupato} onChange={(e) => setCategoria(e.target.checked)} />
            Categoria · {nome}
          </label>
          {immagine.nomeShooting.trim() && (
            <label className={styles.destinazione}>
              <input type="checkbox" checked={cartella} disabled={occupato} onChange={(e) => setCartella(e.target.checked)} />
              Cartella · {immagine.nomeShooting}
            </label>
          )}
          <button type="button" className={styles.bottone} data-tono="pieno"
            disabled={occupato || !(categoria || cartella)} onClick={conferma}>
            {occupato ? "Salvo…" : "Salva copertina"}
          </button>
        </div>
      )}
      {stato === "fatto" && <p role="status">Copertina aggiornata.</p>}
      {stato === "errore" && <p className={styles.errore} role="alert">Copertina non salvata. Riprova.</p>}
    </div>
  );
}
