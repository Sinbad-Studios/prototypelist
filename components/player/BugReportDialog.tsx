'use client';
import { useState } from 'react';
import { Modal } from '@/components/Modal';
import { BUG_CATEGORIES, type BugCategory } from '@/lib/bugs';

export function BugReportDialog({ title, onSubmit, onClose }: {
  title: string;
  onSubmit: (category: BugCategory, description: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<BugCategory>('bug');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [thanks, setThanks] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const description = text.trim();
    if (!description) return;
    setBusy(true); setError('');
    const ok = await onSubmit(category, description);
    setBusy(false);
    if (!ok) { setError('Could not send your report. Please try again.'); return; }
    setThanks(true);
    setTimeout(onClose, 1400);
  }

  return (
    <Modal labelledBy="bug-title" onDismiss={onClose}>
      {thanks ? (
        <>
          <h2 id="bug-title">Thanks for the report!</h2>
          <p className="lede">The team will look into it.</p>
        </>
      ) : (
        <>
          <h2 id="bug-title">Report a problem</h2>
          <p className="lede">Something wrong in {title}? Tell us what happened.</p>
          <form className="form" onSubmit={submit}>
            <label>What kind of problem?
              <select value={category} onChange={(e) => setCategory(e.target.value as BugCategory)}>
                {BUG_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </label>
            <label>What happened?
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} required
                placeholder="What were you doing, what did you expect, and what happened instead?" />
            </label>
            <p className="error" role="alert">{error}</p>
            <div className="actions">
              <button className="btn ghost" type="button" onClick={onClose}>Cancel</button>
              <button className="btn primary" type="submit" disabled={!text.trim() || busy}>Send report</button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
