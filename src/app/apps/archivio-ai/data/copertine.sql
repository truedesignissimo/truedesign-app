-- Eseguire una volta in Supabase. Il nome vuoto indica la categoria intera.
begin;
create table if not exists public.archivio_copertine (
  categoria text not null check (categoria in ('Shooting','Progetto','Still-life')),
  cartella text not null default '',
  immagine_id bigint not null references public.archivio_immagini(id) on delete cascade,
  primary key (categoria, cartella)
);
alter table public.archivio_copertine enable row level security;
revoke all on public.archivio_copertine from public, anon, authenticated;
grant select, insert, update on public.archivio_copertine to authenticated;

drop policy if exists lettura on public.archivio_copertine;
create policy lettura on public.archivio_copertine for select to authenticated
using (public.is_current_user_admin() or exists (
  select 1 from public.archivio_immagini i
  where i.id = immagine_id and i.visibile and i.tipologia_shooting = categoria
    and (cartella = '' or cartella = i.nome_shooting)
));

drop policy if exists gestione on public.archivio_copertine;
create policy gestione on public.archivio_copertine for all to authenticated
using (public.is_current_user_admin())
with check (public.is_current_user_admin() and exists (
  select 1 from public.archivio_immagini i
  where i.id = immagine_id and i.visibile and i.tipologia_shooting = categoria
    and (cartella = '' or cartella = i.nome_shooting)
    and coalesce(nullif(i.anteprima_path,''), nullif(i.miniatura_path,'')) is not null
));
commit;
