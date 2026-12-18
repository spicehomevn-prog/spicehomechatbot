'use client';
import type { ChatMsg, Lang } from '@/lib/types.ts';
import { UI } from '@/lib/i18n.ts';
import VideoPlayer from './VideoPlayer';
import { IconSearch } from './Icons';

function linkify(text: string): React.ReactNode[] {
  return text.split(/(https?:\/\/[^\s)]+)/g).map((part, i) =>
    /^https?:\/\//.test(part)
      ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-accent underline underline-offset-2 hover:text-accent-hover">{part}</a>
      : part,
  );
}

export default function MessageBubble({ m, lang }: { m: ChatMsg; lang: Lang }) {
  const t = UI[lang];

  if (m.role === 'guest') {
    return (
      <div className="max-w-[82%] animate-rise self-end whitespace-pre-wrap break-words rounded-[18px] rounded-br-[5px] bg-dark px-4 py-2.5 text-[14px] leading-relaxed text-white">
        {m.text}
      </div>
    );
  }

  const thinking = m.streaming && !m.text;
  return (
    <div className="flex w-full max-w-[88%] animate-rise flex-col items-start gap-2 self-start">
      {thinking ? (
        <div className="flex items-center gap-1.5 rounded-[18px] rounded-bl-[5px] border border-line bg-surface px-4 py-4" aria-label="…">
          {[0, 0.18, 0.36].map(d => <span key={d} className="h-1.5 w-1.5 animate-dot rounded-full bg-accent" style={{ animationDelay: `${d}s` }} />)}
        </div>
      ) : (
        <div className={`whitespace-pre-wrap break-words rounded-[18px] rounded-bl-[5px] border px-4 py-2.5 text-[14px] leading-relaxed ${m.error ? 'border-accent/40 bg-accent-soft text-accent-hover' : 'border-line bg-surface text-ink'}`}>
          {linkify(m.text)}
          {m.streaming && <span className="ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 animate-pulse bg-accent" />}
        </div>
      )}
      {!m.streaming && m.video && <div className="w-full max-w-[300px]"><VideoPlayer video={m.video} lang={lang} /></div>}
      {!m.streaming && m.searchQuery && (
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(m.searchQuery)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="tap inline-flex min-h-[44px] items-center gap-2 rounded-full border border-accent bg-surface px-4 text-[13px] font-medium text-accent hover:bg-accent-soft"
        >
          <IconSearch size={15} /> {t.search}
        </a>
      )}
    </div>
  );
}
