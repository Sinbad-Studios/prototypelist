'use client';
import { Fragment, useMemo, useState } from 'react';
import { GENDERS, fmtDuration } from '@/lib/stats';

export type TesterRow = {
  id: string; name: string; email: string; phone: string; age: number; gender: string; country: string;
  consent_version: string; created_at: string;
  games: { slug: string; title: string; sessions: number; seconds: number; max_level: number | null; last_played: string }[];
  seconds: number; sessions: number; last_played: string | null;
  favorites: string[];
  ratings: { title: string; stars: number; suggestion: string | null }[];
  bugs: number;
};

type SortKey = 'name' | 'age' | 'country' | 'created_at' | 'seconds' | 'games' | 'last_played' | 'favorites' | 'ratings' | 'bugs';
const COLS: { key: SortKey; label: string; left?: boolean }[] = [
  { key: 'name', label: 'Tester', left: true },
  { key: 'age', label: 'Age' },
  { key: 'country', label: 'Country', left: true },
  { key: 'created_at', label: 'Joined' },
  { key: 'seconds', label: 'Playtime' },
  { key: 'games', label: 'Games' },
  { key: 'last_played', label: 'Last played' },
  { key: 'favorites', label: 'Favorites' },
  { key: 'ratings', label: 'Ratings' },
  { key: 'bugs', label: 'Bugs' },
];

const genderLabel = (g: string) => (GENDERS as readonly { key: string; label: string }[]).find((x) => x.key === g)?.label ?? g;
const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString() : '–');

function value(r: TesterRow, k: SortKey): string | number {
  switch (k) {
    case 'games': return r.games.length;
    case 'favorites': return r.favorites.length;
    case 'ratings': return r.ratings.length;
    case 'last_played': return r.last_played ?? '';
    case 'name': return r.name.toLowerCase();
    default: return r[k];
  }
}

export function TestersPanel({ rows }: { rows: TesterRow[] }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: 'seconds', asc: false });
  const [open, setOpen] = useState<string | null>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle ? rows.filter((r) => `${r.name} ${r.email} ${r.country}`.toLowerCase().includes(needle)) : rows;
    const dir = sort.asc ? 1 : -1;
    return [...list].sort((a, b) => {
      const x = value(a, sort.key), y = value(b, sort.key);
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [rows, q, sort]);

  const totals = useMemo(() => ({
    seconds: rows.reduce((n, r) => n + r.seconds, 0),
    active: rows.filter((r) => r.sessions > 0).length,
  }), [rows]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, asc: !s.asc } : { key, asc: key === 'name' || key === 'country' }));

  return (
    <>
      <div className="tiles">
        <div className="tile"><div className="k">Registered testers</div><div className="v">{rows.length}</div></div>
        <div className="tile"><div className="k">Have played</div><div className="v">{totals.active}</div></div>
        <div className="tile"><div className="k">Total playtime</div><div className="v">{fmtDuration(totals.seconds)}</div></div>
      </div>

      <section className="panel" aria-labelledby="t-h">
        <h2 id="t-h">All testers</h2>
        <p className="sub">Click a tester for their per-game playtime, favorites, ratings and contact details.</p>
        <div className="controls">
          <label>Search
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or country" />
          </label>
          <span className="muted">{shown.length} shown</span>
        </div>
        <div className="scroll">
          <table className="testers">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} className={c.left ? 'l' : undefined}
                    aria-sort={sort.key === c.key ? (sort.asc ? 'ascending' : 'descending') : undefined}>
                    <button type="button" onClick={() => toggleSort(c.key)}>{c.label}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <Fragment key={r.id}>
                  <tr className="game" tabIndex={0} aria-expanded={open === r.id}
                    onClick={() => setOpen(open === r.id ? null : r.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(open === r.id ? null : r.id); } }}>
                    <td className="l"><span className="name">{r.name}</span><div className="muted small">{r.email}</div></td>
                    <td>{r.age}</td>
                    <td className="l">{r.country}</td>
                    <td>{fmtDate(r.created_at)}</td>
                    <td>{r.seconds ? fmtDuration(r.seconds) : '–'}</td>
                    <td>{r.games.length}</td>
                    <td>{fmtDate(r.last_played)}</td>
                    <td>{r.favorites.length}</td>
                    <td>{r.ratings.length}</td>
                    <td>{r.bugs}</td>
                  </tr>
                  {open === r.id && (
                    <tr className="expand">
                      <td colSpan={COLS.length} className="l">
                        <TesterDetail r={r} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <p className="muted">No testers match.</p>}
      </section>
    </>
  );
}

function TesterDetail({ r }: { r: TesterRow }) {
  return (
    <div className="tester-detail">
      <div>
        <h3>Profile</h3>
        <dl>
          <dt>Email</dt><dd>{r.email}</dd>
          <dt>Phone</dt><dd>{r.phone}</dd>
          <dt>Age</dt><dd>{r.age}</dd>
          <dt>Gender</dt><dd>{genderLabel(r.gender)}</dd>
          <dt>Country</dt><dd>{r.country}</dd>
          <dt>Consent</dt><dd>{r.consent_version}</dd>
          <dt>Joined</dt><dd>{new Date(r.created_at).toLocaleString()}</dd>
          <dt>Sessions</dt><dd>{r.sessions}</dd>
          <dt>Bug reports</dt><dd>{r.bugs}</dd>
        </dl>
      </div>
      <div>
        <h3>Playtime by game</h3>
        {r.games.length ? (
          <table>
            <thead><tr><th className="l">Game</th><th>Time</th><th>Sessions</th><th>Max level</th><th>Last played</th></tr></thead>
            <tbody>
              {r.games.map((g) => (
                <tr key={g.slug}>
                  <td className="l">{g.title}</td><td>{fmtDuration(g.seconds)}</td><td>{g.sessions}</td>
                  <td>{g.max_level ?? '–'}</td><td>{fmtDate(g.last_played)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Hasn&apos;t played yet.</p>}
      </div>
      <div>
        <h3>Favorites ({r.favorites.length})</h3>
        {r.favorites.length ? <p>{r.favorites.join(', ')}</p> : <p className="muted">None.</p>}
        <h3>Ratings ({r.ratings.length})</h3>
        {r.ratings.length ? (
          <ul className="plain">
            {r.ratings.map((x) => (
              <li key={x.title} className="sugg">
                <strong>{x.title}</strong>{' '}
                <span className="stars" aria-label={`${x.stars} stars`}>{'★'.repeat(x.stars)}{'☆'.repeat(5 - x.stars)}</span>
                {x.suggestion && <div>{x.suggestion}</div>}
              </li>
            ))}
          </ul>
        ) : <p className="muted">None.</p>}
      </div>
    </div>
  );
}
