-- Catalog record only: no schema changes. Run with platform administration access.
do $$
begin
  update public.apps
  set name = 'Configuratore 3D',
      description = 'Configura Linea in 3D: moduli, finiture indipendenti, fianchi condivisi e riepilogo PDF.',
      visibility = 'interno', is_active = true
  where url = '/apps/configuratore-3d';
  if not found then
    insert into public.apps (name, description, url, visibility, is_active)
    values ('Configuratore 3D',
      'Configura Linea in 3D: moduli, finiture indipendenti, fianchi condivisi e riepilogo PDF.',
      '/apps/configuratore-3d', 'interno', true);
  end if;
end $$;
