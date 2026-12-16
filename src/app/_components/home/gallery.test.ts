import { expect, test } from "vitest";
import { appTone } from "./gallery";

test("CMF tones follow the app even with a query or trailing slash", () => {
  expect(appTone("/apps/configuratore-3d/?lang=en")).toBe("#214861");
  expect(appTone("/apps/unknown")).toBe("#302515");
});

test("white type has at least 4.5:1 contrast on every background", () => {
  for (const slug of ["archivio-ai","archivio-pc","configuratore-3d","true-generatore-offerte",
    "true-tetris-pallet","true-sondaggio-iconici","prenotazione-sale-riunioni","analisi-competitor"]) {
    const rgb = appTone("/apps/"+slug).slice(1).match(/../g)!.map(x=>parseInt(x,16)/255);
    const [r,g,b] = rgb.map(x=>x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
    expect(1.05/(.05+.2126*r+.7152*g+.0722*b)).toBeGreaterThanOrEqual(4.5);
  }
});
