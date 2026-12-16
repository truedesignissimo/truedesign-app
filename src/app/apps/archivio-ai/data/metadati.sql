-- Solo Archivio Immagini. Nessun aggiornamento degli originali o dei valori AI.
begin;
alter table public.archivio_immagini
  add column if not exists data_scatto timestamp without time zone,
  add column if not exists anno_album smallint check (anno_album between 1900 and 2099),
  add column if not exists localita_album text check (char_length(localita_album) <= 120);

-- La vista esistente contiene già search_index. Conserva ordine, permessi e RLS.
do $$
declare
  campi text;
begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.archivio_immagini_ricerca'::regclass
                 and attname = 'data_scatto' and not attisdropped) then
    select string_agg(format('a.%I', attname), ', ' order by attnum) into campi
      from pg_attribute where attrelid = 'public.archivio_immagini_ricerca'::regclass
        and attnum > 0 and not attisdropped and attname <> 'search_index';
    execute format($view$
      create or replace view public.archivio_immagini_ricerca with (security_invoker = true) as
      select %s,
        lower(concat_ws(' ', coalesce(a.collezione_top, '') || ' -',
          array_to_string(a.tipologie, ' '), a.contesto, a.descrizione_breve,
          array_to_string(a.colori, ' '))) as search_index, a.data_scatto
      from public.archivio_immagini a
    $view$, campi);
  end if;
end $$;
notify pgrst, 'reload schema';
commit;
