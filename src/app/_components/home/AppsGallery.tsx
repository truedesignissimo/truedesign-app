"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { galleryPosition, hasTrack } from "./gallery";
import AppCard, { type GalleryApp } from "./AppCard";
import styles from "./gallery.module.css";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");

export function GalleryProgress({ count }: { count: number }) {
  if (!hasTrack(count)) return null;
  return (
    <div className={styles.progress} aria-hidden="true">
      <span data-gallery-counter>01</span> / {pad(count)}
    </div>
  );
}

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
    if (!hasTrack(apps.length)) {
      media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(cards, {
          y: 32, opacity: 0, stagger: 0.1, duration: 0.55, ease: "power2.out",
          scrollTrigger: { trigger: track, start: "top 95%", once: true },
        });
      });
    } else {
      media.add("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", () => {
        const counter = section.querySelector("[data-gallery-counter]");
        const last = cards.length - 1;
        const distance = () => cards[last].offsetLeft - cards[0].offsetLeft;
        let active = -1;
        let travel = distance();

        function paint({ progress }: ScrollTrigger) {
          const { position, index, fill } = galleryPosition(progress, cards.length);
          track!.style.transform = `translate3d(${-progress * travel}px,0,0)`;
          section!.style.setProperty("--gallery-fill", String(fill));
          if (index !== active) {
            active = index;
            if (counter) counter.textContent = pad(index + 1);
            cards.forEach((card, i) => card.toggleAttribute("data-active", i === index));
          }
          cards.forEach((card, i) => {
            const delta = Math.min(1, Math.max(-1, position - i));
            if (i || position > 0) card.style.setProperty("--horizontal", String(1 - Math.abs(delta)));
            else card.style.removeProperty("--horizontal");
            card.style.setProperty("--parallax", `${delta * 9}%`);
          });
        }

        const trigger = ScrollTrigger.create({
          trigger: section, pin: true, start: "top top", end: () => "+=" + distance(),
          onUpdate: paint,
          onRefresh(self) {
            travel = distance();
            paint(self);
          },
        });
        paint(trigger);

        // Keyboard navigation must also bring clipped links into view.
        function reveal(event: FocusEvent) {
          const card = event.target as HTMLAnchorElement;
          const index = cards.indexOf(card);
          if (index < 0 || !card.matches(":focus-visible")) return;
          trigger.scroll(trigger.start + (trigger.end - trigger.start) * index / last);
          ScrollTrigger.update();
        }
        track.addEventListener("focusin", reveal);
        return () => {
          track.removeEventListener("focusin", reveal);
          track.style.removeProperty("transform");
          section.style.removeProperty("--gallery-fill");
          cards.forEach(card => {
            card.removeAttribute("data-active");
            card.style.removeProperty("--parallax");
            card.style.removeProperty("--horizontal");
          });
        };
      });
    }
    return () => media.revert();
  }, [apps]);

  return (
    <div className={styles.viewport}>
      <div className={hasTrack(apps.length) ? styles.track : styles.grid} ref={ref}>
        {apps.map(app => <AppCard key={app.id} app={app} />)}
      </div>
    </div>
  );
}
