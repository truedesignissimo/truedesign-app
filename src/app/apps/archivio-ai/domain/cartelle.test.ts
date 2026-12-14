import { describe, expect, it } from "vitest";
import { ordinaGruppi, titoloCartella } from "./cartelle";

describe("Titoli e ordinamento delle cartelle", () => {
  it("separa solo l’anno finale dal titolo", () => {
    expect(titoloCartella("Crocevia Bologna 2026")).toEqual({ titolo: "Crocevia Bologna", anno: "2026" });
    expect(titoloCartella("Ceggia – 2018")).toEqual({ titolo: "Ceggia", anno: "2018" });
    expect(titoloCartella("Studio 2020 Milano").anno).toBe("");
    expect(titoloCartella("2024").titolo).toBe("2024");
  });

  it("ordina per anno lasciando in fondo gli shooting senza data", () => {
    const gruppi = ["Aeroporto", "Ceggia 2018", "Bologna 2026"].map((nome) => ({ nome, totale: 1, copertina: null }));
    expect(ordinaGruppi(gruppi, "recenti")).toEqual([gruppi[2], gruppi[1], gruppi[0]]);
    expect(ordinaGruppi(gruppi, "precedenti")).toEqual([gruppi[1], gruppi[2], gruppi[0]]);
    expect(ordinaGruppi(gruppi, "nome")).toEqual([gruppi[0], gruppi[2], gruppi[1]]);
    expect(ordinaGruppi(gruppi, "nome-desc")).toEqual([gruppi[1], gruppi[2], gruppi[0]]);
  });
});
