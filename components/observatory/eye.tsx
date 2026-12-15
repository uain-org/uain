'use client';

import { useEffect, useRef, useState } from 'react';
import { readEdition, type EyeEdition } from '@/lib/observatory/eye';
import { KALKI_ARMS } from '@/lib/observatory/kalki';

function armName(id: number) {
  return `${String(id).padStart(2, '0')} · ${KALKI_ARMS[id - 1].name}`;
}

function date(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

function Pupil() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <path d="M1 12Q12-3 23 12Q12 27 1 12Z" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function EyeDiscoveries({ failed }: { failed: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [edition, setEdition] = useState<EyeEdition>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [arm, setArm] = useState(0);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }

  useEffect(() => {
    if (new URLSearchParams(location.search).get('eye') === '1') show();
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let timer: number;
    async function load() {
      const timeout = AbortSignal.timeout(10000);
      try {
        const response = await fetch('/earth/discoveries.json', {
          credentials: 'omit',
          redirect: 'error',
          signal: AbortSignal.any([controller.signal, timeout]),
        });
        if (!response.ok) throw new Error();
        const next = readEdition(await response.json());
        if (!controller.signal.aborted) {
          setEdition(next);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(load, 300000);
      }
    }
    void load();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, retry]);

  const visible = edition?.items.filter((item) => !arm || item.arm === arm);
  const stale = edition && Date.now() - Date.parse(edition.observedAt) > 36 * 3600000;

  return (
    <>
      <button
        type="button"
        className={failed ? 'obs-eye-open obs-eye-recovery' : 'obs-eye-open'}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <Pupil /> The Eye
      </button>
      <dialog
        ref={dialog}
        className="obs-eye"
        aria-labelledby="obs-eye-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setOpen(false);
          const url = new URL(location.href);
          if (url.searchParams.has('eye')) {
            url.searchParams.delete('eye');
            history.replaceState(history.state, '', url);
          }
        }}
      >
        <div className="obs-eye-body">
          <header>
            <h2 id="obs-eye-title"><Pupil /> The Eye</h2>
            <button type="button" aria-label="Close discoveries" onClick={() => dialog.current?.close()}>×</button>
          </header>
          <p>Model and research discoveries from the past week. The Eye suggests which of the 36 arms could test each one.</p>
          {error && (
            <p role="alert">
              {edition ? 'Refresh failed. Showing the last results.' : 'Discoveries are temporarily unavailable.'}{' '}
              <button type="button" onClick={() => { setError(false); setRetry((n) => n + 1); }}>Retry</button>
            </p>
          )}
          {!edition && !error && <p role="status">Checking discoveries…</p>}
          {edition && (
            <>
              <div className="obs-eye-date">
                {stale ? 'Last available update' : 'Updated'}{' '}
                <time dateTime={edition.observedAt}>{date(edition.observedAt)} · {edition.observedAt.slice(11, 16)} UTC</time>
                {edition.partial && ' · Partial coverage'}
              </div>
              <select aria-label="Filter by arm" value={arm} onChange={(e) => setArm(Number(e.target.value))}>
                <option value={0}>All arms ({edition.items.length})</option>
                {KALKI_ARMS.map(({ slug }, i) => (
                  <option key={slug} value={i + 1}>
                    {armName(i + 1)} ({edition.items.filter((d) => d.arm === i + 1).length})
                  </option>
                ))}
              </select>
              <div className="obs-eye-list" key={arm} tabIndex={0} aria-label="Discoveries" role="region">
                {arm > 0 && <p className="obs-eye-mission">{KALKI_ARMS[arm - 1].mission}</p>}
                {visible?.length === 0 && <p role="status">{arm ? 'No findings for this arm in this edition.' : 'No new discoveries in this edition.'}</p>}
                {visible?.map((item) => (
                  <article key={item.url}>
                    <div className="obs-eye-arm">Arm {armName(item.arm)}</div>
                    <h3><a href={item.url} target="_blank" rel="noreferrer">{item.title} <span aria-hidden="true">↗</span></a></h3>
                    <div className="obs-eye-meta">{item.event} · {new URL(item.url).hostname} · {date(item.observedAt)}</div>
                    <p><b>Proposed test</b> {item.test}</p>
                  </article>
                ))}
              </div>
              <small>Suggested matches only. No model has been approved by this feed.</small>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
