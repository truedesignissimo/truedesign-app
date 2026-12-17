"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { home, scrollGeometry } from "./home-config";
import { useHeroTone } from "./useHeroTone";
import s from "./home.module.css";

const desktop = scrollGeometry(false);
const mobile = scrollGeometry(true);

export default function HeroReveal() {
  const ref = useRef<HTMLElement>(null);
  const { tone, sample } = useHeroTone();
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = ref.current!;
    const header = root.parentElement!.querySelector("header")!;
    const access = document.getElementById("accesso")!;
    const media = gsap.matchMedia();
    media.add({ reduced:"(prefers-reduced-motion: reduce)", motion:"(prefers-reduced-motion: no-preference)" }, ctx => {
      const reduced = ctx.conditions!.reduced;
      const frame = root.firstElementChild!;
      const end = () => root.offsetHeight - frame.clientHeight;
      function updateHeader() {
        header.toggleAttribute("data-guest", access.hasAttribute("data-guest") && access.getBoundingClientRect().top <= header.offsetHeight / 2);
        const overApps = access.hasAttribute('data-gallery') && access.getBoundingClientRect().top <= header.offsetHeight / 2;
        header.toggleAttribute("data-workspace", overApps);
        header.dataset.tone = overApps ? "light" : "dark";
      }
      ScrollTrigger.create({ start:0, end:"max", onUpdate:updateHeader, onRefresh:updateHeader });
      updateHeader();
      if (reduced) return;
      const lenis = new Lenis({ autoRaf:false, lerp:.16, anchors:true });
      const tick = (seconds:number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      const photo = root.querySelector("img");
      const heading = root.querySelector("h1");
      const portal = root.querySelector<HTMLElement>("[data-portal]")!;
      const letter = portal.querySelector("b")!;
      // Enter through the right stroke of the o, not its hollow centre.
      const origin = () => `${letter.offsetLeft + letter.offsetWidth * .9}px ${letter.offsetTop + letter.offsetHeight * .56}px`;
      gsap.timeline({
        scrollTrigger:{ trigger:root, start:"top top", end:()=>"+="+end(), scrub:true, invalidateOnRefresh:true },
        defaults:{ ease:home.ease }
      })
        .to(root.querySelector("a"), { autoAlpha:0, duration:.025 }, 0)
        .set(portal, { transformOrigin:origin }, 0)
        .to(portal, { scale:24, duration:home.reveal, ease:"power3.in" }, 0)
        .to(root.querySelector("[data-mask]"), { opacity:0, duration:home.reveal * .38 }, home.reveal * .62)
        .set(root.querySelector("[data-mask]"), { visibility:"hidden" }, home.reveal)
        .fromTo(heading, { y:32 }, { opacity:1, y:0, duration:.15, ease:"power3.out" }, home.reveal * .92)
        .fromTo(photo, { scale:home.zoom }, { scale:1, duration:home.reveal }, 0)
        .to(photo, { yPercent:-home.drift, duration:home.exit-home.reveal }, home.reveal)
        .to(heading, { yPercent:-35, opacity:0, duration:1-home.exit }, home.exit);
      return () => { gsap.ticker.remove(tick); lenis.destroy(); };
    }, root);
    return () => media.revert();
  }, [tone]);

  return <section ref={ref} className={s.hero} data-tone={tone} style={{
    "--travel":desktop.duration+"svh", "--overlap":desktop.overlap+"svh",
    "--short":mobile.duration+"svh", "--smallOverlap":mobile.overlap+"svh"
  } as CSSProperties}>
    <div className={s.frame}>
      <div className={s.photo}>
        <Image src={home.image} alt="" fill priority sizes="100vw" style={{ objectFit:"cover" }}
          onLoad={event=>sample(event.currentTarget)} />
      </div>
      <div data-mask="" aria-hidden="true" className={s.mask}>
        <span data-portal="">Extra<b>o</b>rdinary.<br/>Everyday.</span>
      </div>
      <h1 className={s.title}>
        <span data-claim="">truedesign.app
          <span className={s.payoff} lang="en">Smart tools. Extraordinary work.</span>
        </span>
      </h1>
      <a className={s.cue} href="#accesso">Scorri <span aria-hidden="true">↓</span></a>
    </div>
  </section>;
}
