'use client';
import { useEffect, useState, type ComponentType } from 'react';
import type { Branch, Lang, Room } from '@/lib/types.ts';
import { DEFAULT_BANNER, LOCAL_GUIDE_URL, hasAirconVideo } from '@/lib/data.ts';
import { UI, type Strings } from '@/lib/i18n.ts';
import LangToggle from './LangToggle';
import Mascot, { MOOD_MS } from './Mascot';
import type { SheetId } from './InfoSheets';
import { IconArrow, IconBowl, IconChat, IconCheck, IconCopy, IconKey, IconLaundry, IconRules, IconShower, IconSnow, IconWifi } from './Icons';

interface Props {
  lang: Lang;
  branch: Branch | null;
  room: Room | null;
  onChangeLang: (l: Lang) => void;
  onPickRoom: () => void;
  onOpenSheet: (id: SheetId) => void;
  onOpenChat: () => void;
}

type Card = { key: string; icon: ComponentType<{ size?: number }>; title: keyof Strings; sub: keyof Strings; sheet?: SheetId; href?: string };

const CARDS: Card[] = [
  { key: 'checkin', icon: IconKey, title: 'cardCheckin', sub: 'cardCheckinSub', sheet: 'checkin' },
  { key: 'food', icon: IconBowl, title: 'cardFood', sub: 'cardFoodSub', href: LOCAL_GUIDE_URL },
  { key: 'laundry', icon: IconLaundry, title: 'cardLaundry', sub: 'cardLaundrySub', sheet: 'laundry' },
  { key: 'rules', icon: IconRules, title: 'cardRules', sub: 'cardRulesSub', sheet: 'rules' },
  { key: 'hotwater', icon: IconShower, title: 'cardHotWater', sub: 'cardHotWaterSub', sheet: 'hotwater' },
  { key: 'aircon', icon: IconSnow, title: 'cardAircon', sub: 'cardAirconSub', sheet: 'aircon' },
  { key: 'contact', icon: IconChat, title: 'cardContact', sub: 'cardContactSub', sheet: 'contact' },
];

function WifiCard({ room, t }: { room: Room; t: Strings }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(room.wifiPass); } catch {
      const ta = document.createElement('textarea'); ta.value = room.wifiPass; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } finally { ta.remove(); }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl bg-dark px-4 py-3.5 text-white">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-accent/20 text-accent-light"><IconWifi size={20} /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-[.14em] text-accent-light">{t.wifiLabel}</div>
        <div className="truncate text-[14.5px] font-semibold">{room.wifiName}</div>
        <div className="select-all truncate font-mono text-[13px] text-white/75">{room.wifiPass}</div>
      </div>
      <button type="button" onClick={copy} className="tap flex min-h-[44px] flex-none items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-semibold text-white hover:bg-accent-hover" aria-live="polite">
        {copied ? <IconCheck size={15} /> : <IconCopy size={15} />} {copied ? t.copied : t.copy}
      </button>
    </div>
  );
}

export default function Home({ lang, branch, room, onChangeLang, onPickRoom, onOpenSheet, onOpenChat }: Props) {
  const t = UI[lang];
  const [waving, setWaving] = useState(true);
  useEffect(() => { const id = setTimeout(() => setWaving(false), MOOD_MS.wave * 2); return () => clearTimeout(id); }, []);
  const cardCls = 'tap flex h-[100px] flex-col justify-between rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-accent/60 hover:shadow-float';

  return (
    <main className="fullh relative mx-auto flex max-w-md flex-col overflow-hidden bg-bg sm:border-x sm:border-line">
      <div className="thin-scroll flex-1 overflow-y-auto pb-36">
        {/* Hero */}
        <div className="relative h-[230px] bg-dark bg-cover bg-center" style={{ backgroundImage: `url(${branch?.banner ?? DEFAULT_BANNER})` }}>
          <div className="absolute inset-0 bg-gradient-to-b from-dark/30 via-dark/5 to-dark/70" />
          <div className="absolute left-4 right-4 top-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent"><img src="/logo/mark-reverse.svg" alt="" width={21} height={21} /></span>
              <span className="text-[11px] font-semibold tracking-[.2em] text-white">SPICEHOME</span>
            </div>
            <LangToggle lang={lang} onChangeLang={onChangeLang} />
          </div>
          <div className="absolute bottom-9 left-5 right-5 text-white">
            <h1 className="animate-rise font-serif text-[30px] leading-tight">{t.hello}</h1>
            <p className="mt-1 animate-rise text-[13.5px] text-white/85 [animation-delay:.08s]">{t.helloSub}</p>
          </div>
        </div>

        <div className="relative z-10 -mt-5 px-4">
          {/* Room */}
          <button type="button" onClick={onPickRoom} className="tap flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left shadow-float hover:border-accent/60">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-accent-soft text-[15px] font-bold text-accent-hover">{room?.no ?? '?'}</span>
            <span className="min-w-0 flex-1">
              {branch && room ? (
                <>
                  <span className="block text-[14.5px] font-semibold text-dark">{branch.short[lang]} · {t.room} {room.no}</span>
                  <span className="block truncate text-[12px] text-muted">{room.bed[lang]} · {branch.address.split(',')[0]}</span>
                </>
              ) : (
                <>
                  <span className="block text-[14.5px] font-semibold text-dark">{t.chooseRoom}</span>
                  <span className="block truncate text-[12px] text-muted">{t.chooseRoomSub}</span>
                </>
              )}
            </span>
            <span className="flex min-h-[36px] flex-none items-center rounded-full border border-accent/40 px-3.5 text-[12.5px] font-semibold text-accent">{t.change}</span>
          </button>

          {room && <WifiCard room={room} t={t} />}

          <h2 className="mx-0.5 mb-2.5 mt-5 text-[11px] font-semibold uppercase tracking-[.16em] text-muted">{t.needs}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {CARDS.filter(c => c.key !== 'aircon' || hasAirconVideo(room)).map(({ key, icon: Icon, title, sub, sheet, href }) => {
              const inner = (
                <>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon size={19} /></span>
                  <span>
                    <span className="block text-[14px] font-semibold text-dark">{t[title]}</span>
                    <span className="block truncate text-[11.5px] text-muted">{t[sub]}</span>
                  </span>
                </>
              );
              return href ? (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={cardCls}>{inner}</a>
              ) : (
                <button key={key} type="button" onClick={() => onOpenSheet(sheet!)} className={`${cardCls} last:odd:col-span-2`}>{inner}</button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ask bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bg via-bg/90 to-transparent px-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-14">
        <div className="relative">
        <Mascot mood={waving ? 'wave' : 'idle'} size={72} className="absolute -top-[58px] left-3 z-10" />
        <button type="button" onClick={onOpenChat} className="tap pointer-events-auto relative flex h-14 w-full items-center gap-3 rounded-full border border-line bg-surface pl-5 pr-1.5 text-left shadow-float hover:border-accent/60">
          <span className="flex-1 truncate text-[14px] text-[#9C9488]">{t.askPlaceholder}</span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white"><IconArrow size={18} /></span>
        </button>
        </div>
      </div>
    </main>
  );
}
