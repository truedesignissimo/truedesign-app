import 'server-only';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { checkArchiveAccess } from './access';

export const ARCHIVE_COOKIE = '__Host-pc-archive';
export function authClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
export async function hasArchiveAccess() {
  const token = (await cookies()).get(ARCHIVE_COOKIE)?.value;
  return checkArchiveAccess(process.env.PC_ARCHIVE_AUTH_USER_ID, token, async (jwt) => {
    const { data, error } = await authClient().auth.getUser(jwt);
    return error ? null : data.user;
  });
}
