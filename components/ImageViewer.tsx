'use client';
import { useEffect, useState } from 'react';
import { IconClose } from './Icons';

/** Full-screen image: scroll to read, tap to zoom 2×, Escape or ✕ to close. */
export default function ImageViewer({ src, alt, closeLabel, onClose }: { src: string; alt: string; closeLabel: string; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div data-viewer className="fixed inset-0 z-[60] animate-fade bg-dark" role="dialog" aria-modal="true" aria-label={alt}>
      <div className="thin-scroll h-full w-full overflow-auto">
        <img
          src={src}
          alt={alt}
          onClick={() => setZoom(z => !z)}
          className={`mx-auto block h-auto max-w-none bg-white ${zoom ? 'w-[200%] cursor-zoom-out' : 'w-full cursor-zoom-in sm:w-auto sm:max-w-full'}`}
        />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="tap fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center rounded-full bg-dark/80 text-white shadow-float hover:bg-dark"
      >
        <IconClose size={20} />
      </button>
    </div>
  );
}
