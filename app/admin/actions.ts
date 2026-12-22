'use server';
import { revalidatePath } from 'next/cache';
import { STATUSES, type GameStatus } from '@/lib/config';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';

export async function setGameStatus(slug: string, status: GameStatus, note: string): Promise<{ error?: string }> {
  if (!STATUSES.some((s) => s.key === status)) return { error: 'Unknown status.' };
  if ((await checkAdmin()).kind !== 'admin') return { error: 'Not authorized.' };
  const sb = await getSupabaseServer();
  // RLS also enforces admin-only updates; the trigger logs the change.
  const { data, error } = await sb.from('games')
    .update({ status, status_note: note.trim() || null }).eq('slug', slug).select('slug');
  if (error) return { error: error.message };
  if (!data?.length) return { error: 'Game not found in the database. Add it to the games table first.' };
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath(`/play/${slug}`);
  return {};
}

/** A comment with no status change: logged in the status history at the game's current status. */
export async function addGameComment(slug: string, note: string): Promise<{ error?: string }> {
  const text = note.trim();
  if (!text) return { error: 'Write a comment first.' };
  if ((await checkAdmin()).kind !== 'admin') return { error: 'Not authorized.' };
  const sb = await getSupabaseServer();
  const { data: game, error: readError } = await sb.from('games').select('status').eq('slug', slug).maybeSingle();
  if (readError) return { error: readError.message };
  if (!game) return { error: 'Game not found in the database. Add it to the games table first.' };
  // RLS lets admins insert history rows; from = to marks it as a comment.
  const { error } = await sb.from('game_status_changes')
    .insert({ game_slug: slug, from_status: game.status, to_status: game.status, note: text });
  if (error) return { error: error.message };
  revalidatePath('/admin');
  revalidatePath(`/play/${slug}`);
  return {};
}

export async function setTopGame(slug: string, top: boolean): Promise<{ error?: string }> {
  if ((await checkAdmin()).kind !== 'admin') return { error: 'Not authorized.' };
  const sb = await getSupabaseServer();
  const { data, error } = await sb.from('games').update({ top }).eq('slug', slug).select('slug');
  if (error) return { error: error.message };
  if (!data?.length) return { error: 'Game not found in the database. Add it to the games table first.' };
  revalidatePath('/admin');
  revalidatePath('/');
  return {};
}

export async function signOut() {
  const sb = await getSupabaseServer();
  await sb.auth.signOut();
  revalidatePath('/admin');
}
