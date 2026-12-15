import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import Brand from "./_components/brand";
import HomeLogin from "./_components/home-login";
import HomeHeader from "./_components/home/HomeHeader";
import HeroReveal from "./_components/home/HeroReveal";
import AppsGallery, { GalleryProgress } from "./_components/home/AppsGallery";
import s from "./_components/home/home.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await admin.from("profiles").select("is_admin, approval_status").eq("id", user.id).maybeSingle()
    : { data: null };

  let workspaceApps: Array<{ id: string; name: string; url: string; display_order?: number | null }> = [];
  if (user && profile?.approval_status === "approved") {
    if (profile.is_admin) {
      const { data } = await admin
        .from("apps")
        .select("id, name, description, visibility, url, display_order")
        .eq("is_active", true)
        .not("url", "is", null)
        .order("display_order", { ascending: true })
        .order("name", { ascending: true });
      workspaceApps = (data ?? []).filter((app): app is typeof app & { url: string } => Boolean(app.url));
    } else {
      const { data } = await admin
        .from("user_apps")
        .select("apps(id, name, description, visibility, url, is_active, display_order)")
        .eq("user_id", user.id);
      workspaceApps = (data ?? [])
        .map((row: any) => row.apps)
        .filter((app: any) => app?.is_active && app?.url)
        .sort((first: any, second: any) =>
          (first.display_order ?? 0) - (second.display_order ?? 0) || first.name.localeCompare(second.name, "it")
        );
    }
  }

  const approved = user && profile?.approval_status === "approved";
  return (
    <main className={s.page}>
      <HomeHeader signedIn={Boolean(user)} admin={Boolean(user && profile?.is_admin)} />
      <HeroReveal />
      <section id="accesso" data-gallery="" className={s.workspace} aria-labelledby="workspace-title">
        <div className={s.copy}>
          <p>Le tue app</p>
          <h2 id="workspace-title">
            {approved ? <>Il tuo spazio<br/>è pronto.</> : <>Ideas,<br/>made real.</>}
          </h2>
          {approved ? <>
            <span>Usa subito le app.</span>
            <GalleryProgress count={workspaceApps.length} />
          </> : !user && <a href="/login">Accedi <span aria-hidden="true">↗</span></a>}
        </div>
        <div className={s.content}>
          {approved ? workspaceApps.length
            ? <AppsGallery apps={workspaceApps} />
            : <p>Le app assegnate compariranno qui.</p>
            : <HomeLogin isAuthenticated={Boolean(user)} />}
        </div>
      </section>
      <footer className="home-footer">
        <Brand />
        <p>Extraordinary. Everyday.</p>
      </footer>
    </main>
  );
}
