import type { BranchId, ChatMsg, Lang } from './types.ts';
import { findBranch, findRoom, isBranchId } from './data.ts';

const LANG_KEY = 'sh_guest_lang';
const STAY_KEY = 'sh_guest_stay';
const chatKey = (b: BranchId) => `sh_chat_${b}`;
const MAX_STORED = 60;
const LANGS: Lang[] = ['vi', 'en', 'zh', 'ja', 'ko'];

export interface Stay { branch: BranchId; room: string }

function get(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function set(key: string, v: string | null) {
  try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch { /* private mode */ }
}

export function loadLang(): Lang | null {
  const v = get(LANG_KEY);
  return LANGS.includes(v as Lang) ? v as Lang : null;
}
export const saveLang = (l: Lang) => set(LANG_KEY, l);

/** Returns the saved stay only if that branch and room still exist. */
export function loadStay(): Stay | null {
  try {
    const v = JSON.parse(get(STAY_KEY) || 'null') as Partial<Stay> | null;
    if (!v || !isBranchId(v.branch)) return null;
    const b = findBranch(v.branch);
    if (!b || !findRoom(b, v.room)) return null;
    return { branch: v.branch, room: v.room as string };
  } catch { return null; }
}
export const saveStay = (s: Stay) => set(STAY_KEY, JSON.stringify(s));

export function loadChat(b: BranchId): ChatMsg[] {
  try {
    const v = JSON.parse(get(chatKey(b)) || '[]');
    return Array.isArray(v) ? (v as ChatMsg[]).filter(m => m && typeof m.text === 'string' && !m.streaming) : [];
  } catch { return []; }
}
export function saveChat(b: BranchId, msgs: ChatMsg[]) {
  const keep = msgs.filter(m => !m.streaming && !m.error && m.text).slice(-MAX_STORED);
  set(chatKey(b), keep.length ? JSON.stringify(keep) : null);
}
