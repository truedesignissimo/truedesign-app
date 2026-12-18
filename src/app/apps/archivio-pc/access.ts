export async function checkArchiveAccess(
  accountId: string | undefined, token: string | undefined,
  getUser: (token: string) => Promise<{ id: string } | null>,
): Promise<boolean> {
  if (!accountId || !token || token.length > 8192) return false;
  try { return (await getUser(token))?.id === accountId; } catch { return false; }
}

export async function authenticateArchive(
  email: string | undefined, accountId: string | undefined, password: string,
  signIn: (email: string, password: string) => Promise<{ userId: string; token: string } | null>,
): Promise<string | null> {
  if (!email || !accountId || !password || password.length > 1024) return null;
  try {
    const result = await signIn(email, password);
    return result?.userId === accountId && result.token ? result.token : null;
  } catch { return null; }
}
export function canUsePersonalArchive(
  profile: { approval_status: string; is_admin: boolean } | null,
  app: { is_active: boolean } | null,
  assigned: boolean,
): boolean {
  return Boolean(app?.is_active && profile?.approval_status === 'approved' && (profile.is_admin || assigned));
}
