'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { setGameStatus } from '@/app/admin/actions';
import { STATUSES, type GameStatus } from '@/lib/config';

/** Status dropdown under a tile on the internal list. Saves through the dashboard's action (admin-checked, logged). */
export function StatusPicker({ slug, title, status }: { slug: string; title: string; status: GameStatus }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [error, setError] = useState('');
  const [pending, start] = useTransition();

  function change(next: GameStatus) {
    const before = value;
    setValue(next); setError('');
    start(async () => {
      const res = await setGameStatus(slug, next, '');
      if (res.error) { setValue(before); setError(res.error); return; }
      router.refresh();   // the tile moves to its new tab
    });
  }

  return (
    <div className="app-status">
      <select className={`status-select ${value}`} value={value} disabled={pending} aria-label={`Status of ${title}`}
        onChange={(e) => change(e.target.value as GameStatus)}>
        {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.short}</option>)}
      </select>
      {pending && <span className="status-saving">Saving…</span>}
      {error && <p className="status-error" role="alert">{error}</p>}
    </div>
  );
}
