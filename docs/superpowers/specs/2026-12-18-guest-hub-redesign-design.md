# Guest chat redesign: "Sổ tay khách" + trợ lý

Date: 2026-12-18 · Approved direction by Hailey (owner)

## Why

Guests open this link at the moment they need something: at the gate, in the room
looking for WiFi, or deciding where to eat. Today they must pass a language screen,
a 1.8 s splash, a property picker, then type a question into an empty chat. The
answers they need most (WiFi, door, check-in, food) should be one tap away, with the
AI assistant for everything else.

## Goals

- Most common needs answered without typing: WiFi of *their* room, how to get in,
  check-in/out times, food nearby, house rules, contact host.
- Assistant that remembers the conversation and knows the guest's branch + room.
- Replies appear as they are written (real streaming), not after a wait.
- Mobile first (375×812), touch targets ≥ 44 px, light and warm look.

## Non-goals

- No booking, payment, or calendar features.
- No login / guest verification (link is shared only with booked guests).
- No CMS: data stays in TypeScript files.

## Anti-goals

- Guest has to type to find the WiFi password.
- Bot answers about the wrong branch/room, or invents facts not in the data.
- Red colour anywhere; sterile/corporate look.

## Flow (decided)

1. **Language select** — kept (owner's request). Shown on the first visit only;
   the choice is saved, returning guests go straight to step 2. Restyled to the
   new light look. The 1.8 s auto splash is removed (my call — it only delays).
   Change language any time from the top-right toggle.
2. **Home (guest hub)**
   - Header photo of the house (copied from the website's `public/images/common/`
     into `public/images/`), greeting "Chào bạn 👋".
   - Branch + room picker (CS1: 101, 102, 103, 201, 203 · CS2: 121, 221, 222, 321),
     chosen once and remembered; "Đổi" to change.
   - Large tap cards:
     - **WiFi phòng bạn** — network + password, Copy button.
     - **Nhận phòng** — "Hướng dẫn tự nhận phòng 24/24" video (CS1), check-in video + Maps + car note (CS2),
       rooftop door code instructions (CS2), check-in 14:00 / check-out 11:00.
     - **Ăn gì gần đây** — opens the website local guide https://spicehomevn.netlify.app/local-guide in a new tab (no sheet). The assistant still knows the food/vegetarian/shopping lists.
     - **Nước nóng** — opens the hot-water how-to video (Drive id `1G9CLoy1CRDlfwvBH-1t_xR1CFFB5bi_U`) in a sheet with the inline player; video key `hot-water`, also shown inline in chat when guests ask about hot water / the water heater. Both branches (assumed).
     - **Nội quy**, **Giặt đồ**. (No projector card: all rooms now have a TV — owner, 2026-12-18. Remove the projector video and projector mentions from the data and prompt; room amenities list TV.)
     - **Liên hệ host** — call / Zalo / WhatsApp buttons for Hải and Thanh.
     Each card opens a bottom sheet with the details.
3. **Assistant** — a fixed "Hỏi trợ lý…" bar at the bottom of Home opens the chat
   (full-screen sheet on phone). Suggested question chips when empty. Keeps
   existing Google-search button behaviour.

## Assistant behaviour

- Send full conversation history (last ~20 turns) to the API, plus branch + room.
- Stream the reply as plain text; an optional final line `SEARCH: <query>` is
  stripped by the client and turned into the Google search button (replaces the
  JSON format, which cannot stream).
- **Inline videos (owner request):** when a reply is about a how-to that has a
  video (CS1 self check-in 24/24 video, CS2 check-in video, hot-water video), the chat
  shows a video player inside the bot bubble that plays in place, instead of a
  bare Drive link. Videos are known by key in the data (e.g. `cs1-gate`); the bot
  ends its reply with an optional line `VIDEO: <key>`, stripped by the client
  like `SEARCH:`. Player = Google Drive embed `https://drive.google.com/file/d/<id>/preview`
  in a 9:16 or 16:9 frame (files must stay "anyone with the link can view"), with a
  "Mở trong Drive" fallback link. The same player is used in the "Nhận phòng" sheet.
  CS1 "Hướng dẫn tự nhận phòng 24/24" video: id `1_ltHC3fyG2u5IXnRFOk1pFmLG-rTenJ-`.
- Model `claude-haiku-5-5`.
- Chat history saved in localStorage per branch; "Cuộc trò chuyện mới" clears it.
- Prompt rules kept: reply in the guest's language, "bạn" in Vietnamese, bullet
  lists for places, no red, never invent facts.

## Data (decided shape)

Split `lib/properties.ts` into structured data so the cards and the prompt share it:
`rooms` (number, bed, wifi ssid/password), `shared` lists (food, vegetarian,
shopping — written once, used by both branches), per-branch `access`, `laundry`,
`links`, `contacts`, `rules`. The prompt text is generated from this data.
Content updates the owner sends later go into these files.

## Look

Light background #FAFAF8, white cards with #E8E4DC border, accent #C4773B
(hover #A8622E), Playfair Display headings + Inter body, `rounded` kept soft but
modest, hover effects only on pointer devices, `:active` feedback on phones,
animate only transform/opacity, honour `prefers-reduced-motion`. Real `<button>`
elements everywhere. UI strings in all 5 languages (vi, en, zh, ja, ko).

## Approaches considered

1. **Hub + assistant (chosen)** — instant answers for common needs, chat for the rest.
2. **Restyle the existing chat only** — cheapest, but guests still type for WiFi.
3. **Static guide, no chat** — no API cost, but loses the 24/7 Q&A and 5 languages.

## Left to the builder

Exact card order/icons (inline SVG, no icon library added), bottom-sheet animation,
how chips are worded per language, Tailwind vs. existing inline styles (prefer
moving to Tailwind classes while rewriting).
