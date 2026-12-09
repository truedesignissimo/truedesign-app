'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { authenticateArchive } from './access';
import { ARCHIVE_COOKIE, authClient } from './access-server';

export async function unlockArchive(_previous: string, form: FormData): Promise<string> {
  const password = form.get('password');
  if (typeof password !== 'string') return 'Accesso non riuscito.';
  const token = await authenticateArchive(process.env.PC_ARCHIVE_AUTH_EMAIL, process.env.PC_ARCHIVE_AUTH_USER_ID, password,
    async (email, value) => {
      const { data, error } = await authClient().auth.signInWithPassword({ email, password: value });
      if (error || !data.user || !data.session) return null;
      return { userId: data.user.id, token: data.session.access_token };
    });
  if (!token) return 'Accesso non riuscito. Controlla la password e riprova.';
  (await cookies()).set(ARCHIVE_COOKIE, token, { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 3600 });
  redirect('/apps/archivio-pc');
}
