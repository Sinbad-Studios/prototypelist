'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { bugCategoryLabel, type BugStatus } from '@/lib/bugs';
import { setBugStatus } from './actions';

export type BugRow = {
  id: number; game_slug: string; game_title: string; category: string; description: string;
  level: number | null; progress: string | null; user_agent: string | null; viewport: string | null;
  status: BugStatus; created_at: string; reporter: string;
};

/** Short device summary from a user agent: "iPhone · Safari", "Mac · Chrome". */
function device(ua: string | null, viewport: string | null) {
  if (!ua) return viewport ?? '';
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '';
  const br = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari' : '';
  return [os, br, viewport].filter(Boolean).join(' · ');
}

export function BugsPanel({ bugs, game, status, counts, games }: {
  bugs: BugRow[]; game: string; status: 'open' | 'resolved' | 'all';
  counts: Record<string, number>; games: { slug: string; title: string }[];
}) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');

  const go = (next: { game?: string; status?: string }) => {
    const p = new URLSearchParams();
    const g = next.game ?? game;
    const s = next.status ?? status;
    if (g) p.set('game', g);
    if (s !== 'open') p.set('status', s);
    router.push(p.size ? `${path}?${p}` : path);
  };

  const change = (id: number, to: BugStatus) => start(async () => {
    setError('');
    const res = await setBugStatus(id, to);
    if (res.error) setError(res.error);
    else router.refresh();
  });

  const totalOpen = Object.values(counts).reduce((a, b) => a + b, 0);
  const withBugs = games.filter((g) => counts[g.slug]).sort((a, b) => counts[b.slug] - counts[a.slug]);

  return (
    <>
      <section className="panel" aria-labelledby="bf-h">
        <h2 id="bf-h">Filter</h2>
        <p className="sub">{totalOpen} open report{totalOpen === 1 ? '' : 's'} across {withBugs.length} game{withBugs.length === 1 ? '' : 's'}.</p>
        <div className="controls">
          <label>Game
            <select value={game} onChange={(e) => go({ game: e.target.value })}>
              <option value="">All games</option>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>{g.title}{counts[g.slug] ? ` (${counts[g.slug]} open)` : ''}</option>
              ))}
            </select>
          </label>
          <label>Status
            <select value={status} onChange={(e) => go({ status: e.target.value })}>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
              <option value="all">All</option>
            </select>
          </label>
        </div>
        {!game && withBugs.length > 0 && (
          <div className="chips">
            {withBugs.map((g) => (
              <button key={g.slug} type="button" className="btn" onClick={() => go({ game: g.slug })}>
                {g.title} <span className="flag">{counts[g.slug]}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="bl-h">
        <h2 id="bl-h">{bugs.length} report{bugs.length === 1 ? '' : 's'}</h2>
        <p className="error" role="alert">{error}</p>
        {bugs.length ? (
          <div className="scroll">
            <table className="bugs">
              <thead>
                <tr>
                  <th>Reported</th><th className="l">Game</th><th className="l">Problem</th>
                  <th className="l">Where</th><th className="l">Reporter</th><th className="l">Device</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bugs.map((b) => (
                  <tr key={b.id} className={b.status}>
                    <td className="l nowrap">{new Date(b.created_at).toLocaleString()}</td>
                    <td className="l">
                      <button type="button" className="link" onClick={() => go({ game: b.game_slug })}>{b.game_title}</button>
                    </td>
                    <td className="l desc">
                      <span className="cat">{bugCategoryLabel(b.category)}</span>
                      <div>{b.description}</div>
                    </td>
                    <td className="l">{b.progress ?? (b.level != null ? `level ${b.level}` : '–')}</td>
                    <td className="l">{b.reporter}</td>
                    <td className="l muted" title={b.user_agent ?? ''}>{device(b.user_agent, b.viewport)}</td>
                    <td>
                      <button type="button" className="btn" disabled={pending}
                        onClick={() => change(b.id, b.status === 'open' ? 'resolved' : 'open')}>
                        {b.status === 'open' ? 'Resolve' : 'Reopen'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="muted">No reports match this filter.</p>}
      </section>
    </>
  );
}
