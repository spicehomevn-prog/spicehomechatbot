'use client';
import { useState } from 'react';
import type { Branch, Lang, Room } from '@/lib/types.ts';
import { CHECKIN_TIME, CHECKOUT_TIME, CONTACTS, POLICY_IMAGE, RULES } from '@/lib/data.ts';
import ImageViewer from './ImageViewer';
import { UI, fill } from '@/lib/i18n.ts';
import Sheet from './Sheet';
import VideoPlayer from './VideoPlayer';
import { IconChat, IconMoon, IconPhone, IconPin, IconRules } from './Icons';

export type SheetId = 'checkin' | 'laundry' | 'rules' | 'hotwater' | 'aircon' | 'contact';

interface Props {
  id: SheetId;
  lang: Lang;
  branch: Branch;
  room: Room | null;
  onClose: () => void;
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border-t border-[#F0ECE4] py-3.5 first:border-t-0">
      <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{n}</span>
      <div className="text-[14px] leading-relaxed text-ink">{children}</div>
    </div>
  );
}

const btnDark = 'tap flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-dark px-5 text-[14px] font-semibold text-white hover:bg-black';
const btnLine = 'tap flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-line px-5 text-[14px] font-semibold text-dark hover:border-accent hover:text-accent-hover';

export default function InfoSheet({ id, lang, branch, room, onClose }: Props) {
  const t = UI[lang];
  const [policy, setPolicy] = useState(false);
  const common = { closeLabel: t.close, onClose };
  const where = `${branch.short[lang]} · ${branch.address.split(',')[0]}`;

  if (id === 'checkin') {
    let n = 1;
    return (
      <Sheet title={t.cardCheckin} subtitle={where} {...common}>
        <Step n={n++}>{fill(t.checkinTimes, { in: CHECKIN_TIME, out: CHECKOUT_TIME })}</Step>
        <Step n={n++}>{branch.selfCheckin?.[lang] ?? t.lockCode}</Step>
        {branch.arrival.map((a, i) => <Step key={i} n={n++}>{a[lang]}</Step>)}
        {branch.rooftop && (
          <Step n={n++}>
            <b className="text-dark">{t.rooftopTitle}:</b> {t.rooftopText}{' '}
            <span className="mt-1 inline-block rounded-lg bg-accent-soft px-2 py-0.5 font-mono text-[15px] font-bold text-accent-hover">
              00{room?.no ?? '[…]'}#
            </span>
            <span className="mt-1 block text-muted">{t.rooftopHours}</span>
          </Step>
        )}
        <div className="mt-3">
          <VideoPlayer video={branch.checkinVideo} lang={lang} />
        </div>
        <a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${btnLine} mt-1`}>
          <IconPin size={18} className="text-accent" /> {t.openMaps}
        </a>
      </Sheet>
    );
  }

  if (id === 'hotwater') {
    return (
      <Sheet title={t.cardHotWater} subtitle={where} {...common}>
        <VideoPlayer video="hot-water" lang={lang} autoPlay />
      </Sheet>
    );
  }

  if (id === 'aircon') {
    return (
      <Sheet title={t.cardAircon} subtitle={where} {...common}>
        <VideoPlayer video="aircon" lang={lang} autoPlay />
      </Sheet>
    );
  }

  if (id === 'laundry') {
    return (
      <Sheet title={t.cardLaundry} subtitle={where} {...common}>
        {branch.laundryNote && (
          <div className="mb-3 flex gap-3 rounded-2xl border border-accent/40 bg-accent-soft p-3.5" role="note">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-accent text-white"><IconMoon size={16} /></span>
            <p className="text-[14px] font-semibold leading-relaxed text-accent-hover">{branch.laundryNote[lang]}</p>
          </div>
        )}
        <p className="pb-2 text-[14.5px] leading-relaxed text-ink">{branch.laundry[lang]}</p>
      </Sheet>
    );
  }

  if (id === 'rules') {
    return (
      <Sheet title={t.cardRules} subtitle={where} {...common}>
        <ul className="pb-3">
          {RULES.map((r, i) => (
            <li key={i} className="flex gap-3 border-t border-[#F0ECE4] py-3 text-[14px] leading-relaxed first:border-t-0">
              <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent" />
              {r[lang]}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setPolicy(true)} className={btnDark}>
          <IconRules size={17} /> {t.fullRules}
        </button>
        {policy && <ImageViewer src={POLICY_IMAGE} alt={t.cardRules} closeLabel={t.close} onClose={() => setPolicy(false)} />}
      </Sheet>
    );
  }

  // contact
  return (
    <Sheet title={t.cardContact} subtitle={where} {...common}>
      <div className="flex flex-col gap-3 pb-2">
        {CONTACTS.map(c => (
          <div key={c.name} className="rounded-2xl border border-line p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[15px] font-semibold text-dark">{c.name}</span>
              <span className="text-xs uppercase tracking-widest text-accent">{c.role[lang]}</span>
            </div>
            <div className="mt-0.5 text-sm text-muted">{c.phoneDisplay}</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href={c.zalo} target="_blank" rel="noopener noreferrer" className={btnDark}><IconChat size={17} /> Zalo</a>
              {c.whatsapp
                ? <a href={c.whatsapp} target="_blank" rel="noopener noreferrer" className={btnLine}><IconChat size={17} /> WhatsApp</a>
                : <a href={`tel:${c.tel}`} className={btnLine}><IconPhone size={17} /> {t.call}</a>}
            </div>
            {c.whatsapp && (
              <a href={`tel:${c.tel}`} className={`${btnLine} mt-2`}><IconPhone size={17} /> {t.call}</a>
            )}
          </div>
        ))}
      </div>
    </Sheet>
  );
}
