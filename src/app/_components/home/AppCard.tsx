import Image from "next/image";
import { accessLabel } from "./gallery";
import { getAppDisplayName } from "../app-icon-model";
import styles from "./gallery.module.css";

export type GalleryApp = {
  id: string;
  name: string;
  url: string;
  description?: string | null;
  visibility?: string | null;
  preview?: string | null;
};

export default function AppCard({ app }: { app: GalleryApp }) {
  const access = accessLabel(app.visibility);
  return (
    <a className={styles.card} href={app.url}>
      {app.preview && (
        <span className={styles.media}>
          <Image src={app.preview} alt="" fill sizes="(max-width: 767px) 100vw, 40vw"
            onError={(event) => { event.currentTarget.hidden = true; }} />
        </span>
      )}
      <span className={styles.arrow} aria-hidden="true">↗</span>
      {access && <span className={styles.access}>{access}</span>}
      <h3>{getAppDisplayName(app.name, app.url)}</h3>
      {app.description && <p>{app.description}</p>}
    </a>
  );
}
