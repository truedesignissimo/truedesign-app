import { describe, expect, it, vi } from 'vitest';
import { checkArchiveAccess, authenticateArchive, canUsePersonalArchive } from './access';

describe('archive access', () => {
  it('allows only approved assigned users or approved administrators to skip the shared password', () => {
    const profile = { approval_status: 'approved', is_admin: false };
    const active = { is_active: true };
    expect(canUsePersonalArchive(profile, active, true)).toBe(true);
    expect(canUsePersonalArchive(profile, active, false)).toBe(false);
    expect(canUsePersonalArchive({ ...profile, is_admin: true }, active, false)).toBe(true);
    expect(canUsePersonalArchive({ ...profile, approval_status: 'pending', is_admin: true }, active, true)).toBe(false);
    expect(canUsePersonalArchive(profile, { is_active: false }, true)).toBe(false);
    expect(canUsePersonalArchive(null, active, true)).toBe(false);
  });
  it('fails closed without configuration or a token', async () => {
    const getUser = vi.fn();
    expect(await checkArchiveAccess('', undefined, getUser)).toBe(false);
    expect(await checkArchiveAccess('id', undefined, getUser)).toBe(false);
    expect(getUser).not.toHaveBeenCalled();
  });
  it('accepts only a valid session for the dedicated account', async () => {
    expect(await checkArchiveAccess('id', 'jwt', async () => ({ id: 'id' }))).toBe(true);
    expect(await checkArchiveAccess('id', 'jwt', async () => ({ id: 'other' }))).toBe(false);
    expect(await checkArchiveAccess('id', 'jwt', async () => null)).toBe(false);
  });
  it('does not issue access for another account or missing configuration', async () => {
    const signIn = vi.fn(async () => ({ userId: 'other', token: 'jwt' }));
    expect(await authenticateArchive('', 'id', 'password', signIn)).toBeNull();
    expect(await authenticateArchive('a@b.c', 'id', 'password', signIn)).toBeNull();
    expect(await authenticateArchive('a@b.c', 'id', 'password', async () => ({ userId: 'id', token: 'jwt' }))).toBe('jwt');
  });
});
