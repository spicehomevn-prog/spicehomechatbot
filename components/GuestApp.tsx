'use client';
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/types.ts';
import { findBranch, findRoom } from '@/lib/data.ts';
import { loadLang, loadStay, saveLang, saveStay, type Stay } from '@/lib/storage.ts';
import LangSelect from './LangSelect';
import Home from './Home';
import ChatScreen from './ChatScreen';
import RoomPicker from './RoomPicker';
import InfoSheet, { type SheetId } from './InfoSheets';

export default function GuestApp() {
  const [ready, setReady] = useState(false);
  const [lang, setLang] = useState<Lang | null>(null);
  const [stay, setStay] = useState<Stay | null>(null);
  const [view, setView] = useState<'home' | 'chat'>('home');
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [picker, setPicker] = useState<null | 'home' | 'chat'>(null);

  useEffect(() => {
    const l = loadLang();
    const s = loadStay();
    setLang(l);
    setStay(s);
    if (l && !s) setPicker('home');
    setReady(true);
  }, []);

  useEffect(() => { if (lang) document.documentElement.lang = lang; }, [lang]);

  if (!ready) return <div className="fullh bg-bg" />;

  const changeLang = (l: Lang) => { saveLang(l); setLang(l); };

  if (!lang) {
    return <LangSelect onSelect={l => { changeLang(l); if (!stay) setPicker('home'); }} />;
  }

  const branch = stay ? findBranch(stay.branch) : null;
  const room = branch && stay ? findRoom(branch, stay.room) : null;

  const pick = (s: Stay) => {
    saveStay(s);
    setStay(s);
    setView(picker === 'chat' ? 'chat' : view);
    setPicker(null);
  };

  const openChat = () => (branch ? setView('chat') : setPicker('chat'));
  const openSheet = (id: SheetId) => (branch ? setSheet(id) : setPicker('home'));

  return (
    <>
      {view === 'chat' && branch ? (
        <ChatScreen key={branch.id} lang={lang} branch={branch} room={room} onBack={() => setView('home')} />
      ) : (
        <Home
          lang={lang}
          branch={branch}
          room={room}
          onChangeLang={changeLang}
          onPickRoom={() => setPicker('home')}
          onOpenSheet={openSheet}
          onOpenChat={openChat}
        />
      )}
      {sheet && branch && <InfoSheet id={sheet} lang={lang} branch={branch} room={room} onClose={() => setSheet(null)} />}
      {picker && <RoomPicker lang={lang} current={stay} onPick={pick} onClose={() => setPicker(null)} />}
    </>
  );
}
