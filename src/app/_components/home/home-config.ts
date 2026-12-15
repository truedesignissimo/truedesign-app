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
  let total = 0;
  for (let i=0; i<data.length; i+=4) {
    total += .2126 * data[i] + .7152 * data[i+1] + .0722 * data[i+2];
  }
  return total / (data.length / 4 * 255) > .55 ? "light" : "dark";
}
