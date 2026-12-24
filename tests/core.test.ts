import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { parseReply } from '../lib/reply.ts';
import { buildSystemPrompt } from '../lib/prompt.ts';
import { BRANCHES, VIDEOS, findBranch, findRoom, bannerFor, hasAirconVideo } from '../lib/data.ts';
import { UI } from '../lib/i18n.ts';

test('parseReply extracts SEARCH marker', () => {
  const r = parseReply('Hi there\nSEARCH: pho near me', true);
  assert.equal(r.text, 'Hi there');
  assert.equal(r.searchQuery, 'pho near me');
  assert.equal(r.video, null);
});

test('parseReply extracts known VIDEO marker, ignores unknown', () => {
  assert.equal(parseReply('Xem video nhé\nVIDEO: hot-water', true).video, 'hot-water');
  const bad = parseReply('Xem nhé\nVIDEO: nope', true);
  assert.equal(bad.video, null);
  assert.equal(bad.text, 'Xem nhé');
});

test('parseReply handles both markers in any order', () => {
  const r = parseReply('Text\nVIDEO: cs1-checkin\nSEARCH: x', true);
  assert.equal(r.text, 'Text');
  assert.equal(r.video, 'cs1-checkin');
  assert.equal(r.searchQuery, 'x');
});

test('parseReply hides partial marker while streaming', () => {
  assert.equal(parseReply('Hi\nVID', false).text, 'Hi');
  assert.equal(parseReply('Hi\nSEARCH: pho n', false).text, 'Hi');
  assert.equal(parseReply('Hi\nS', false).text, 'Hi');
  // a normal sentence starting with S stays once done
  assert.equal(parseReply('Hi\nSee you', true).text, 'Hi\nSee you');
});

test('prompt for cs1 room 203 has its wifi and no projector', () => {
  const b = findBranch('cs1')!;
  const p = buildSystemPrompt(b, findRoom(b, '203'), 'vi');
  assert.match(p, /R202/);
  assert.match(p, /124tht@saigon/);
  assert.doesNotMatch(p, /máy chiếu|projector/i);
  assert.match(p, /VIDEO: hot-water/);
});

test('air conditioner video is offered only in the Daikin rooms 101, 102, 201', () => {
  assert.equal(parseReply('Xem video nhé\nVIDEO: aircon', true).video, 'aircon');
  const withVideo: string[] = [];
  for (const b of BRANCHES) {
    assert.doesNotMatch(buildSystemPrompt(b, null, 'vi'), /aircon|Daikin/);
    for (const r of b.rooms) {
      const offered = /VIDEO: aircon/.test(buildSystemPrompt(b, r, 'vi'));
      assert.equal(offered, hasAirconVideo(r), r.no);
      if (offered) withVideo.push(r.no);
    }
  }
  assert.deepEqual(withVideo.sort(), ['101', '102', '201']);
});

test('every room has wifi and every video id is set', () => {
  for (const b of BRANCHES) {
    assert.ok(b.rooms.length > 0);
    for (const r of b.rooms) assert.ok(r.wifiName && r.wifiPass, `${b.id} ${r.no}`);
  }
  for (const v of Object.values(VIDEOS)) assert.ok(v.driveId.length > 20);
});

test('every room has its own cover photo file', () => {
  const rooms = BRANCHES.flatMap(b => b.rooms);
  for (const r of [...rooms, null]) assert.ok(existsSync(`public${bannerFor(r)}`), r?.no ?? 'default');
  assert.equal(new Set(rooms.map(bannerFor)).size, rooms.length);
});

test('findRoom returns null for unknown room', () => {
  assert.equal(findRoom(findBranch('cs2')!, '999'), null);
  assert.equal(findBranch('zz'), null);
});

test('every language has every UI string', () => {
  const keys = Object.keys(UI.vi);
  for (const [lang, s] of Object.entries(UI)) {
    for (const k of keys) {
      const v = (s as Record<string, unknown>)[k];
      assert.ok(v !== undefined && v !== '', `${lang}.${k}`);
    }
  }
});

test('cs2 self check-in uses the lockbox with room key and key card', () => {
  const b = findBranch('cs2')!;
  assert.match(b.selfCheckin!.en, /lockbox passcode/i);
  assert.match(b.selfCheckin!.en, /key card/i);
  const p = buildSystemPrompt(b, findRoom(b, '121'), 'en');
  assert.match(p, /lockbox/i);
  assert.match(p, /thẻ từ|key card/i);
  assert.equal(findBranch('cs1')!.selfCheckin, undefined);
});

test('cs2 laundry warns about quiet hours 22:00–6:00', () => {
  const b = findBranch('cs2')!;
  assert.match(b.laundryNote!.vi, /22:00/);
  assert.match(b.laundryNote!.vi, /6:00/);
  assert.match(buildSystemPrompt(b, null, 'vi'), /22:00.*6:00/);
  assert.equal(findBranch('cs1')!.laundryNote, undefined);
});

test('prompt carries the full policy with fines', () => {
  const p = buildSystemPrompt(findBranch('cs1')!, null, 'vi');
  assert.match(p, /1\.000\.000đ\/người/);
  assert.match(p, /200\.000đ\/thẻ/);
  assert.match(p, /sạc xe điện/);
});
