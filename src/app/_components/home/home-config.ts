export type Tone = "light" | "dark";
export const home = {
  image: "/Assets/hero/true-sunset.jpg",
  heroTone: "auto" as Tone | "auto",
  desktop: 250, mobile: 150, reveal: .35, exit: .7,
  zoom: 1.15, drift: 5, ease: "power2.inOut",
};

export function scrollGeometry(mobile: boolean) {
  const duration = mobile ? home.mobile : home.desktop;
  return { duration, overlap: Math.round(duration * (1 - home.exit)) };
}

export function imageTone(data: Uint8ClampedArray): Tone {
  let darkPixels = 0;
  for (let i=0; i<data.length; i+=4) {
    const light = .2126 * data[i] + .7152 * data[i+1] + .0722 * data[i+2];
    if (light < .55 * 255) darkPixels++;
  }
  // Only use dark type if the left side is consistently bright.
  return darkPixels < data.length / 4 * .1 ? "light" : "dark";
}
