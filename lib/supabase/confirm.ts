import 'server-only';
import type { EmailOtpType } from '@supabase/supabase-js';
import { getSupabaseServer } from './server';

/** A same-site path from a `next` param, or the fallback. Blocks //host and /\host (open redirects). */
export function safeNext(raw: string | null, fallback: string): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\') ? raw : fallback;
}

/**
 * Finishes a Supabase redirect (OAuth, signup confirmation, email change, password reset):
 * the PKCE `?code=` form or a token-hash template (`?token_hash=&type=`).
 * Returns null on success, or an error code (from the provider when it sent one).
 */
export async function completeAuthRedirect(params: URLSearchParams): Promise<string | null> {
  const providerError = params.get('error_code') ?? params.get('error');
  if (providerError) return providerError;

  const sb = await getSupabaseServer();
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const type = params.get('type') as EmailOtpType | null;

  if (code) return (await sb.auth.exchangeCodeForSession(code)).error?.code ?? null;
  if (tokenHash && type) return (await sb.auth.verifyOtp({ type, token_hash: tokenHash })).error?.code ?? null;
  return 'missing_code';
}
