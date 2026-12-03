-- Catalog record only: no schema changes. Run with platform administration access.
do $$
begin
  update public.apps
  set name = 'Configuratore 3D',
      description = 'Configura Linea in 3D: composizione, finiture, PDF quotato e modelli 3DM/GLB.',
      visibility = 'pubblica', is_active = true
  where url = '/apps/configuratore-3d';
  if not found then
    insert into public.apps (name, description, url, visibility, is_active)
    values ('Configuratore 3D',
      'Configura Linea in 3D: composizione, finiture, PDF quotato e modelli 3DM/GLB.',
      '/apps/configuratore-3d', 'pubblica', true);
  end if;
end $$;
