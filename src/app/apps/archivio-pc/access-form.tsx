'use client';
import { useActionState } from 'react';
import { unlockArchive } from './access-actions';
import styles from './access.module.css';

export function AccessForm() {
  const [error, action, pending] = useActionState(unlockArchive, '');
  return <main className={styles.main}>
    <div className={styles.panel}>
      <h1>Archivio PC</h1>
      <form action={action}>
        <label htmlFor="archive-password">Inserisci password</label>
        <input id="archive-password" name="password" type="password" autoComplete="current-password" required maxLength={1024} />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={pending}>{pending ? 'Accesso…' : 'Accedi'}</button>
      </form>
    </div>
  </main>;
}
