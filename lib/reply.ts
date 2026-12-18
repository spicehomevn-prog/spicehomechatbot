import type { VideoKey } from './types.ts';
import { isVideoKey } from './data.ts';

const MARKERS = ['SEARCH:', 'VIDEO:'];

export interface ParsedReply {
  text: string;
  searchQuery: string;
  video: VideoKey | null;
}

/**
 * The assistant writes plain text, optionally ending with marker lines
 * `SEARCH: <query>` and/or `VIDEO: <key>`. Strip them off the end.
 * While streaming (`done` false) also hide a last line that could still
 * grow into a marker, so the guest never sees "VID…" flash on screen.
 */
export function parseReply(raw: string, done: boolean): ParsedReply {
  const lines = raw.replace(/\r/g, '').split('\n');
  let searchQuery = '';
  let video: VideoKey | null = null;

  while (lines.length) {
    const last = lines[lines.length - 1].trim();
    if (last === '') { lines.pop(); continue; }
    const upper = last.toUpperCase();
    if (upper.startsWith('SEARCH:')) {
      if (!searchQuery) searchQuery = last.slice(7).trim();
      lines.pop();
      continue;
    }
    if (upper.startsWith('VIDEO:')) {
      const key = last.slice(6).trim().toLowerCase();
      if (!video && isVideoKey(key)) video = key;
      lines.pop();
      continue;
    }
    if (!done && MARKERS.some(m => m.startsWith(upper))) { lines.pop(); continue; }
    break;
  }

  return { text: lines.join('\n').trim(), searchQuery: done ? searchQuery : '', video: done ? video : null };
}
