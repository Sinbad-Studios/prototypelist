'use server';
import { revalidatePath } from 'next/cache';
import type { BugStatus } from '@/lib/bugs';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';

export async function setBugStatus(id: number, status: BugStatus): Promise<{ error?: string }> {
  if (status !== 'open' && status !== 'resolved') return { error: 'Unknown status.' };
  if ((await checkAdmin()).kind !== 'admin') return { error: 'Not authorized.' };
  const sb = await getSupabaseServer();
  // RLS also limits updates to admins.
  const { data, error } = await sb.from('bug_reports')
    .update({ status, resolved_at: status === 'resolved' ? new Date().toISOString() : null })
    .eq('id', id).select('id');
  if (error) return { error: error.message };
  if (!data?.length) return { error: 'Report not found.' };
  revalidatePath('/admin/bugs');
  revalidatePath('/admin/testers');
  return {};
}
