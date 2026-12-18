import AppIcon from "../_components/app-icon";
import { getAppDisplayName, getAppIconKey } from "../_components/app-icon-model";
import { appTone } from "../_components/home/gallery";
import styles from "./app-dock.module.css";
import type { CSSProperties } from "react";

type DockApp = { id: string; name: string; url: string | null; description?: string | null };

const descriptions: Record<string, string> = {
  "/apps/archivio-ai": "Cerca e scarica le immagini dei prodotti True.",
  "/apps/archivio-pc": "Consulta computer, dotazioni e caratteristiche tecniche.",
  "/apps/configuratore-3d": "Componi i prodotti e visualizza le finiture in 3D.",
  "/apps/true-generatore-offerte": "Crea preventivi e offerte commerciali.",
  "/apps/true-tetris-pallet": "Ottimizza la disposizione delle scatole sui pallet.",
  "/apps/true-sondaggio-iconici": "Scegli i prodotti iconici di True Design.",
  "/apps/prenotazione-sale-riunioni": "Verifica le disponibilità e prenota una sala.",
  "/apps/analisi-competitor": "Segui le aziende e le novità del settore.",
};

export default function AppDock({ apps }: { apps: DockApp[] }) {
  return (
    <ul className={styles.dock} aria-label="Le tue app">
      {apps.map(app => {
        const title = getAppDisplayName(app.name, app.url);
        const content = <>
          <span className={styles.symbol} aria-hidden="true">
            {getAppIconKey(app.url) ? <AppIcon compact url={app.url} /> :
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="7" y="7" width="14" height="14" rx="3"/><rect x="27" y="7" width="14" height="14" rx="3"/>
                <rect x="7" y="27" width="14" height="14" rx="3"/><rect x="27" y="27" width="14" height="14" rx="3"/>
              </svg>}
          </span>
          <h2>{title}</h2>
          <p>{descriptions[app.url ?? ""] ?? (app.description?.trim() || "Strumento digitale del workspace True.")}</p>
        </>;
        return <li key={app.id} className={styles.item} style={{ "--app-tone": appTone(app.url ?? "") } as CSSProperties}>
          {app.url ? <a href={app.url} className={styles.link}>{content}</a> :
            <div className={styles.link} aria-disabled="true">{content}</div>}
        </li>;
      })}
    </ul>
  );
}
