import { useEffect, useRef, useState } from "react";
import { inizialeMaiuscola } from "./domain/formato";
import { COLORI } from "./domain/colori";
import s from "./archivio-ai.module.css";

function Campione({ nome }: { nome: string }) {
  if (!nome) return <>Tutti</>;
  return <>
    <span aria-hidden="true" className={s.pallino} style={{ background: COLORI[nome] ?? "transparent" }} />
    {inizialeMaiuscola(nome)}
  </>;
}

export function FiltroColore({ valori, valore, cambia }: {
  valori: string[]; valore: string; cambia: (nome: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const pulsante = useRef<HTMLButtonElement>(null);
  const [aperto, apri] = useState(false);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) apri(false);
    };
    document.addEventListener("pointerdown", fuori);
    return () => document.removeEventListener("pointerdown", fuori);
  }, [aperto]);

  return <div ref={box} className={s.campoColori} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) apri(false);
  }} onKeyDown={e => {
    if (e.key === "Escape" && aperto) { apri(false); pulsante.current?.focus(); }
  }}>
    <span className={s.campoEtichetta} id="titolo-colore">Colore</span>
    <button ref={pulsante} type="button" className={s.selezione} aria-expanded={aperto}
      aria-labelledby="titolo-colore valore-colore" onClick={() => apri(!aperto)}>
      <span id="valore-colore"><Campione nome={valore} /></span>
    </button>
    {aperto && <div className={s.palette} role="group" aria-label="Filtra per colore">
      {Array.from(new Set(["", ...valori, valore])).map(nome =>
        <button type="button" key={nome} aria-pressed={valore === nome} onClick={() => {
          cambia(nome); apri(false); pulsante.current?.focus();
        }}><Campione nome={nome} /></button>)}
    </div>}
  </div>;
}

export function ModificaColori({ valori, salva }: {
  valori: string[]; salva?: (nomi: string[]) => Promise<string>;
}) {
  const [scelti, scegli] = useState<string[] | null>(null);
  const [errore, segnala] = useState("");
  const [attesa, attendi] = useState(false);
  return <section className={s.editorColori} aria-label="Colori della foto">
    {scelti && salva ? <>
      <div className={s.grigliaColori}>
        {Object.keys(COLORI).map(nome =>
          <button type="button" key={nome} disabled={attesa} aria-pressed={scelti.includes(nome)}
            onClick={() => scegli(scelti.includes(nome) ? scelti.filter(n => n !== nome) : [...scelti, nome])}>
            <Campione nome={nome} />
          </button>)}
      </div>
      {errore && <p role="alert">{errore}</p>}
      <div className={s.azioni}>
        <button type="button" className={s.bottone} data-tono="pieno" disabled={attesa} onClick={async () => {
          attendi(true);
          try {
            const problema = await salva(scelti);
            if (problema) segnala(problema);
            else scegli(null);
          } catch { segnala("Colori non salvati. Riprova."); }
          finally { attendi(false); }
        }}>{attesa ? "Salvataggio…" : "Salva colori"}</button>
        <button type="button" className={s.bottoneTesto} disabled={attesa} onClick={() => scegli(null)}>Annulla</button>
      </div>
    </> : <>
      <div className={s.etichette}>{valori.map(nome =>
        <span key={nome} className={s.etichetta}><Campione nome={nome} /></span>)}</div>
      {salva && <button type="button" className={s.bottoneTesto} onClick={() => {
        segnala(""); scegli(valori);
      }}>Modifica colori</button>}
    </>}
  </section>;
}
