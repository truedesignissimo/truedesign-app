"use server";

import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { coloriValidi } from "../domain/colori";
import { destinazione, type Modifica } from "../domain/modifica";

export async function modificaCartella(input: Modifica) {
  const nuova = destinazione(input);
  if (!nuova) return "Controlla nome, anno e categoria.";
  const accesso = await verificaAdmin();
  if (accesso) return accesso;

  const origine = input.origine;
  if (origine.nome === nuova.nome && origine.categoria === nuova.categoria) return "";
  const db = createAdminClient();
  const errore = "Salvataggio non riuscito. Riprova.";
  const arrivo = { tipologia_shooting: nuova.categoria, nome_shooting: nuova.nome };
  const partenza = { tipologia_shooting: origine.categoria, nome_shooting: origine.nome };
  const foto = () => db.from("archivio_immagini");
  const copertine = () => db.from("archivio_copertine");
  const chiave = { categoria: origine.categoria, cartella: origine.nome };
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
  const { error, count } = await foto().update(arrivo, { count: "exact" }).match(partenza);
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
