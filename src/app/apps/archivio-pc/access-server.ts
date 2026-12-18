import 'server-only';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { checkArchiveAccess } from './access';
import { createClient as createWorkspaceClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { canUsePersonalArchive } from './access';

export const ARCHIVE_COOKIE = '__Host-pc-archive';
export function authClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
export async function hasArchiveAccess() {
  const workspace = await createWorkspaceClient();
  const { data: { user }, error } = await workspace.auth.getUser();
  if (!error && user && user.id !== process.env.PC_ARCHIVE_AUTH_USER_ID) {
    const admin = createAdminClient();
    const [{ data: profile }, { data: app }] = await Promise.all([
      admin.from('profiles').select('is_admin, approval_status').eq('id', user.id).maybeSingle(),
      admin.from('apps').select('id, is_active').eq('url', '/apps/archivio-pc').maybeSingle(),
    ]);
    if (profile?.approval_status === 'approved' && app?.is_active) {
      if (canUsePersonalArchive(profile, app, false)) return true;
      const { data: assignment, error: assignmentError } = await admin.from('user_apps')
        .select('user_id').eq('user_id', user.id).eq('app_id', app.id).maybeSingle();
      if (!assignmentError && canUsePersonalArchive(profile, app, Boolean(assignment))) return true;
    }
  }
  const token = (await cookies()).get(ARCHIVE_COOKIE)?.value;
  return checkArchiveAccess(process.env.PC_ARCHIVE_AUTH_USER_ID, token, async (jwt) => {
    const { data, error } = await authClient().auth.getUser(jwt);
    return error ? null : data.user;
  });
}
