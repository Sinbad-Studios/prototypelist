'use server';
import { revalidatePath } from 'next/cache';
import type { User } from '@supabase/supabase-js';
import { eachUser, getSupabaseAdmin, isAdminUser } from '@/lib/supabase/admin';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';

export type FormState = { error?: string; ok?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const MIN_PASSWORD = 8;

async function guard() {
  if ((await checkAdmin()).kind !== 'admin') return { error: 'Not authorized.' } as const;
  const admin = getSupabaseAdmin();
  if (!admin) return { error: 'SUPABASE_SECRET_KEY is not set on the server.' } as const;
  return { admin } as const;
}

/** Grant admin to an email: promotes an existing account, or creates one. */
export async function addAdmin(_prev: FormState, form: FormData): Promise<FormState> {
  const g = await guard();
  if ('error' in g) return { error: g.error };
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!EMAIL_RE.test(email)) return { error: 'Enter a valid email address.' };
  if (password && password.length < MIN_PASSWORD) return { error: `Temporary password must be at least ${MIN_PASSWORD} characters.` };

  let existing: User | undefined;
  await eachUser(g.admin, (u) => { if (u.email?.toLowerCase() === email) { existing = u; return true; } });

  if (existing) {
    if (isAdminUser(existing)) return { error: `${email} is already an admin.` };
    const { error } = await g.admin.auth.admin.updateUserById(existing.id, {
      app_metadata: { role: 'admin' },
      ...(password ? { password } : {}),
    });
    if (error) return { error: error.message };
    revalidatePath('/admin/users');
    return { ok: `${email} already had an account and is now an admin.${password ? ' Their password was set to the temporary one.' : ''}` };
  }

  const { error } = await g.admin.auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: { role: 'admin' },
    ...(password ? { password } : {}),
  });
  if (error) return { error: error.message };
  revalidatePath('/admin/users');
  return {
    ok: password
      ? `Added ${email}. Send them the temporary password and ask them to change it after signing in.`
      : `Added ${email}. They can set a password with “Forgot password?” on the sign-in page.`,
  };
}

/** Revoke admin. The account stays; access ends when their session token refreshes. */
export async function removeAdmin(userId: string): Promise<FormState> {
  const g = await guard();
  if ('error' in g) return { error: g.error };
  const { data: me } = await (await getSupabaseServer()).auth.getClaims();
  if (me?.claims.sub === userId) return { error: 'You can’t remove your own admin access.' };
  // null deletes the key from app_metadata.
  const { error } = await g.admin.auth.admin.updateUserById(userId, { app_metadata: { role: null } });
  if (error) return { error: error.message };
  revalidatePath('/admin/users');
  return { ok: 'Admin access removed.' };
}
