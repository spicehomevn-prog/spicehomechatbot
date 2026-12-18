# Guest hub redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dark chat-only flow with a light "guest hub" (language select → home with room, WiFi, info cards → assistant chat with memory, streaming and inline videos).

**Architecture:** Structured data in `lib/data.ts` feeds both the UI cards and the system prompt. Pure helpers (`lib/reply.ts`, `lib/prompt.ts`, `lib/i18n.ts`) are tested with `node --test` (Node 26 strips TS types). The API route streams plain text from Claude; the client strips trailing `SEARCH:` / `VIDEO:` marker lines.

**Tech Stack:** Next.js 14 App Router, React 18, Tailwind 3.4, `@anthropic-ai/sdk` 0.51, Node 26 test runner.

**Spec:** `docs/superpowers/specs/2026-12-18-guest-hub-redesign-design.md`

## Global Constraints

- Colours: bg #FAFAF8, surface #FFF, dark #1A1A18, text #2C2C2A, muted #7A7A72, accent #C4773B, accent hover #A8622E, border #E8E4DC. No red.
- Fonts: Playfair Display (headings), Inter (body).
- 5 UI languages: vi, en, zh, ja, ko. Vietnamese addresses the guest as "bạn".
- Touch targets ≥ 44 px; hover only on pointer devices (`future.hoverOnlyWhenSupported`); animate transform/opacity only; honour `prefers-reduced-motion`; real `<button>`s.
- Model `claude-haiku-5-5`. History: last 20 turns.
- Language screen only on first visit. Cards: Nhận phòng, Ăn gì gần đây (→ https://spicehomevn.netlify.app/local-guide), Giặt đồ, Nội quy, Nước nóng (video), Liên hệ host. No projector anywhere; rooms list TV.
- Videos (Drive ids): cs1-checkin `1_ltHC3fyG2u5IXnRFOk1pFmLG-rTenJ-`, cs2-checkin `1tZzD38teFLi3Y5pVpkdtPOVGMj2az18W`, hot-water `1G9CLoy1CRDlfwvBH-1t_xR1CFFB5bi_U`. Embed `https://drive.google.com/file/d/<id>/preview`.

## Review Focus

- Saved room no longer exists in data (old localStorage) → fall back to room picker, no crash.
- Model writes `VIDEO:` with an unknown key, or the marker arrives split across stream chunks → never shown as raw text; unknown key ignored.
- API error / network drop mid-stream → bubble shows a friendly error in the UI language, composer re-enabled.
- Very long chat history in localStorage → only last 20 turns sent; storage capped at 60 messages.
- Guest switches branch → chat history of the other branch is not mixed in.

---

### Task 1: Data, prompt, reply parser, i18n (+ tests)

**Files:** Create `lib/data.ts`, `lib/reply.ts`, `lib/i18n.ts`, `tests/*.test.ts`; rewrite `lib/types.ts`, `lib/prompt.ts`; delete `lib/properties.ts`.

**Interfaces (produces):**
- `types.ts`: `Lang`, `BranchId = 'cs1'|'cs2'`, `VideoKey = 'cs1-checkin'|'cs2-checkin'|'hot-water'`, `Room {no, bed, wifiName, wifiPass}`, `Branch`, `ChatMsg {id, role:'guest'|'bot', text, searchQuery?, video?, error?}`, `ApiTurn {role:'user'|'assistant', content}`.
- `data.ts`: `VIDEOS: Record<VideoKey,{driveId,title:Record<Lang,string>}>`, `BRANCHES: Branch[]`, `findBranch(id)`, `findRoom(branch,no)`, `LOCAL_GUIDE_URL`, `CONTACTS`.
- `reply.ts`: `parseReply(raw: string, done: boolean): {text: string; searchQuery: string; video: VideoKey | null}` — strips trailing marker lines; while streaming (`done=false`) also hides a last partial line that is a prefix of `SEARCH:`/`VIDEO:`.
- `prompt.ts`: `buildSystemPrompt(branch: Branch, room: Room | null, lang: Lang): string`.
- `i18n.ts`: `UI: Record<Lang, Strings>`; test checks every lang has every key non-empty.

- [ ] Tests: `parseReply('Hi\nSEARCH: pho near me', true)` → text `Hi`, searchQuery `pho near me`; `VIDEO: hot-water` → video `hot-water`; `VIDEO: nope` → null; partial `Hi\nVID` with done=false → text `Hi`; prompt for cs1 room 203 contains `R202` and `124tht@saigon` and not `máy chiếu`; every room in data has wifi; i18n completeness.
- [ ] Run `node --test tests/` → FAIL, implement, → PASS. Commit.

### Task 2: Streaming chat API

**Files:** Rewrite `app/api/chat/route.ts`.
- Request `{branchId, room, lang, messages: ApiTurn[]}`; 400 if branch unknown or messages empty/last not user; keep last 20; `client.messages.stream({model:'claude-haiku-5-5', max_tokens:1500, system, messages})`; respond `text/plain; charset=utf-8` ReadableStream of text deltas; errors → 500 JSON before streaming starts.
- [ ] Verify with curl against dev server: streamed Vietnamese reply. Commit.

### Task 3: Hub UI (language select, home, sheets)

**Files:** Rewrite `components/GuestApp.tsx`, `LangSelect.tsx`, `LangToggle.tsx`; create `Home.tsx`, `RoomPicker.tsx`, `Sheet.tsx`, `InfoSheets.tsx`, `VideoPlayer.tsx`, `Icons.tsx`, `lib/storage.ts`; delete `WelcomeScreen.tsx`, `PropertySelect.tsx`; update `tailwind.config.ts`, `globals.css`, `app/layout.tsx`; add `public/images/house.jpg`.
- [ ] Screenshot at 375×812: lang select, home, each sheet. Commit.

### Task 4: Chat UI

**Files:** Rewrite `ChatScreen.tsx`, `MessageBubble.tsx`.
- Chips (3 per lang), streaming render via `parseReply(raw,false)`, inline `VideoPlayer` when `video`, Google search button, "new chat", history in localStorage per branch (`sh_chat_<branch>`, cap 60).
- [ ] Manual run: ask "nước nóng dùng sao?" → video in bubble; follow-up question uses context. Commit.

### Task 5: Verify

- [ ] `node --test tests/`, `npx`-free `node node_modules/typescript/lib/tsc.js --noEmit`, `node node_modules/next/dist/bin/next lint`, `next build` all pass; screenshots 375×812 + desktop.
