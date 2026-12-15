export const COLORI: Record<string, string> = {
  beige: "#d8c6a5",
  marrone: "#7a5638",
  rosso: "#a8483c",
  bianco: "#f6f3ec",
  grigio: "#9a9a96",
  nero: "#1d1d1f",
  blu: "#3f5873",
  verde: "#5d7359",
  giallo: "#d8ad55",
  rosa: "#d9a9a0",
  arancione: "#c9793f",
  multicolore: "conic-gradient(#b54e4b, #d8ad55, #5d7359, #3f5873, #b54e4b)",
  viola: "#6f5a7a",
};


export function coloriValidi(valori: unknown): valori is string[] {
  return Array.isArray(valori) && valori.length <= Object.keys(COLORI).length
    && new Set(valori).size === valori.length
    && valori.every(v => typeof v === "string" && Object.prototype.hasOwnProperty.call(COLORI, v));
}
