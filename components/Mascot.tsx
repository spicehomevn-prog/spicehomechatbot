'use client';
import { useEffect, useState } from 'react';

export type MascotMood = 'wave' | 'idle' | 'think' | 'happy';

const ALL: MascotMood[] = ['idle', 'wave', 'think', 'happy'];

/** Lengths of the one-shot clips in ms (rendered at 24 fps in Blender). */
export const MOOD_MS: Record<'wave' | 'happy', number> = { wave: 2000, happy: 1500 };

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** The SpiceHome house mascot (Blender render, animated WebP with transparency). */
export default function Mascot({ mood, size, className = '' }: { mood: MascotMood; size: number; className?: string }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    for (const m of ALL) { const i = new Image(); i.src = `/mascot/${m}.webp`; }
  }, [reduced]);

  return (
    <img
      src={reduced ? '/mascot/still.webp' : `/mascot/${mood}.webp`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      draggable={false}
      className={`pointer-events-none select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
