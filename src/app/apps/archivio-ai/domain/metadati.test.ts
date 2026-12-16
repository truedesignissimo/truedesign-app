import { expect, it } from "vitest";
import { dataScatto, leggiScatto } from "./scatto";
import { modificheTag } from "./tag";
import { infoGruppo } from "./cartelle";

function jpeg(le: boolean, data = "2020:02:29 23:59:58") {
  const b = new Uint8Array(76);
  b.set([255,216,255,225,0,72,69,120,105,102,0,0]);
  const v = new DataView(b.buffer, 12);
  v.setUint16(0, le ? 0x4949 : 0x4d4d);
  v.setUint16(2, 42, le);
  v.setUint32(4, 8, le);
  function campo(p: number, tag: number, tipo: number, n: number, offset: number) {
    v.setUint16(p, 1, le);
    v.setUint16(p+2, tag, le);
    v.setUint16(p+4, tipo, le);
    v.setUint32(p+6, n, le);
    v.setUint32(p+10, offset, le);
  }
  campo(8, 0x8769, 4, 1, 26);
  campo(26, 0x9003, 2, 20, 44);
  b.set(new TextEncoder().encode(data), 56);
  return b;
}

it.each([true, false])("legge DateTimeOriginal senza cambiare fuso, little endian %s", async le => {
  const b = jpeg(le);
  const stream = new ReadableStream<Uint8Array>({start(c) {
    c.enqueue(b.slice(0, 60));
    c.enqueue(b.slice(60));
    c.close();
  }});
  expect(await leggiScatto(stream)).toBe("2020-02-29T23:59:58");
});
it("ignora date impossibili, file troncati e date di digitalizzazione", () => {
  expect(dataScatto(jpeg(true, "2021:02:29 23:59:58"))).toBeNull();
  const b = jpeg(true);
  expect(dataScatto(b.slice(0, 70))).toBeNull();
  b[40] = 4;
  expect(dataScatto(b)).toBeNull();
});
it("dà precedenza all’anno manuale e poi allo scatto", () => {
  const g = {nome:"Este 2025", totale:1, copertina:null, scatto:"2020-02-29T23:59:58"};
  expect(infoGruppo(g).anno).toBe("2020");
  expect(infoGruppo({...g, annoManuale:"2026"}).anno).toBe("2026");
});
it("modifica solo i tag scelti e controlla il catalogo", () => {
  expect(modificheTag({ambiente:"Indoor"}, [])).toEqual({contesto:"Indoor"});
  expect(modificheTag({prodotto:"Wing"}, [])).toBeNull();
  expect(modificheTag({prodotto:"Wing"}, [{prodotto:"Wing", collezione:"Wing"}]))
    .toMatchObject({prodotto_principale:"Wing", collezione_principale:"Wing"});
  expect(modificheTag({tipologie:[]}, [])).toBeNull();
});
