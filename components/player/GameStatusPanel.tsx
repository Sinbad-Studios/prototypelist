'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { addGameComment, setGameStatus } from '@/app/admin/actions';
import { STATUSES, type GameStatus } from '@/lib/config';

export type StatusChange = { from_status: GameStatus | null; to_status: GameStatus; note: string | null; changed_at: string };
export type GameAdmin = { status: GameStatus; inDb: boolean; history: StatusChange[] };

const label = (s: GameStatus) => STATUSES.find((x) => x.key === s)?.short ?? s;

/** Status button in the internal play header: opens a drawer to move the game and leave a comment. */
export function GameStatusPanel({ slug, title, admin }: { slug: string; title: string; admin: GameAdmin }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState(admin.status);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [pending, start] = useTransition();

  useEffect(() => { setChosen(admin.status); }, [admin.status]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const moving = chosen !== admin.status;
  const canSave = admin.inDb && !pending && (moving || note.trim().length > 0);

  function save() {
    setError(''); setSaved('');
    start(async () => {
      const res = moving ? await setGameStatus(slug, chosen, note) : await addGameComment(slug, note);
      if (res.error) { setError(res.error); return; }
      setSaved(moving ? `Moved to ${label(chosen)}.` : 'Comment saved.');
      setNote('');
      router.refresh();
    });
  }

  return (
    <>
      <button type="button" className={`status-btn ${admin.status}`} onClick={() => { setSaved(''); setOpen(true); }}
        aria-haspopup="dialog">{label(admin.status)} · Status &amp; comments</button>
      <dialog ref={ref} className="status-drawer" aria-labelledby="sd-title"
        onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div className="sd-inner">
          <div className="sd-head">
            <h2 id="sd-title">{title}</h2>
            <button type="button" className="sd-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>
          {!admin.inDb && <p className="sd-error">This game has no row in the games table yet, so nothing can be saved. Add it first (see README).</p>}

          <fieldset className="sd-statuses" disabled={!admin.inDb || pending}>
            <legend>Status</legend>
            {STATUSES.map((s) => (
              <button key={s.key} type="button" className={`sd-status ${s.key}`} aria-pressed={chosen === s.key} onClick={() => setChosen(s.key)}>
                {s.short}{s.key === admin.status && <span className="sd-current"> (current)</span>}
              </button>
            ))}
          </fieldset>

          <label className="sd-label" htmlFor="sd-note">{moving ? 'Reason (optional)' : 'Comment'}</label>
          <textarea id="sd-note" value={note} onChange={(e) => setNote(e.target.value)} disabled={!admin.inDb || pending} rows={4}
            placeholder={moving ? 'Why it is moving, saved with the change' : 'Notes from this playthrough'} />
          <p className="sd-error" role="alert">{error}</p>
          {saved && <p className="sd-saved" role="status">{saved}</p>}
          <button type="button" className="sd-save" disabled={!canSave} onClick={save}>
            {pending ? 'Saving…' : moving ? `Move to ${label(chosen)}` : 'Add comment'}
          </button>

          <h3>History</h3>
          {admin.history.length ? (
            <ul className="sd-history">
              {admin.history.map((h) => (
                <li key={h.changed_at}>
                  <span className="sd-when">{new Date(h.changed_at).toLocaleString()}</span>
                  <b>{h.from_status === h.to_status ? `Comment (${label(h.to_status)})` : `${h.from_status ? label(h.from_status) : 'new'} → ${label(h.to_status)}`}</b>
                  {h.note && <span className="sd-note">{h.note}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="sd-empty">No changes or comments yet.</p>}
        </div>
      </dialog>
    </>
  );
}
