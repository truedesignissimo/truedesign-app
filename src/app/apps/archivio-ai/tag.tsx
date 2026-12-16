import { useEffect, useRef, useState } from "react";
import type { ProdottoAddestrato } from "./data/tipi";
import type { Tag } from "./domain/tag";
import { COLORI } from "./domain/colori";
import { inizialeMaiuscola } from "./domain/formato";
import s from "./archivio-ai.module.css";

export function ModificaTag({ totale, prodotti, tipi, salva, chiudi, daRivedere }: {
  totale: number; prodotti: ProdottoAddestrato[]; tipi: string[];
  salva: (tag: Tag) => Promise<string>; chiudi: () => void; daRivedere: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tag, cambia] = useState<Tag>({});
  const [errore, segnala] = useState("");
  const [attesa, attendi] = useState(false);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const lista = (campo: "tipologie" | "colori", voci: string[]) => {
    const attivi = tag[campo] ?? [];
    return <details>
      <summary>{campo === "tipologie" ? "Tipologia" : "Colori"} · {attivi.map(inizialeMaiuscola).join(", ") || "Invariati"}</summary>
      <div className={s.grigliaColori}>
        {voci.map(voce => <button key={voce} type="button" aria-pressed={attivi.includes(voce)}
          onClick={() => {
            const nuovi = attivi.includes(voce) ? attivi.filter(v => v !== voce) : [...attivi, voce];
            cambia({ ...tag, [campo]: nuovi.length ? nuovi : undefined });
          }}>
          {campo === "colori" && <span className={s.pallino} style={{ background: COLORI[voce] }} />}
          {inizialeMaiuscola(voce)}
          {campo === "tipologie" && attivi.includes(voce) && " ✓"}
        </button>)}
      </div>
    </details>;
  };
  return <dialog ref={ref} className={s.gestione} aria-labelledby="titolo-tag"
    onCancel={e => { e.preventDefault(); if (!attesa) chiudi(); }}>
    <div>
      <h2 id="titolo-tag">Modifica {totale} foto</h2>
      <button type="button" className={s.chiudiGestione} disabled={attesa} aria-label="Chiudi" onClick={chiudi}>×</button>
      <small>I campi che scegli sostituiscono i valori attuali su tutte le foto selezionate.</small>
      <fieldset disabled={attesa} className={s.campiTag}>
        <label className={s.campo}>Prodotto principale
          <select className={s.selezione} value={tag.prodotto ?? ""} onChange={e => cambia({ ...tag, prodotto: e.target.value || undefined })}>
            <option value="">{prodotti.length ? "Invariato" : "Catalogo non disponibile"}</option>
            {prodotti.map(p => <option key={p.prodotto} value={p.prodotto}>{p.prodotto}</option>)}
          </select>
        </label>
        {tag.prodotto && daRivedere > 0 && <small role="alert">Con questa assegnazione diventano visibili anche le foto in revisione selezionate ({daRivedere}).</small>}
        {lista("tipologie", tipi)}
        {lista("colori", Object.keys(COLORI))}
        <label className={s.campo}>Ambiente
          <select className={s.selezione} value={tag.ambiente ?? ""} onChange={e => cambia({ ...tag, ambiente: e.target.value || undefined })}>
            <option value="">Invariato</option><option>Indoor</option><option>Outdoor</option><option>Altro</option>
          </select>
        </label>
      </fieldset>
      {errore && <p role="alert">{errore}</p>}
      <button className={s.bottone} data-tono="pieno" disabled={attesa || !Object.values(tag).some(Boolean)}
        onClick={async () => {
          attendi(true);
          try { segnala(await salva(tag)); }
          catch { segnala("Salvataggio non riuscito. Riprova."); }
          finally { attendi(false); }
        }}>{attesa ? "Salvataggio…" : `Applica a ${totale} foto`}</button>
    </div>
  </dialog>;
}
