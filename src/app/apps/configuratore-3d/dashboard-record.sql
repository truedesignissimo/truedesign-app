-- Catalog record only: no schema changes. Run with platform administration access.
do $$
begin
  update public.apps
  set name = 'Configuratore 3D',
      description = 'Configura Linea e componi Millepiedi in pianta e in 3D.',
      visibility = 'pubblica', is_active = true
  where url = '/apps/configuratore-3d';
  if not found then
    insert into public.apps (name, description, url, visibility, is_active)
    values ('Configuratore 3D',
      'Configura Linea e componi Millepiedi in pianta e in 3D.',
      '/apps/configuratore-3d', 'pubblica', true);
  end if;
end $$;
