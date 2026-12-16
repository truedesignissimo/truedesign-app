import { expect, it } from "vitest";
import { destinazione, type Modifica } from "./modifica";

const input: Modifica = {
  origine: { categoria: "Shooting", nome: "Campo di Volo – 2025" },
  titolo: "Campo di Volo", anno: "2025", localita: "", categoria: "Progetto",
};

it("conserva il nome originale quando si cambia solo categoria", () => {
  expect(destinazione(input)).toEqual({ categoria: "Progetto", nome: input.origine.nome });
});

it("mantiene la chiave storica quando si imposta o azzera l’anno manuale", () => {
  expect(destinazione({ ...input, anno: "2026" })?.nome).toBe(input.origine.nome);
  expect(destinazione({ ...input, anno: "" })?.nome).toBe(input.origine.nome);
});

it("rifiuta nomi vuoti, anni doppi, anni incompleti e categorie non gestite", () => {
  for (const dati of [{ localita: "x".repeat(121) }, { titolo: " " }, { titolo: "Campo 2025" }, { anno: "20" },
    { categoria: "Still-life" }, { origine: { nome: "", categoria: "Progetto" } }]) {
    expect(destinazione({ ...input, ...dati } as Modifica)).toBeUndefined();
  }
});
