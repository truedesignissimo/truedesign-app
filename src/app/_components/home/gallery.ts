const features: Record<string, [string,string]> = {
  "analisi-competitor":["Segui i marchi che ti interessano e confronta le novità.", "hero/true-pond"],
  "archivio-ai":["Ritrova uno scatto partendo dal prodotto o dal colore.", "hero/true-lisa-sea"],
  "archivio-pc":["Consulta la scheda di ogni computer del team.", "sale-riunioni/sala-3"],
  "configuratore-3d":["Esplora forme e finiture da ogni angolazione.", "hero/true-showroom"],
  "prenotazione-sale-riunioni":["Trova una sala libera e prenotala per il tuo prossimo incontro.", "sale-riunioni/sala-1"],
  "true-generatore-offerte":["Dai prodotti al preventivo, prepara la tua proposta per il cliente.", "sale-riunioni/sala-4"],
  "true-sondaggio-iconici":["Scegli i dieci prodotti che raccontano meglio True.", "hero/true-sunset"],
  "true-tetris-pallet":["Disponi le scatole in 3D e scopri come sfruttare lo spazio sul pallet.", "sale-riunioni/sala-2"],
};

export function editorial(name:string, url:string, description?:string|null) {
  const [first,...rest] = name.trim().split(/\s+/);
  const entry = features[url.split(/[?#]/)[0].replace(/^\/apps\//,"").replace(/\/$/,"")];
  return {first, last:rest.join(" "), copy:entry?.[0] ?? description,
    image:entry ? "/Assets/"+entry[1]+".jpg" : undefined};
}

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
