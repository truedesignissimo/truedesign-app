import { modificaTag, importaScatto, cambiaColori, modificaCartella } from "./data/modifica";
import { cartellePerAccount } from "./data/cartelle-drive";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { ArchivioAi } from "./archivio-ai";

export const metadata: Metadata = {
  title: "Archivio immagini",
  description: "Le foto degli shooting True Design: cerca, guarda e scarica.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Tutti gli utenti approvati cercano e scaricano le foto visibili.
// Chi ha il flag `is_admin` vede in più l'area di revisione e la gestione delle cartelle.
export default async function ArchivioAiPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profilo } = await supabase
    .from("profiles")
    .select("is_admin, approval_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profilo?.approval_status === "pending" || profilo?.approval_status === "rejected") redirect("/in-attesa");
  if (profilo?.approval_status !== "approved") redirect("/accesso-negato?motivo=app");

  const originaliDallApp = Boolean(process.env.ARCHIVIO_AI_ORIGINALI_URL?.trim() && process.env.ARCHIVIO_AI_SECRET?.trim());

  return <ArchivioAi
    tagAction={profilo.is_admin ? modificaTag : undefined}
    scattoAction={profilo.is_admin && originaliDallApp ? importaScatto : undefined}
    coloriAction={profilo.is_admin ? cambiaColori : undefined} salvaAction={profilo.is_admin ? modificaCartella : undefined} drive={profilo.is_admin ? cartellePerAccount(user.email) : undefined} ruolo={profilo.is_admin ? "admin" : "utente"} originaliDallApp={originaliDallApp} />;
}
