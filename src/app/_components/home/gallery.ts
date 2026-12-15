const labels = new Map([
  ["pubblica", "Pubblica"],
  ["cliente", "Clienti"],
  ["interno", "Team True"],
]);

export function accessLabel(visibility?: string | null) {
  return labels.get(visibility ?? "");
}

export function hasTrack(count: number) {
  return count > 3;
}

export function galleryPosition(progress: number, count: number) {
  const position = progress * (count - 1);
  return { position, index: Math.round(position), fill: (position + 1) / count };
}
