'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/types.ts';
import { LANGS } from '@/lib/i18n.ts';
import { IconChevron } from './Icons';

export default function LangToggle({ lang, onChangeLang }: { lang: Lang; onChangeLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const cur = LANGS.find(l => l.id === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  return (
    <div ref={wrap} className="relative flex-none">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="tap flex h-11 items-center gap-1 rounded-full bg-white/95 px-3.5 text-[12.5px] font-semibold text-dark shadow-card hover:bg-white"
      >
        {cur.code} <IconChevron size={14} className="opacity-60" />
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[160px] animate-fade overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-float">
          {LANGS.map(l => (
            <li key={l.id}>
              <button
                type="button"
                role="option"
                aria-selected={l.id === lang}
                onClick={() => { onChangeLang(l.id); setOpen(false); }}
                className={`flex min-h-[44px] w-full items-center gap-3 px-4 text-left text-[13.5px] ${l.id === lang ? 'bg-accent-soft font-semibold text-accent-hover' : 'text-ink hover:bg-bg'}`}
              >
                <span className="w-6 text-[11px] font-bold text-muted">{l.code}</span>{l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
