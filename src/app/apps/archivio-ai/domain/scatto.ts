// EXIF DateTimeOriginal conserva l'ora locale della fotocamera. Nessuna conversione di fuso.
function leggiTiff(view: DataView): string | null {
  const ordine = view.getUint16(0);
  const le = ordine === 0x4949;
  if (!le && ordine !== 0x4d4d) return null;
  const u16 = (i: number) => view.getUint16(i, le);
  const u32 = (i: number) => view.getUint32(i, le);
  if (u16(2) !== 42) return null;
  function campo(offset: number, tag: number, tipo: number, quanti: number) {
    const n = u16(offset);
    for (let i = 0; i < n; i++) {
      const p = offset + 2 + i * 12;
      if (u16(p) === tag && u16(p + 2) === tipo && u32(p + 4) === quanti) return u32(p + 8);
    }
    return 0;
  }
  const exif = campo(u32(4), 0x8769, 4, 1);
  const p = exif && campo(exif, 0x9003, 2, 20);
  if (!p || p + 20 > view.byteLength) return null;
  const raw = new TextDecoder().decode(new Uint8Array(view.buffer, view.byteOffset + p, 19));
  const iso = raw.replace(/^(\d{4}):(\d\d):(\d\d) /, "$1-$2-$3T");
  if (!/^(19|20)\d\d-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(iso)) return null;
  const data = new Date(iso + "Z");
  return Number.isFinite(+data) && data.toISOString().startsWith(iso) ? iso : null;
}

export function dataScatto(bytes: Uint8Array): string | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  try {
    if (view.getUint16(0) !== 0xffd8) return leggiTiff(view);
    let p = 2;
    while (p + 4 <= bytes.length && bytes[p] === 255) {
      if (bytes[p + 1] === 255) { p++; continue; }
      const marker = bytes[p + 1];
      if (marker === 0xda || marker === 0xd9) break;
      const len = view.getUint16(p + 2);
      if (len < 2 || p + len + 2 > bytes.length) break;
      if (marker === 0xe1 && len >= 16 && view.getUint32(p + 4) === 0x45786966 && !view.getUint16(p + 8)) {
        return leggiTiff(new DataView(bytes.buffer, bytes.byteOffset + p + 10, len - 8));
      }
      p += 2 + len;
    }
  } catch (e) { if (!(e instanceof RangeError)) throw e; }
  return null;
}

export async function leggiScatto(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const buffer = new Uint8Array(512 * 1024);
  let n = 0;
  try {
    while (n < buffer.length) {
      const { done, value } = await reader.read();
      if (done) break;
      const parte = value.subarray(0, buffer.length - n);
      buffer.set(parte, n);
      n += parte.length;
      const data = dataScatto(buffer.subarray(0, n));
      if (data) return data;
    }
    return null;
  } finally { await reader.cancel().catch(() => undefined); }
}
