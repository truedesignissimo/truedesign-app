import { expect, it } from "vitest";
import { destinazione, type Modifica } from "./modifica";

const input: Modifica = {
  origine: { categoria: "Shooting", nome: "Campo di Volo – 2025" },
  titolo: "Campo di Volo", anno: "2025", categoria: "Progetto",
};

it("conserva il nome originale quando si cambia solo categoria", () => {
  expect(destinazione(input)).toEqual({ categoria: "Progetto", nome: input.origine.nome });
});

it("consente di sostituire o eliminare l’anno", () => {
  expect(destinazione({ ...input, titolo: " Venezia ", anno: "2026" })?.nome).toBe("Venezia 2026");
  expect(destinazione({ ...input, anno: "" })?.nome).toBe("Campo di Volo");
});

it("rifiuta nomi vuoti, anni doppi, anni incompleti e categorie non gestite", () => {
  for (const dati of [{ titolo: " " }, { titolo: "Campo 2025" }, { anno: "20" },
    { categoria: "Still-life" }, { origine: { nome: "", categoria: "Progetto" } }]) {
    expect(destinazione({ ...input, ...dati } as Modifica)).toBeUndefined();
  }
});
