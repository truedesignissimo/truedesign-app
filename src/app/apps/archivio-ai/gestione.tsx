import { useEffect, useRef, useState } from "react";
import { titoloCartella } from "./domain/cartelle";
import { destinazione, type Album, type Modifica } from "./domain/modifica";
import s from "./archivio-ai.module.css";

export function Gestione({ album, foto, salva, chiudi, fatto }: {
  album: Album | "guida";
  foto: string;
  salva: (input: Modifica) => Promise<string>;
  chiudi: () => void;
  fatto: (album: Album) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [errore, setErrore] = useState("");
  const [attesa, setAttesa] = useState(false);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const valori = titoloCartella(album === "guida" ? "" : album.nome);

  return <dialog ref={ref} className={s.gestione} aria-labelledby="titolo-gestione"
    onCancel={(event) => { event.preventDefault(); if (!attesa) chiudi(); }}
    onClick={(event) => { if (!attesa && event.target === ref.current) chiudi(); }}>
    <div>
      <h2 id="titolo-gestione">{album === "guida" ? "Carica nuove foto" : "Modifica cartella"}</h2>
      <button className={s.chiudiGestione} aria-label="Chiudi" disabled={attesa} onClick={chiudi}>×</button>
      {album === "guida" ? <>
        <p>Raccogli le foto in una cartella con il nome dell’album e, se vuoi, l’anno. Per esempio <strong>Venezia 2026</strong>.</p>
        <p>Su Drive apri <strong>Shooting</strong> per un servizio fotografico o <strong>Progetto</strong> per una realizzazione. Trascina lì la cartella intera.</p>
        <small>Le foto compariranno in archivio dopo l’elaborazione.</small>
        <a className={s.bottone} data-tono="pieno" href={foto} target="_blank" rel="noopener noreferrer">Apri NUOVE su Drive ↗</a>
      </> : <form onSubmit={async (event) => {
        event.preventDefault();
        if (attesa) return;
        const dati = new FormData(event.currentTarget);
        const input = { origine: album, titolo: String(dati.get("nome")), anno: String(dati.get("anno")),
          categoria: dati.get("categoria") as Album["categoria"] };
        const nuova = destinazione(input);
        if (!nuova) return setErrore("Inserisci il nome senza anno e usa il campo Anno per la data.");
        setAttesa(true);
        try {
          const messaggio = await salva(input);
          if (messaggio) setErrore(messaggio);
          else fatto(nuova);
        } catch { setErrore("Salvataggio non riuscito. Riprova."); }
        finally { setAttesa(false); }
      }}>
        <label className={s.campo}>Nome
          <input className={s.selezione} name="nome" required maxLength={200} defaultValue={valori.titolo} />
        </label>
        <label className={s.campo}>Anno (facoltativo)
          <input className={s.selezione} name="anno" inputMode="numeric" pattern="(19|20)[0-9]{2}" maxLength={4} placeholder="2026" defaultValue={valori.anno} />
        </label>
        <label className={s.campo}>Categoria
          <select className={s.selezione} name="categoria" defaultValue={album.categoria}>
            <option value="Shooting">Shooting</option><option value="Progetto">Progetti</option>
          </select>
        </label>
        <small>Le modifiche valgono per tutto l’album nell’app. I file su Drive restano invariati.</small>
        {errore && <p role="alert">{errore}</p>}
        <button className={s.bottone} data-tono="pieno" disabled={attesa}>{attesa ? "Salvataggio…" : "Salva"}</button>
      </form>}
    </div>
  </dialog>;
}
