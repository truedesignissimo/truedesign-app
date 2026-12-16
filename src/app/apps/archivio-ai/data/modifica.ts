"use server";

import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { modificheTag, type Tag } from "../domain/tag";
import { leggiScatto } from "../domain/scatto";
import { rispondiOriginale } from "../domain/originale";
import { coloriValidi } from "../domain/colori";
import { destinazione, type Modifica } from "../domain/modifica";

export async function modificaCartella(input: Modifica) {
  const nuova = destinazione(input);
  if (!nuova) return "Controlla nome, anno e categoria.";
  const accesso = await verificaAdmin();
  if (accesso) return accesso;

  const origine = input.origine;
  const stessa = origine.nome === nuova.nome && origine.categoria === nuova.categoria;
  const metadati = { anno_album: input.anno ? Number(input.anno) : null, localita_album: input.localita?.trim() || null };
  const db = createAdminClient();
  const errore = "Salvataggio non riuscito. Riprova.";
  const arrivo = { tipologia_shooting: nuova.categoria, nome_shooting: nuova.nome };
  const partenza = { tipologia_shooting: origine.categoria, nome_shooting: origine.nome };
  const foto = () => db.from("archivio_immagini");
  const copertine = () => db.from("archivio_copertine");
  const chiave = { categoria: origine.categoria, cartella: origine.nome };
  if (stessa) {
    const { error, count } = await foto().update(metadati, { count: "exact" }).match(partenza);
    return error || !count ? errore : "";
  }
  const [duplicato, copertina] = await Promise.all([
    foto().select("id").match(arrivo).limit(1),
    copertine().select("immagine_id").match(chiave).maybeSingle(),
  ]);
  if (duplicato.error || copertina.error) return errore;
  if (duplicato.data.length) return "Esiste già una cartella con questo nome e anno nella categoria scelta.";

  // La copertina è visibile solo quando la foto appartiene alla destinazione.
  if (copertina.data) {
    const { error } = await copertine().upsert({
      categoria: nuova.categoria, cartella: nuova.nome, immagine_id: copertina.data.immagine_id,
    });
    if (error) return errore;
  }
  const { error, count } = await foto().update({ ...arrivo, ...metadati }, { count: "exact" }).match(partenza);
  if (error) return errore;
  if (!count) return "La cartella è cambiata. Ricarica la pagina.";
  if (copertina.data) await copertine().delete().match({ ...chiave, immagine_id: copertina.data.immagine_id });
  return "";
}


async function verificaAdmin() {
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return "Accedi di nuovo.";
  const { data } = await client.from("profiles").select("is_admin, approval_status").eq("id", user.id).maybeSingle();
  if (!data?.is_admin || data.approval_status !== "approved") return "Accesso riservato agli amministratori.";
}

export async function cambiaColori(id: number, colori: string[]) {
  if (!Number.isSafeInteger(id) || id < 1 || !coloriValidi(colori)) return "Selezione non valida.";
  const accesso = await verificaAdmin();
  if (accesso) return accesso;
  const { error, count } = await createAdminClient().from("archivio_immagini")
    .update({ colori }, { count: "exact" }).eq("id", id);
  return error || count !== 1 ? "Colori non salvati. Riprova." : "";
}

export async function modificaTag(ids: number[], tag: Tag) {
  const accesso = await verificaAdmin();
  if (accesso) return accesso;
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length ||
      ids.some(id => !Number.isSafeInteger(id) || id < 1)) return "Seleziona da 1 a 500 foto.";
  const client = await createClient();
  const catalogo = tag?.prodotto ? await client.rpc("archivio_ai_prodotti") : null;
  if (catalogo?.error) return "Catalogo non disponibile.";
  const patch = modificheTag(tag, (catalogo?.data ?? []).map((p: { concept: string; collection: string }) =>
    ({ prodotto: p.concept, collezione: p.collection })));
  if (!patch) return "Controlla i valori selezionati.";
  if (tag.prodotto) {
    const { data: { user } } = await client.auth.getUser();
    if (!user) return "Accedi di nuovo.";
    patch.revisionato_da = user.id;
    patch.revisionato_at = new Date().toISOString();
  }
  const db = createAdminClient();
  const { error, count } = await db.from("archivio_immagini").update(patch, { count: "exact" }).in("id", ids);
  if (error) return "Modifiche non salvate. Riprova.";
  return count === ids.length ? "" : `Aggiornate ${count ?? 0} foto su ${ids.length}. Ricarica l’archivio.`;
}

// Una richiesta per originale, avviata esplicitamente dall’amministratore.
export async function importaScatto(id: number) {
  if (!Number.isSafeInteger(id) || id < 1 || await verificaAdmin()) return "errore";
  const db = createAdminClient();
  const { data } = await db.from("archivio_immagini").select("id_drive,nome_file,data_scatto").eq("id", id).maybeSingle();
  if (!data) return "errore";
  if (data.data_scatto) return "presente";
  const risposta = await rispondiOriginale(data.id_drive, {
    servizioUrl: process.env.ARCHIVIO_AI_ORIGINALI_URL,
    segreto: process.env.ARCHIVIO_AI_SECRET,
    trovaImmagine: async () => ({ idDrive: data.id_drive, nomeFile: data.nome_file }),
    fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(25000) }),
  });
  if (!risposta.ok || !risposta.body) return "errore";
  const data_scatto = await leggiScatto(risposta.body);
  if (!data_scatto) return "assente";
  const { error } = await db.from("archivio_immagini").update({ data_scatto }).eq("id", id).is("data_scatto", null);
  return error ? "errore" : "letta";
}
