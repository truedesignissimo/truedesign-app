import { expect, test } from "vitest";
import { accessLabel, editorial } from "./gallery";

test("editorial copy keeps the real app title and handles new apps", () => {
  expect(editorial("Tetris Pallet", "/apps/true-tetris-pallet").copy).toContain("scatole");
  expect(editorial("App Nuova", "/apps/new", "Prova")).toMatchObject({
    first:"App", last:"Nuova", copy:"Prova"
  });
  expect(editorial("Unica", "/apps/unica").last).toBe("");
});

test("uses existing access values and omits unknown labels", () => {
  expect(["pubblica", "cliente", "interno", null, "other"].map(accessLabel))
    .toEqual(["Pubblica", "Clienti", "Team True", undefined, undefined]);
});
