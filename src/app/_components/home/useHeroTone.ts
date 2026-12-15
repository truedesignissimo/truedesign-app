import { useEffect, useState } from "react";
import { home, imageTone, type Tone } from "./home-config";

export function useHeroTone(heroTone: Tone | "auto" = home.heroTone) {
  const [tone, setTone] = useState<Tone>("dark");
  const [image, sample] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!image) return;
    if (heroTone !== "auto") return;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 36;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    function measure() {
      if (!image || !ctx || !image.clientWidth || !image.clientHeight) return;
      // Match the visible object-fit: cover crop, including portrait screens.
      const scale = Math.max(image.clientWidth/image.naturalWidth,image.clientHeight/image.naturalHeight);
      const w = image.clientWidth / scale;
      const h = image.clientHeight / scale;
      try {
        ctx.drawImage(image,(image.naturalWidth-w)/2,(image.naturalHeight-h)/2,w,h,0,0,64,36);
        setTone(imageTone(ctx.getImageData(2, 9, image.clientWidth < 768 ? 40 : 29, 10).data));
      } catch { setTone("dark"); }
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(image);
    return () => observer.disconnect();
  }, [image, heroTone]);
  return { tone: heroTone === "auto" ? tone : heroTone, sample };
}
