import { expect, test } from "vitest";
import { accessLabel, galleryPosition, hasTrack, editorial } from "./gallery";

test("editorial copy keeps the real app title and handles new apps", () => {
  expect(editorial("Tetris Pallet", "/apps/true-tetris-pallet").copy).toContain("scatole");
  expect(editorial("App Nuova", "/apps/new", "Prova")).toMatchObject({
    first:"App", last:"Nuova", copy:"Prova"
  });
  expect(editorial("Unica", "/apps/unica").last).toBe("");
});

test("only larger galleries get a scroll track", () => {
  expect([0, 1, 2, 3, 4].map(hasTrack)).toEqual([false, false, false, false, true]);
});

test("the nearest card is active and the line fills continuously", () => {
  expect(galleryPosition(0, 6)).toEqual({ index: 0, position: 0, fill: 1 / 6 });
  expect(galleryPosition(.5, 6)).toEqual({ index: 3, position: 2.5, fill: 3.5 / 6 });
  expect(galleryPosition(1, 6)).toEqual({ index: 5, position: 5, fill: 1 });
});

test("uses existing access values and omits unknown labels", () => {
  expect(["pubblica", "cliente", "interno", null, "other"].map(accessLabel))
    .toEqual(["Pubblica", "Clienti", "Team True", undefined, undefined]);
});
