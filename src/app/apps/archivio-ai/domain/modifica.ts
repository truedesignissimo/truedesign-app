import { titoloCartella } from "./cartelle";

export type Album = { categoria: "Shooting" | "Progetto"; nome: string };
export type Modifica = { origine: Album; categoria: Album["categoria"]; titolo: string; anno: string };

export function destinazione(input: Modifica): Album | undefined {
  const categoriaValida = (c: unknown) => c === "Shooting" || c === "Progetto";
  if (!categoriaValida(input?.origine?.categoria) || !categoriaValida(input.categoria)
    || typeof input.origine.nome !== "string" || !input.origine.nome.trim()
    || typeof input.titolo !== "string" || typeof input.anno !== "string") return;
  const titolo = input.titolo.trim();
  if (!titolo || titolo.length > 200 || /[\r\n]/.test(titolo)
    || titoloCartella(titolo).anno || !/^(?:19\d\d|20\d\d)?$/.test(input.anno)) return;
  const prima = titoloCartella(input.origine.nome);
  const nome = prima.titolo === titolo && prima.anno === input.anno
    ? input.origine.nome : [titolo, input.anno].filter(Boolean).join(" ");
  return { nome, categoria: input.categoria };
}
