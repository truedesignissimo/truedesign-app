"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AppIcon from "../app-icon";
import { getAppDisplayName, getAppIconKey } from "../app-icon-model";
import { appTone } from "./gallery";

type GalleryApp = { id:string; name:string; url:string };
import s from "./gallery.module.css";

gsap.registerPlugin(ScrollTrigger);
const pad = (n: number) => String(n).padStart(2, "0");

export default function AppsGallery({ apps }: { apps: GalleryApp[] }) {
  const section = useRef<HTMLElement>(null);
  const driver = useRef<ScrollTrigger | null>(null);
  const [index, setIndex] = useState(0);
  const count = apps.length;
  const active = Math.min(index, count - 1);

  useLayoutEffect(() => {
    if (count < 2) return;
    const root = section.current!;
    const sync = (t: ScrollTrigger) => setIndex(Math.min(count - 1, Math.floor(t.progress * count)));
    const trigger = ScrollTrigger.create({
      trigger: root, start: "top top", end: () => "+=" + (root.offsetHeight - root.firstElementChild!.clientHeight),
      invalidateOnRefresh: true, onUpdate: sync, onRefresh: sync,
    });
    driver.current = trigger;
    sync(trigger);
    return () => { trigger.kill(); driver.current = null; };
  }, [count]);

  useLayoutEffect(() => {
    const button = section.current?.querySelector<HTMLButtonElement>('button[aria-pressed=true]');
    const rail = button?.parentElement;
    if (button && rail) rail.scrollTop = button.offsetTop - (rail.clientHeight - button.offsetHeight) / 2;
  }, [active]);

  function select(i: number) {
    const t = driver.current;
    if (t) t.scroll(t.start + (t.end - t.start) * (i + .5) / count);
    setIndex(i);
  }

  if (!count) return null;
  const title = getAppDisplayName(apps[active].name, apps[active].url);
  return (
    <section ref={section} id="accesso" aria-label="Le tue app" className={s.gallery}
      style={{height: count === 1 ? "100svh" : (100 + 55 * count) + "svh"}}>
      <div className={s.stage} style={{ backgroundColor:appTone(apps[active].url) }}>
        <nav className={s.rail} aria-label="Seleziona applicazione">
          {apps.map((app,i) => {
            const name = getAppDisplayName(app.name, app.url);
            return <button key={app.id} type="button" aria-label={name} title={name}
              aria-pressed={i === active} onClick={() => select(i)}>
              {getAppIconKey(app.url) ? <AppIcon compact url={app.url}/> : pad(i+1)}
            </button>;
          })}
        </nav>
        <div className={s.counter}>Le tue app<span>{pad(active+1)} / {pad(count)}</span></div>
        <h2 className={s.caption} aria-live="polite">
          <a href={apps[active].url}>
            <span key={apps[active].id} data-long={title.length > 18}>{title}</span>
            <small aria-hidden="true">{title} ↗</small>
          </a>
        </h2>
      </div>
    </section>
  );
}
