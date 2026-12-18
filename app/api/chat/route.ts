import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt } from '@/lib/prompt.ts';
import { findBranch, findRoom } from '@/lib/data.ts';
import type { ApiTurn, Lang } from '@/lib/types.ts';

export const runtime = 'nodejs';

const MAX_TURNS = 20;
const MAX_CHARS = 2000;
const LANGS: Lang[] = ['vi', 'en', 'zh', 'ja', 'ko'];

interface Body {
  branchId?: string;
  room?: string | null;
  lang?: string;
  messages?: ApiTurn[];
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }

  let body: Body;
  try { body = await request.json() as Body; } catch { return Response.json({ error: 'Bad JSON' }, { status: 400 }); }

  const branch = findBranch(body.branchId);
  const lang: Lang = LANGS.includes(body.lang as Lang) ? body.lang as Lang : 'vi';
  const turns = (Array.isArray(body.messages) ? body.messages : [])
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_TURNS);
  // The API needs the conversation to start with the guest.
  while (turns.length && turns[0].role !== 'user') turns.shift();

  if (!branch || !turns.length || turns[turns.length - 1].role !== 'user') {
    return Response.json({ error: 'Missing branch or message' }, { status: 400 });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const stream = client.messages.stream({
    model: 'claude-haiku-5-5',
    max_tokens: 1500,
    system: buildSystemPrompt(branch, findRoom(branch, body.room), lang),
    messages: turns,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const ev of stream) {
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(ev.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        console.error('Chat stream error:', err instanceof Error ? err.message : err);
        controller.error(err);
      }
    },
    cancel() { stream.abort(); },
  });

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
