'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiTurn, Branch, ChatMsg, Lang, Room } from '@/lib/types.ts';
import { UI } from '@/lib/i18n.ts';
import { parseReply } from '@/lib/reply.ts';
import { loadChat, saveChat } from '@/lib/storage.ts';
import MessageBubble from './MessageBubble';
import Mascot, { MOOD_MS, type MascotMood } from './Mascot';
import { IconArrow, IconBack, IconRefresh } from './Icons';

interface Props {
  lang: Lang;
  branch: Branch;
  room: Room | null;
  onBack: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export default function ChatScreen({ lang, branch, room, onBack }: Props) {
  const t = UI[lang];
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => loadChat(branch.id));
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [oneShot, setOneShot] = useState<'wave' | 'happy' | null>('wave');
  const mood: MascotMood = oneShot ?? (busy ? 'think' : 'idle');

  useEffect(() => {
    if (!oneShot) return;
    const id = setTimeout(() => setOneShot(null), MOOD_MS[oneShot]);
    return () => clearTimeout(id);
  }, [oneShot]);

  useEffect(() => { saveChat(branch.id, msgs); }, [branch.id, msgs]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }); }, [msgs]);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 130) + 'px';
  }, [draft]);

  const patch = (id: string, p: Partial<ChatMsg>) => setMsgs(prev => prev.map(m => (m.id === id ? { ...m, ...p } : m)));

  const send = useCallback(async (textIn?: string) => {
    const text = (textIn ?? draft).trim();
    if (!text || busy) return;
    const guest: ChatMsg = { id: uid(), role: 'guest', text };
    const botId = uid();
    const history: ApiTurn[] = [...msgs.filter(m => !m.error && m.text), guest].map(m => ({
      role: m.role === 'guest' ? 'user' : 'assistant',
      content: m.text,
    }));
    setMsgs(prev => [...prev, guest, { id: botId, role: 'bot', text: '', streaming: true }]);
    setDraft('');
    setBusy(true);

    const ctrl = new AbortController();
    abort.current = ctrl;
    let raw = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branchId: branch.id, room: room?.no ?? null, lang, messages: history }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += dec.decode(value, { stream: true });
        patch(botId, { text: parseReply(raw, false).text });
      }
      const r = parseReply(raw, true);
      if (!r.text && !r.video) throw new Error('empty reply');
      patch(botId, { text: r.text, searchQuery: r.searchQuery || undefined, video: r.video, streaming: false });
      setOneShot('happy');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const partial = parseReply(raw, true).text;
      patch(botId, { text: partial ? `${partial}\n\n${t.error}` : t.error, streaming: false, error: true });
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }, [draft, busy, msgs, branch.id, room, lang, t.error]);

  const newChat = () => { abort.current?.abort(); setBusy(false); setMsgs([]); setOneShot('wave'); input.current?.focus(); };

  return (
    <main className="fullh mx-auto flex max-w-md flex-col bg-bg sm:border-x sm:border-line">
      <header className="flex flex-none items-center gap-2.5 border-b border-line bg-surface px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <button type="button" onClick={onBack} aria-label={t.back} className="tap flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:border-accent hover:text-accent">
          <IconBack size={18} />
        </button>
        <span className="flex h-11 w-11 flex-none items-end justify-center overflow-hidden rounded-full bg-accent-soft"><Mascot mood={mood} size={44} className="translate-y-0.5" /></span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-semibold text-dark">{t.assistant}</div>
          <div className="flex items-center gap-1.5 truncate text-[11.5px] text-[#5E9E6E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5E9E6E]" />
            <span className="sr-only">{t.online} · </span>{branch.short[lang]}{room ? ` · ${t.room} ${room.no}` : ''}
          </div>
        </div>
        {msgs.length > 0 && (
          <button type="button" onClick={newChat} aria-label={t.newChat} title={t.newChat} className="tap flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-bg hover:text-accent">
            <IconRefresh size={18} />
          </button>
        )}
      </header>

      <div ref={scroller} className="thin-scroll flex flex-1 flex-col gap-3 overflow-y-auto px-3.5 py-4" aria-live="polite">
        <div className="flex items-end gap-1 self-start">
          <Mascot mood={mood} size={104} className="-mb-1 -ml-2 flex-none" />
          <div className="mb-3 max-w-[230px] rounded-[18px] rounded-bl-[5px] border border-line bg-surface px-4 py-2.5 text-[14px] leading-relaxed text-ink">{t.botHello}</div>
        </div>
        {msgs.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {[t.chip1, t.chip2, t.chip3].map(c => (
              <button key={c} type="button" onClick={() => send(c)} className="tap min-h-[40px] rounded-full border border-accent/45 bg-accent-soft px-3.5 text-left text-[13px] font-medium text-accent-hover hover:border-accent">
                {c}
              </button>
            ))}
          </div>
        )}
        {msgs.map(m => <MessageBubble key={m.id} m={m} lang={lang} />)}
      </div>

      <form
        className="flex flex-none items-end gap-2.5 border-t border-line bg-surface px-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-2.5"
        onSubmit={e => { e.preventDefault(); send(); }}
      >
        <textarea
          ref={input}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
          placeholder={t.chatPlaceholder}
          rows={1}
          aria-label={t.chatPlaceholder}
          className="max-h-[130px] min-h-[46px] flex-1 resize-none rounded-[23px] border border-line bg-bg px-4 py-3 text-[16px] leading-snug text-ink outline-none placeholder:text-[#9C9488] focus:border-accent/60"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          aria-label={t.send}
          className="tap flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover disabled:bg-[#D9C7B5]"
        >
          <IconArrow size={18} />
        </button>
      </form>
    </main>
  );
}
