import Image from "next/image";
import { editorial } from "./gallery";
import styles from "./gallery.module.css";

export type GalleryApp = {
  id: string;
  name: string;
  url: string;
  description?: string | null;
  visibility?: string | null;
  preview?: string | null;
};

export default function AppCard({ app, active }: { app: GalleryApp; active:boolean }) {
  const src = app.preview || editorial(app.name, app.url).image || "/Assets/hero/true-pond.jpg";
  return <div className={styles.photo} data-active={active}>
    <Image src={src} alt="" fill sizes="100vw"
      onError={event => { event.currentTarget.hidden = true; }} />
  </div>;
}
