'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { STATUSES, type GameStatus } from '@/lib/config';
import {
  AGE_BUCKETS, GENDERS, LOW_SAMPLE, METRICS, pct, scores, sum,
  type DemoRow, type MetricKey, type Metrics, type QuitRow,
} from '@/lib/stats';
import { setGameStatus, setTopGame, signOut } from './actions';

export type DashboardData = {
  email: string | null;
  games: { slug: string; title: string; author: string; external: boolean; status: GameStatus; inDb: boolean; top: boolean; icon?: string }[];
  /** False until the top-games migration is applied. */
  topReady: boolean;
  demo: DemoRow[];
  quits: QuitRow[];
  uniquePlayers: number;
  /** Distinct people (by email) with at least one session. Null until the migration is applied. */
  playedPlayers: number | null;
  ratings: { game_slug: string; stars: number; suggestion: string | null; created_at: string;
    age: number | null; gender: string | null; country: string | null }[];
  history: { game_slug: string; from_status: GameStatus | null; to_status: GameStatus; note: string | null; changed_at: string }[];
  /** Players who favorited each game, by slug. Null until the migration is applied. */
  favorites: Record<string, number> | null;
};

type Row = DashboardData['games'][number] & { m: Metrics; score: number; favorites: number | null };
type SortKey = 'name' | 'score' | 'players' | 'perPlayer' | 'avgMin' | 'hours' | 'd1' | 'd7' | 'stars' | 'favorites';
type Dim = 'age' | 'gender';

const COLS: [SortKey, string][] = [
  ['score', 'Score'], ['players', 'Players'], ['perPlayer', 'Sessions / player'], ['avgMin', 'Avg session'],
  ['hours', 'Hours'], ['d1', 'D1'], ['d7', 'D7'], ['stars', 'Rating'], ['favorites', 'Favorites'],
];
const statusLabel = (s: GameStatus) => STATUSES.find((x) => x.key === s)!.short;
const fmtInt = new Intl.NumberFormat();
/** Tooltip: favorites as a share of the game's players. */
const favShare = (g: Row) => (g.favorites && g.m.players ? `${pct(g.favorites / g.m.players)} of players favorited it` : undefined);
const genderLabel = Object.fromEntries(GENDERS.map((g) => [g.key, g.label])) as Record<string, string>;

// Sequential blue ramp (100 → 700). Dark mode runs it the other way so "low" recedes into the surface.
const RAMP = ['#cce3fd', '#b6d5f8', '#9dc8f7', '#84b9f3', '#6aabf1', '#519ced', '#338ced', '#257de0', '#2370cd', '#1b64be', '#1757ac', '#0f4a96', '#0e3d7e'];
function useDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    setDark(mq.matches);
    const on = () => setDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return dark;
}
function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function cellColor(t: number, dark: boolean) {
  const steps = dark ? [...RAMP].reverse() : RAMP;
  const bg = steps[Math.round(Math.min(1, Math.max(0, t)) * (steps.length - 1))];
  return { background: bg, color: luminance(bg) > 0.33 ? '#1d1c1a' : '#ffffff' };
}

type Tip = { x: number; y: number; title: string; lines: string[] } | null;

export function Dashboard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const dark = useDark();
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'score', dir: -1 });
  const [filter, setFilter] = useState<'all' | GameStatus>('all');
  const [query, setQuery] = useState('');
  const [metric, setMetric] = useState<MetricKey>('stars');
  const [dim, setDim] = useState<Dim>('age');
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [tip, setTip] = useState<Tip>(null);

  const rows: Row[] = useMemo(() => {
    const withM = data.games.map((g) => ({ ...g, m: sum(data.demo.filter((r) => r.game_slug === g.slug)) }));
    const sc = scores(withM.map((g) => g.m));
    return withM.map((g, i) => ({ ...g, score: sc[i], favorites: data.favorites ? (data.favorites[g.slug] ?? 0) : null }));
  }, [data]);
  const total = useMemo(() => sum(data.demo), [data.demo]);
  const totalFavorites = data.favorites ? Object.values(data.favorites).reduce((n, v) => n + v, 0) : null;

  const q = query.trim().toLowerCase();
  const visible = rows.filter((g) => (filter === 'all' || g.status === filter)
    && (!q || g.title.toLowerCase().includes(q) || g.slug.includes(q) || g.author.toLowerCase().includes(q)));
  const val = (g: Row) => (sort.key === 'score' ? g.score : sort.key === 'favorites' ? g.favorites : g.m[sort.key as keyof Metrics]) ?? -Infinity;
  const ranked = [...visible].sort((a, b) =>
    sort.key === 'name' ? sort.dir * a.title.localeCompare(b.title)
      : sort.dir * (val(a) - val(b)) || a.title.localeCompare(b.title));
  const sortBy = (k: SortKey) => setSort({ key: k, dir: sort.key === k ? (-sort.dir as 1 | -1) : k === 'name' ? 1 : -1 });
  const ariaSort = (k: SortKey) => (sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined);
  const byScore = [...visible].sort((a, b) => b.score - a.score);
  const open = rows.find((g) => g.slug === openSlug) ?? null;
  const byDev = useMemo(() => {
    const m = new Map<string, DashboardData['games']>();
    for (const g of data.games) m.set(g.author, [...(m.get(g.author) ?? []), g]);
    return [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [data.games]);

  const showTip = (e: React.MouseEvent | React.FocusEvent, title: string, lines: string[]) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = 'clientX' in e ? e.clientX : r.right;
    const y = 'clientY' in e ? e.clientY : r.bottom;
    setTip({ x: Math.min(x + 14, innerWidth - 270), y: Math.min(y + 14, innerHeight - 110), title, lines });
  };

  return (
    <main className="admin">
      <header className="top">
        <h1>Playtest dashboard</h1>
        <Link className="btn" href="/">← Games</Link>
        <span className="who">{data.email}</span>
        <button className="btn" type="button" onClick={() => router.refresh()}>Refresh</button>
        <Link className="btn" href="/admin/testers">Testers</Link>
        <Link className="btn" href="/admin/bugs">Bug reports</Link>
        <Link className="btn" href="/admin/users">Admins</Link>
        <Link className="btn" href="/admin/password">Change password</Link>
        <form action={signOut}><button className="btn" type="submit">Sign out</button></form>
      </header>

      <div className="tiles">
        <Tile k="Unique players" v={data.playedPlayers == null ? '–' : fmtInt.format(data.playedPlayers)} />
        <Tile k="Registered players" v={fmtInt.format(data.uniquePlayers)} />
        <Tile k="Sessions" v={fmtInt.format(total.sessions)} />
        <Tile k="Hours played" v={total.hours.toFixed(1)} />
        <Tile k="Ratings" v={fmtInt.format(total.rc)} />
        <Tile k="Avg rating" v={total.stars == null ? '–' : `${total.stars.toFixed(2)} ★`} />
        <Tile k="Favorites" v={totalFavorites == null ? '–' : fmtInt.format(totalFavorites)} />
      </div>

      <section className="panel" aria-labelledby="rank-h">
        <h2 id="rank-h">Game ranking</h2>
        <p className="sub">
          Score = 40% rating + 20% day-1 return + 20% day-7 return + 20% avg session length, each relative to the best
          game. Metrics with no data yet are left out. Click a game for details and to change its status.
        </p>
        <div className="controls">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games, slugs or developers" aria-label="Search games" />
          <label>Show
            <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">All statuses</option>
              {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.short}</option>)}
            </select>
          </label>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="rank">#</th>
                <th scope="col" aria-sort={ariaSort('name')}>
                  <button type="button" onClick={() => sortBy('name')}>Game</button>
                </th>
                {COLS.map(([k, l]) => (
                  <th key={k} scope="col" aria-sort={ariaSort(k)}>
                    <button type="button" onClick={() => sortBy(k)}>{l}</button>
                  </th>
                ))}
                <th className="l">Status</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((g, i) => {
                const m = g.m;
                return (
                  <tr key={g.slug} className="game" tabIndex={0} aria-label={`Open ${g.title} details`}
                    onClick={() => setOpenSlug(g.slug)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenSlug(g.slug); } }}>
                    <td className="rank">{i + 1}</td>
                    <td>
                      <img className="game-icon" src={g.icon ?? `/icons/${g.slug}.svg`} alt="" width={28} height={28} loading="lazy" />
                      <span className="name">{g.title}</span>
                      {g.top && <span className="flag top" title="Tagged as a top game">top</span>}
                      {m.players < LOW_SAMPLE && <span className="flag" title={`Fewer than ${LOW_SAMPLE} players`}>low sample</span>}
                    </td>
                    <td><span className="scorebar" aria-hidden="true"><i style={{ width: `${g.score.toFixed(0)}%` }} /></span>{g.score.toFixed(0)}</td>
                    <td>{fmtInt.format(m.players)}</td>
                    <td>{m.perPlayer == null ? '–' : m.perPlayer.toFixed(1)}</td>
                    <td>{m.avgMin == null ? '–' : `${m.avgMin.toFixed(1)} min`}</td>
                    <td>{m.hours.toFixed(1)}</td>
                    <td title={`${m.d1r} of ${m.d1e} eligible players`}>{m.d1 == null ? '–' : pct(m.d1)}</td>
                    <td title={`${m.d7r} of ${m.d7e} eligible players`}>{m.d7 == null ? '–' : pct(m.d7)}</td>
                    <td>{m.stars == null ? '–' : `${m.stars.toFixed(2)} ★ `}{m.rc > 0 && <span className="muted">({m.rc})</span>}</td>
                    <td title={favShare(g)}>{g.favorites == null ? '–' : fmtInt.format(g.favorites)}</td>
                    <td className="l"><span className={`status ${g.status}`}>{statusLabel(g.status)}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!ranked.length && <p className="muted">No games match.</p>}
        </div>
      </section>

      <section className="panel" aria-labelledby="heat-h">
        <h2 id="heat-h">Who likes what</h2>
        <p className="sub">Each game broken down by player demographic. Darker = higher. Games are in ranking order.</p>
        <div className="controls">
          <label>Metric
            <select value={metric} onChange={(e) => setMetric(e.target.value as MetricKey)}>
              {(Object.keys(METRICS) as MetricKey[]).map((k) => <option key={k} value={k}>{METRICS[k].label}</option>)}
            </select>
          </label>
          <label>By
            <select value={dim} onChange={(e) => setDim(e.target.value as Dim)}>
              <option value="age">Age</option>
              <option value="gender">Gender</option>
            </select>
          </label>
        </div>
        <Heatmap
          dark={dark}
          metric={metric}
          rowHeader="Game"
          cols={dim === 'age' ? AGE_BUCKETS.map((a) => ({ key: a, label: a })) : GENDERS.map((g) => ({ key: g.key, label: g.label }))}
          rows={byScore.map((g) => ({ key: g.slug, label: g.title }))}
          cell={(slug, col) => sum(data.demo.filter((r) => r.game_slug === slug && (dim === 'age' ? r.age_bucket : r.gender) === col))}
          onTip={showTip}
          onTipEnd={() => setTip(null)}
        />
      </section>

      <section className="panel" aria-labelledby="dev-h">
        <h2 id="dev-h">Games by developer</h2>
        <p className="sub">How many prototypes each developer has submitted, split by status.</p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="l" scope="col">Developer</th>
                <th scope="col">Games</th>
                {STATUSES.map((s) => <th key={s.key} scope="col">{s.short}</th>)}
              </tr>
            </thead>
            <tbody>
              {byDev.map(([author, games]) => (
                <tr key={author}>
                  <th className="l name" scope="row">{author}</th>
                  <td><b>{games.length}</b></td>
                  {STATUSES.map((s) => {
                    const n = games.filter((g) => g.status === s.key).length;
                    return <td key={s.key} className={n ? undefined : 'muted'}>{n || '–'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <Detail key={open.slug} game={open} data={data} dark={dark} metric={metric}
          onClose={() => setOpenSlug(null)} onTip={showTip} onTipEnd={() => setTip(null)} />
      )}

      {tip && (
        <div className="tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>
          <b>{tip.title}</b>
          {tip.lines.map((l) => <div key={l}>{l}</div>)}
        </div>
      )}
    </main>
  );
}

function Tile({ k, v }: { k: string; v: string }) {
  return <div className="tile"><div className="k">{k}</div><div className="v">{v}</div></div>;
}

type TipFn = (e: React.MouseEvent | React.FocusEvent, title: string, lines: string[]) => void;

function Heatmap({ rows, cols, cell, metric, dark, rowHeader, onTip, onTipEnd }: {
  rows: { key: string; label: string }[];
  cols: { key: string; label: string }[];
  cell: (row: string, col: string) => Metrics;
  metric: MetricKey; dark: boolean; rowHeader: string;
  onTip: TipFn; onTipEnd: () => void;
}) {
  const M = METRICS[metric];
  const grid = rows.map((r) => cols.map((c) => cell(r.key, c.key)));
  const vals = grid.flat().map((m) => m[metric]).filter((v): v is number => v != null);
  const [lo, hi] = M.fixed ?? [0, Math.max(1, ...vals)];
  const ramp = dark ? [...RAMP].reverse() : RAMP;
  return (
    <div>
      <div className="scroll">
        <table className="heat">
          <thead>
            <tr><th className="l">{rowHeader}</th>{cols.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.key}>
                <th className="l" scope="row">{r.label}</th>
                {cols.map((c, j) => {
                  const m = grid[i][j];
                  const v = m[metric];
                  if (v == null || !m.players) {
                    return <td key={c.key} className="cell empty" aria-label={`${r.label}, ${c.label}: no data`}>–</td>;
                  }
                  const lines = [`${M.label}: ${M.fmt(v)}`, `${m.players} players · ${m.sessions} sessions`, m.rc ? `${m.rc} ratings` : 'no ratings yet'];
                  return (
                    <td key={c.key} className="cell" tabIndex={0} style={cellColor((v - lo) / (hi - lo || 1), dark)}
                      aria-label={`${r.label}, ${c.label}: ${M.label} ${M.fmt(v)}, ${m.players} players`}
                      onMouseMove={(e) => onTip(e, `${r.label} · ${c.label}`, lines)}
                      onFocus={(e) => onTip(e, `${r.label} · ${c.label}`, lines)}
                      onMouseLeave={onTipEnd} onBlur={onTipEnd}>
                      {M.fmt(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="legend">
        {M.fmt(lo)}
        <span className="ramp" style={{ background: `linear-gradient(90deg, ${ramp.join(',')})` }} />
        {M.fmt(hi)}
        <span>· hatched = no players in that group</span>
      </div>
    </div>
  );
}

function Detail({ game, data, dark, metric, onClose, onTip, onTipEnd }: {
  game: Row; data: DashboardData; dark: boolean; metric: MetricKey;
  onClose: () => void; onTip: TipFn; onTipEnd: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [chosen, setChosen] = useState<GameStatus>(game.status);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const [topError, setTopError] = useState('');
  const [topPending, startTop] = useTransition();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  const m = game.m;
  const quits = data.quits.filter((q) => q.game_slug === game.slug).sort((a, b) => a.max_level - b.max_level);
  const qTotal = quits.reduce((n, q) => n + q.sessions, 0);
  const qMax = Math.max(1, ...quits.map((q) => q.sessions));
  const ratings = data.ratings.filter((r) => r.game_slug === game.slug);
  const history = data.history.filter((h) => h.game_slug === game.slug);

  function save() {
    setError('');
    start(async () => {
      const res = await setGameStatus(game.slug, chosen, note);
      if (res.error) { setError(res.error); return; }
      setNote('');
      router.refresh();
    });
  }

  function toggleTop() {
    setTopError('');
    startTop(async () => {
      const res = await setTopGame(game.slug, !game.top);
      if (res.error) { setTopError(res.error); return; }
      router.refresh();
    });
  }

  return (
    <dialog ref={ref} className="detail" aria-labelledby="d-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="dhead">
        <img className="game-icon lg" src={game.icon ?? `/icons/${game.slug}.svg`} alt="" width={44} height={44} />
        <h2 id="d-title">{game.title}</h2>
        <span className={`status ${game.status}`}>{statusLabel(game.status)}</span>
        <button className="btn close" type="button" onClick={onClose}>Close</button>
      </div>
      <div className="dbody">
        <div className="tiles">
          <Tile k="Players" v={fmtInt.format(m.players)} />
          <Tile k="Avg session" v={m.avgMin == null ? '–' : `${m.avgMin.toFixed(1)} min`} />
          <Tile k="D1 / D7" v={`${m.d1 == null ? '–' : pct(m.d1)} / ${m.d7 == null ? '–' : pct(m.d7)}`} />
          <Tile k="Rating" v={m.stars == null ? '–' : `${m.stars.toFixed(2)} ★ (${m.rc})`} />
          <Tile k="Favorites" v={game.favorites == null ? '–' : fmtInt.format(game.favorites)} />
        </div>
        <Link className="btn bugslink" href={`/admin/bugs?game=${encodeURIComponent(game.slug)}&status=all`}>🐞 Bug reports for this game →</Link>

        <section className="panel statusbox">
          <h2>Top game</h2>
          <p className="sub">Top games sort right after each player&apos;s favorites on the public list, with a “Top” badge.</p>
          {!data.topReady && <p className="error">Apply migration 20261216010000_top_games.sql to enable this.</p>}
          <p className="error" role="alert">{topError}</p>
          <div>
            <button className="btn" type="button" aria-pressed={game.top}
              disabled={topPending || !game.inDb || !data.topReady} onClick={toggleTop}>
              {topPending ? 'Saving…' : game.top ? '★ Top game (click to remove)' : 'Tag as top game'}
            </button>
          </div>
        </section>

        <section className="panel statusbox">
          <h2>Move this game</h2>
          {!game.inDb && <p className="error">This game has no row in the games table yet, so its status can&apos;t be saved. Insert it first (see README).</p>}
          <div className="statusbtns" role="group" aria-label="Status">
            {STATUSES.map((s) => (
              <button key={s.key} type="button" className="btn" aria-pressed={chosen === s.key} onClick={() => setChosen(s.key)}>{s.short}</button>
            ))}
          </div>
          <textarea value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="Reason (optional, saved with the change)" aria-label="Reason for status change" />
          <p className="error" role="alert">{error}</p>
          <div>
            <button className="btn primary" type="button" disabled={pending || chosen === game.status || !game.inDb} onClick={save}>
              {pending ? 'Saving…' : 'Save status'}
            </button>
          </div>
          {history.length ? (
            <ul className="plain">
              {history.map((h) => (
                <li key={h.changed_at} className="muted">
                  {new Date(h.changed_at).toLocaleString()}: {h.from_status === h.to_status
                    ? `Comment (${statusLabel(h.to_status)})`
                    : `${h.from_status ? statusLabel(h.from_status) : 'new'} → ${statusLabel(h.to_status)}`}
                  {h.note && <span style={{ color: 'var(--fg)' }}> · {h.note}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="muted">No status changes yet.</p>}
        </section>

        <section className="panel">
          <h2>Age × gender</h2>
          <p className="sub">{METRICS[metric].label} for each age group, split by gender. Change the metric above the main heatmap.</p>
          <Heatmap
            dark={dark} metric={metric} rowHeader="Gender"
            rows={GENDERS.map((g) => ({ key: g.key, label: g.label }))}
            cols={AGE_BUCKETS.map((a) => ({ key: a, label: a }))}
            cell={(gender, age) => sum(data.demo.filter((r) => r.game_slug === game.slug && r.gender === gender && r.age_bucket === age))}
            onTip={onTip} onTipEnd={onTipEnd}
          />
        </section>

        <div className="two">
          <section className="panel">
            <h2>Where sessions end</h2>
            <p className="sub">Furthest level reached in each session.</p>
            {game.external ? (
              <p className="muted">External build: no level data, only time played.</p>
            ) : quits.length ? (
              <div className="hist" role="table" aria-label="Sessions by furthest level reached">
                {quits.map((q) => (
                  <div key={q.max_level} role="row" style={{ display: 'contents' }}>
                    <span className="lbl" role="rowheader">Level {q.max_level}</span>
                    <div className="track" aria-hidden="true"><div className="fill" style={{ width: `${(q.sessions / qMax) * 100}%` }} /></div>
                    <span className="val" role="cell">{q.sessions} ({pct(q.sessions / qTotal)})</span>
                  </div>
                ))}
              </div>
            ) : <p className="muted">No level data yet.</p>}
          </section>

          <section className="panel">
            <h2>Ratings &amp; suggestions ({ratings.length})</h2>
            {ratings.length ? (
              <ul className="plain">
                {ratings.map((r, i) => (
                  <li key={`${r.created_at}-${i}`} className="sugg">
                    <span className="stars" aria-label={`${r.stars} stars`}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</span>
                    {r.suggestion && <div>{r.suggestion}</div>}
                    <div className="meta">
                      {[r.age, r.gender && genderLabel[r.gender], r.country, new Date(r.created_at).toLocaleDateString()].filter(Boolean).join(' · ')}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">No ratings yet.</p>}
          </section>
        </div>
      </div>
    </dialog>
  );
}
