'use client';
import { useState } from 'react';
import { Modal } from '@/components/Modal';

const WORDS = ['', 'Not for me', 'Meh', 'It’s OK', 'Pretty fun', 'Love it'];

export function RatingDialog({ name, onSubmit, onLater }: {
  name?: string;
  onSubmit: (stars: number, suggestion: string) => Promise<boolean>;
  onLater: () => void;
}) {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [thanks, setThanks] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stars) return;
    setBusy(true); setError('');
    const ok = await onSubmit(stars, text.trim());
    setBusy(false);
    if (!ok) setError('Could not send your rating. Please try again.');
    else setThanks(true);
  }

  return (
    <Modal labelledBy="rate-title" onDismiss={thanks ? undefined : onLater}>
      {thanks ? (
        <>
          <h2 id="rate-title">Thanks!</h2>
          <p className="lede">Your feedback goes straight to the team.</p>
        </>
      ) : (
        <>
          <h2 id="rate-title">How are you liking it{name ? `, ${name.split(' ')[0]}` : ''}?</h2>
          <p className="lede">Rate this game from 1 to 5 stars.</p>
          <form className="form" onSubmit={submit}>
            <div className="stars-pick" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className={n <= stars ? 'on' : ''} aria-pressed={n <= stars}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setStars(n)}>★</button>
              ))}
            </div>
            <p className="hint" aria-live="polite">{WORDS[stars]}</p>
            <label>Suggestions (optional)
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000}
                placeholder="What would make it better? What did you like or dislike?" />
            </label>
            <p className="error" role="alert">{error}</p>
            <div className="actions">
              <button className="btn ghost" type="button" onClick={onLater}>Later</button>
              <button className="btn primary" type="submit" disabled={!stars || busy}>Send rating</button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
