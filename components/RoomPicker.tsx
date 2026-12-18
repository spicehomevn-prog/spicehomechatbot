'use client';
import { useState } from 'react';
import type { BranchId, Lang } from '@/lib/types.ts';
import { BRANCHES, findBranch } from '@/lib/data.ts';
import { UI } from '@/lib/i18n.ts';
import type { Stay } from '@/lib/storage.ts';
import Sheet from './Sheet';

interface Props {
  lang: Lang;
  current: Stay | null;
  onPick: (s: Stay) => void;
  onClose: () => void;
}

export default function RoomPicker({ lang, current, onPick, onClose }: Props) {
  const t = UI[lang];
  const [branch, setBranch] = useState<BranchId>(current?.branch ?? 'cs1');
  const b = findBranch(branch)!;

  return (
    <Sheet title={t.chooseRoom} subtitle={t.chooseRoomSub} closeLabel={t.close} onClose={onClose}>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-bg p-1" role="tablist">
        {BRANCHES.map(x => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === branch}
            onClick={() => setBranch(x.id)}
            className={`tap min-h-[52px] rounded-xl px-3 text-left ${x.id === branch ? 'bg-surface shadow-card' : 'hover:bg-white/60'}`}
          >
            <span className={`block text-[14px] font-semibold ${x.id === branch ? 'text-accent-hover' : 'text-dark'}`}>{x.short[lang]}</span>
            <span className="block truncate text-[11.5px] text-muted">{x.address.split(',')[0]}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted">{t.room}</div>
      <div className="mt-2 grid grid-cols-3 gap-2 pb-3">
        {b.rooms.map(r => {
          const on = current?.branch === branch && current.room === r.no;
          return (
            <button
              key={r.no}
              type="button"
              onClick={() => onPick({ branch, room: r.no })}
              className={`tap flex min-h-[64px] flex-col items-center justify-center rounded-2xl border ${on ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-accent'}`}
            >
              <span className={`text-lg font-bold ${on ? 'text-accent-hover' : 'text-dark'}`}>{r.no}</span>
              <span className="px-1 text-center text-[10.5px] leading-tight text-muted">{r.bed[lang]}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
