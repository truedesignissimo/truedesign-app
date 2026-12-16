import { coloriValidi } from "./colori";
import type { ProdottoAddestrato } from "../data/tipi";

export type Tag = {
  prodotto?: string;
  colori?: string[];
  tipologie?: string[];
  ambiente?: string;
};

export function modificheTag(tag: Tag, prodotti: ProdottoAddestrato[]) {
  if (!tag || typeof tag !== "object") return null;
  const patch: Record<string, string | number | string[]> = {};
  if (tag.prodotto !== undefined) {
    const prodotto = prodotti.find(p => p.prodotto === tag.prodotto);
    if (!prodotto) return null;
    patch.prodotto_principale = prodotto.prodotto;
    patch.collezione_principale = prodotto.collezione;
    patch.accuratezza_principale = 1;
  }
  if (tag.colori !== undefined) {
    if (!coloriValidi(tag.colori) || !tag.colori.length) return null;
    patch.colori = tag.colori;
  }
  if (tag.tipologie !== undefined) {
    if (!Array.isArray(tag.tipologie) || !tag.tipologie.length || tag.tipologie.length > 40 ||
        !tag.tipologie.every(v => typeof v === "string" && v.trim() && v.length <= 60)) return null;
    patch.tipologie = [...new Set(tag.tipologie)];
  }
  if (tag.ambiente !== undefined) {
    if (!["Indoor", "Outdoor", "Altro"].includes(tag.ambiente)) return null;
    patch.contesto = tag.ambiente;
  }
  return Object.keys(patch).length ? patch : null;
}
