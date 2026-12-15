import { useState } from "react";
import { home, imageTone, type Tone } from "./home-config";

export function useHeroTone(heroTone: Tone | "auto" = home.heroTone) {
  const [tone, setTone] = useState<Tone>("dark");
  function sample(image: HTMLImageElement) {
    if (heroTone !== "auto") return;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 36;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(image, 0, 0, 64, 36);
      setTone(imageTone(ctx.getImageData(13, 11, 38, 14).data));
    } catch { setTone("dark"); }
  }
  return { tone: heroTone === "auto" ? tone : heroTone, sample };
}
