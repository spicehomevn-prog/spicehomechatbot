'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconClose } from './Icons';

interface Props {
  title: string;
  subtitle?: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Bottom sheet: tap the dim area, press Escape or swipe the top part down to close. */
export default function Sheet({ title, subtitle, closeLabel, onClose, children }: Props) {
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('[data-viewer]')) onClose(); };
    window.addEventListener('keydown', onKey);
    panel.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const onStart = (e: React.TouchEvent) => { startY.current = e.touches[0].clientY; };
  const onMove = (e: React.TouchEvent) => {
    if (startY.current === null) return;
    setDrag(Math.max(0, e.touches[0].clientY - startY.current));
  };
  const onEnd = () => {
    if (drag > 90) onClose(); else setDrag(0);
    startY.current = null;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade bg-dark/45" onClick={onClose} />
      <div
        ref={panel}
        tabIndex={-1}
        className="relative flex max-h-[88dvh] w-full max-w-md animate-sheet flex-col rounded-t-3xl bg-surface shadow-float outline-none sm:rounded-3xl"
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      >
        <div className="flex-none px-5 pb-3 pt-2.5" onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}>
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#DDD6CA] sm:hidden" />
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl leading-tight text-dark">{title}</h2>
              {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label={closeLabel} className="tap -mr-1 flex h-11 w-11 flex-none items-center justify-center rounded-full text-muted hover:bg-bg hover:text-dark">
              <IconClose size={20} />
            </button>
          </div>
        </div>
        <div className="thin-scroll overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
