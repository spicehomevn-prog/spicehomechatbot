'use client';
import type { Lang } from '@/lib/types.ts';
import { LANGS } from '@/lib/i18n.ts';

export default function LangSelect({ onSelect }: { onSelect: (lang: Lang) => void }) {
  return (
    <main className="fullh flex min-h-[600px] flex-col items-center overflow-y-auto bg-bg px-7 pb-6 pt-[max(3.5rem,env(safe-area-inset-top))] text-center">
      <div className="flex w-full max-w-sm flex-1 flex-col items-center">
        <div className="mb-8 mt-4 flex h-[76px] w-[76px] animate-rise items-center justify-center rounded-full bg-accent shadow-[0_0_0_10px_rgba(196,119,59,.10),0_0_0_22px_rgba(196,119,59,.05)]">
          <img src="/logo/mark-reverse.svg" alt="SpiceHome" width={42} height={42} />
        </div>
        <div className="animate-rise text-[11px] font-semibold uppercase tracking-[.24em] text-accent [animation-delay:.08s]">SpiceHome</div>
        <h1 className="mt-3 animate-rise font-serif text-[30px] leading-tight text-dark [animation-delay:.12s]">Chọn ngôn ngữ</h1>
        <p className="mb-8 mt-1 animate-rise font-serif text-xl italic text-muted [animation-delay:.16s]">Choose your language</p>

        <div className="grid w-full animate-rise grid-cols-2 gap-3 [animation-delay:.22s]">
          {LANGS.map(l => (
            <button
              key={l.id}
              type="button"
              onClick={() => onSelect(l.id)}
              className={`tap group flex h-[62px] items-center justify-center gap-2.5 rounded-2xl border border-line bg-surface text-[15px] font-semibold text-dark shadow-card hover:border-accent hover:bg-accent-soft hover:text-accent-hover active:border-accent active:bg-accent-soft ${l.id === 'ko' ? 'col-span-2' : ''}`}
            >
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#F3EEE6] text-[11px] font-bold text-muted group-hover:bg-accent group-hover:text-white">{l.code}</span>
              {l.label}
            </button>
          ))}
        </div>

        <p className="mt-auto pt-10 text-[11.5px] text-[#A39C90]">124 &amp; 128/4/3 Trần Hữu Trang, Phú Nhuận</p>
      </div>
    </main>
  );
}
