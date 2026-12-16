import { titoloCartella } from "./cartelle";

export type Album = { categoria: "Shooting" | "Progetto"; nome: string; localita?: string; annoManuale?: string; scatto?: string };
export type Modifica = { origine: Album; categoria: Album["categoria"]; titolo: string; anno: string; localita: string };

export function destinazione(input: Modifica): Album | undefined {
  const categoriaValida = (c: unknown) => c === "Shooting" || c === "Progetto";
  if (!categoriaValida(input?.origine?.categoria) || !categoriaValida(input.categoria)
    || typeof input.origine.nome !== "string" || !input.origine.nome.trim()
    || typeof input.titolo !== "string" || typeof input.anno !== "string") return;
  if ((typeof input.localita !== "string" || input.localita.length > 120 || /[\r\n]/.test(input.localita))) return;
  const titolo = input.titolo.trim();
  if (!titolo || titolo.length > 200 || /[\r\n]/.test(titolo)
    || titoloCartella(titolo).anno || !/^(?:19\d\d|20\d\d)?$/.test(input.anno)) return;
  const prima = titoloCartella(input.origine.nome);
  // L’anno manuale è separato dalla chiave storica della cartella.
  const nome = prima.titolo === titolo
    ? input.origine.nome : [titolo, prima.anno].filter(Boolean).join(" ");
  return { nome, categoria: input.categoria };
}
