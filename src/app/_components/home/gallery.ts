// Screen interpretations of True CMF 2025 and 2026, not print specifications.
const tones = new Map([
  ["archivio-ai", "#864736"], // Sierra
  ["archivio-pc", "#354435"], // Kombu Green
  ["configuratore-3d", "#214861"], // Poseidon
  ["true-generatore-offerte", "#642f39"], // Bread & Butter, wine
  ["true-tetris-pallet", "#555e43"], // Chive
  ["true-sondaggio-iconici", "#934136"], // Burnt Henna
  ["prenotazione-sale-riunioni", "#45302a"], // Chocodeep
  ["analisi-competitor", "#68574b"], // Pine Bark
]);

export function appTone(url:string) {
  return tones.get(url.split(/[?#]/)[0].replace(/^\/apps\//,"").replace(/\/$/,"")) ?? "#302515";
}
