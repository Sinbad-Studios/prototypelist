'use client';
import { useEffect, useRef, useState } from 'react';

export type Stage = { key: string; label: string; count: number; content: React.ReactNode };

/** Sticky status tabs on the list page. One section shows at a time; the URL hash remembers it. */
export function StageTabs({ stages }: { stages: Stage[] }) {
  const [active, setActive] = useState(stages[0]?.key);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<HTMLDivElement>(null);
  const keys = stages.map((s) => s.key).join(',');

  useEffect(() => {
    const fromHash = () => {
      const key = location.hash.slice(1);
      if (keys.split(',').includes(key)) setActive(key);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [keys]);

  function select(key: string, focus = false) {
    setActive(key);
    history.replaceState(null, '', `#${key}`);
    if (focus) tabs.current[stages.findIndex((s) => s.key === key)]?.focus();
    // Keep the tabs in view when switching from further down the page.
    const p = panels.current;
    if (p && p.getBoundingClientRect().top < 0) p.scrollIntoView({ block: 'start' });
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const n = stages.length;
    const next = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n
      : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    select(stages[next].key, true);
  }

  return (
    <>
      <div className="stage-tabs" role="tablist" aria-label="Game status">
        {stages.map((s, i) => (
          <button key={s.key} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab"
            id={`tab-${s.key}`} aria-controls={`panel-${s.key}`} aria-selected={active === s.key}
            tabIndex={active === s.key ? 0 : -1} className={`stage-tab ${s.key}`}
            onClick={() => select(s.key)} onKeyDown={(e) => onKeyDown(e, i)}>
            {s.label} <span className="count">{s.count}</span>
          </button>
        ))}
      </div>
      <div ref={panels} style={{ scrollMarginTop: 70 }}>
        {stages.map((s) => (
          <div key={s.key} role="tabpanel" id={`panel-${s.key}`} aria-labelledby={`tab-${s.key}`} hidden={active !== s.key}>
            {s.content}
          </div>
        ))}
      </div>
    </>
  );
}
