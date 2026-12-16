"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AppCard, { type GalleryApp } from "./AppCard";
import styles from "./gallery.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function AppsGallery({ apps }: { apps: GalleryApp[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = ref.current;
    const section = track?.closest<HTMLElement>("[data-gallery]");
    if (!track || !section || !apps.length) return;

    const cards = Array.from(track.querySelectorAll("a"));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      cards.forEach(card => {
        gsap.fromTo(card, {"--open":0}, {"--open":1, ease:"power2.inOut",
          scrollTrigger:{trigger:card,start:"top 98%",end:"top 55%",scrub:true}
        });
      });
    });
    return () => media.revert();
  }, [apps]);

  return (
    <div className={styles.viewport}>
      <div className={styles.grid} ref={ref}>
        {apps.map(app => <AppCard key={app.id} app={app} />)}
      </div>
    </div>
  );
}
