import { expect, it } from "vitest";
import { coloriValidi } from "./colori";

it("accetta più colori e consente di rimuoverli", () => {
  expect(coloriValidi(["blu", "multicolore"])).toBe(true);
  expect(coloriValidi([])).toBe(true);
});

it("rifiuta duplicati e valori estranei alla palette", () => {
  for (const colori of [null, "rosso", ["rosso", "rosso"], ["constructor"], ["inesistente"], [0]]) {
    expect(coloriValidi(colori)).toBe(false);
  }
});
