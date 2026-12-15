import Image from "next/image";
import { accessLabel, editorial } from "./gallery";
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
  const name = getAppDisplayName(app.name, app.url);
  const {first,last,copy,image} = editorial(name,app.url,app.description);
  const src = app.preview || image;
  return (
    <a className={styles.card} href={app.url}>
      <h3 aria-label={name}>
        <span>{first}</span>
        <span className={styles.media} aria-hidden="true">
          {src && <Image src={src} alt="" fill sizes="(max-width: 767px) 100vw, 40vw"
            onError={(event) => { event.currentTarget.hidden = true; }} />}
        </span>
        <span>{last}</span>
      </h3>
      {copy && <p>{copy}</p>}
      <div className={styles.meta}>{access}<span aria-hidden="true">↗</span></div>
    </a>
  );
}
