export const categorie = [
  ["Shooting", "Shooting"],
  ["Progetto", "Progetti"],
  ["Still-life", "Still Life"],
] as const;

export type Categoria = typeof categorie[number][0];

export function categoriaDaQuery(valore: string | null) {
  return categorie.find(([id]) => id === valore)?.[0];
}

export type Gruppo = { annoManuale?: string; localita?: string; scatto?: string; nome: string; totale: number; copertina: string | null };

export type Copertina = { categoria: Categoria; cartella: string; immagine_id: number };

export function cartelleVisibili(righe: Record<string, unknown>[], scelte: Copertina[] = []) {
  return categorie.map(([id, nome]) => {
    const preferite = new Map(scelte.filter((s) => s.categoria === id).map((s) => [s.cartella, s.immagine_id]));
    const gruppi = new Map<string, Gruppo>();
    const cartella: Gruppo = { nome, totale: 0, copertina: null };
    for (const riga of righe) {
      if (riga.visibile !== true || riga.tipologia_shooting !== id) continue;
      const percorso = riga.anteprima_path || riga.miniatura_path;
      const foto = typeof percorso === "string" ? percorso : null;
      cartella.totale++;
      if (foto && (!cartella.copertina || preferite.get("") === Number(riga.id))) cartella.copertina = foto;
      const shooting = riga.nome_shooting;
      if (typeof shooting !== "string" || !shooting.trim()) continue;
      const gruppo: Gruppo = gruppi.get(shooting) ?? { nome: shooting, totale: 0, copertina: null };
      gruppo.totale++;
      if (riga.anno_album) gruppo.annoManuale = String(riga.anno_album);
      if (typeof riga.localita_album === "string" && riga.localita_album) gruppo.localita = riga.localita_album;
      if (typeof riga.data_scatto === "string" && (!gruppo.scatto || riga.data_scatto < gruppo.scatto)) {
        gruppo.scatto = riga.data_scatto;
      }
      if (foto && (!gruppo.copertina || preferite.get(shooting) === Number(riga.id))) gruppo.copertina = foto;
      gruppi.set(shooting, gruppo);
    }
    return { ...cartella, id, gruppi: [...gruppi.values()].sort((a, b) => a.nome.localeCompare(b.nome, "it", { numeric: true })) };
  });
}

export type Ordine = "nome" | "nome-desc" | "recenti" | "precedenti";

export function titoloCartella(nome: string) {
  const match = nome.match(/^(.*?)\s*(?:[-–—_·]\s*|\s+)\(?(19\d{2}|20\d{2})\)?\s*$/);
  return match && match[1].trim()
    ? { titolo: match[1].trim(), anno: match[2] }
    : { titolo: nome, anno: "" };
}

export function infoGruppo(g: Gruppo) {
  const { titolo, anno } = titoloCartella(g.nome);
  return { titolo, anno: g.annoManuale || g.scatto?.slice(0, 4) || anno, localita: g.localita || "" };
}

export function ordinaGruppi(gruppi: Gruppo[], ordine: Ordine) {
  return [...gruppi].sort((a, b) => {
    const primo = infoGruppo(a);
    const secondo = infoGruppo(b);
    if (ordine === "recenti" || ordine === "precedenti") {
      if (!primo.anno && secondo.anno) return 1;
      if (primo.anno && !secondo.anno) return -1;
      const anni = Number(primo.anno) - Number(secondo.anno);
      if (anni) return ordine === "recenti" ? -anni : anni;
      if (a.scatto && b.scatto) {
        const confronto = a.scatto.localeCompare(b.scatto);
        if (confronto) return ordine === "recenti" ? -confronto : confronto;
      } else if (a.scatto || b.scatto) return a.scatto ? -1 : 1;
    }
    const confronto = primo.titolo.localeCompare(secondo.titolo, "it", { numeric: true, sensitivity: "base" });
    return (ordine === "nome-desc" ? -confronto : confronto) || Number(secondo.anno) - Number(primo.anno);
  });
}
