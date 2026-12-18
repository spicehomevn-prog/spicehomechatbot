'use client';
import { useState } from 'react';
import type { Lang, VideoKey } from '@/lib/types.ts';
import { VIDEOS, driveEmbed, driveView } from '@/lib/data.ts';
import { UI } from '@/lib/i18n.ts';
import { IconExternal, IconPlay } from './Icons';

/**
 * Google Drive video played in place. Shows a poster button first so the
 * iframe (heavy) only loads when the guest taps play.
 */
export default function VideoPlayer({ video, lang, autoPlay = false }: { video: VideoKey; lang: Lang; autoPlay?: boolean }) {
  const [on, setOn] = useState(autoPlay);
  const t = UI[lang];
  const title = VIDEOS[video].title[lang];

  return (
    <div className="w-full">
      <div className={`relative w-full overflow-hidden rounded-2xl bg-dark ${on ? 'aspect-[9/14] max-h-[62dvh]' : 'aspect-[16/10]'}`}>
        {on ? (
          <iframe
            src={driveEmbed(video)}
            title={title}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent shadow-float transition-transform group-hover:scale-105 group-active:scale-95">
              <IconPlay size={26} className="ml-1" />
            </span>
            <span className="px-6 text-center text-sm font-medium text-white/85">{title}</span>
          </button>
        )}
      </div>
      <a href={driveView(video)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-accent hover:text-accent-hover">
        <IconExternal size={14} /> {t.openDrive}
      </a>
    </div>
  );
}
