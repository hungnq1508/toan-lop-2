/**
 * Trang độc lập "Ôn Tiếng Anh lớp 2" (tieng-anh.html): nội dung, chọn đề, hai đồng hồ,
 * làm tiếp bài dở, không lộ đáp án, tính độc lập với hai trang kia.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { UNITS, WORDS, SENTENCES, BANK } from '../tieng-anh/js/content.js';
import { pickWords, pickSentences } from '../tieng-anh/js/picker.js';
import * as T from '../tieng-anh/js/timer.js';
import { itemView, resultRows, score, toSpeech } from '../tieng-anh/js/view.js';
import { normalize } from '../tieng-anh/js/store.js';
import { chooseVoice, voiceOptions } from '../tieng-anh/js/speech.js';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const uniq = (a) => new Set(a).size === a.length;
const unitOf = Object.fromEntries([...WORDS, ...SENTENCES].map((x) => [x.id, x.unit]));
const entry = (type, ids, marks = {}) => ({ type, finishedAt: 1, usedSec: 1, reached: ids.length, ids, marks });

/** Ngẫu nhiên lặp lại được, để lỗi (nếu có) tái hiện được. */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- 1. Nội dung */

test('Từ vựng: 24 từ, mỗi unit 3 từ, id và nghĩa không trùng', () => {
  assert.equal(WORDS.length, 24);
  for (const u of Object.keys(UNITS)) assert.equal(WORDS.filter((w) => w.unit === +u).length, 3, `unit ${u}`);
  assert.equal(Object.keys(UNITS).length, 8);
  assert.ok(uniq(WORDS.map((w) => w.id)) && uniq(WORDS.map((w) => w.vi)) && uniq(WORDS.map((w) => w.en)));
});

test('Câu: 48 câu, mỗi unit ít nhất 5, không trùng, đủ dấu kết thúc, hỏi – đáp khớp số dòng', () => {
  assert.equal(SENTENCES.length, 48);
  for (const u of Object.keys(UNITS)) assert.ok(SENTENCES.filter((s) => s.unit === +u).length >= 5, `unit ${u}`);
  assert.ok(uniq(SENTENCES.map((s) => s.id)) && uniq(SENTENCES.map((s) => s.vi.join('|'))));
  for (const s of SENTENCES) {
    assert.equal(s.en.length, s.vi.length, s.id);
    for (const l of [...s.en, ...s.vi]) assert.match(l, /^\p{Lu}.*[.?!]$/u, `${s.id}: ${l}`);
  }
});

/* ---------------------------------------------------------------- 2–4. Chọn đề */

test('Chọn từ: 1.000 chuỗi bài luôn 20 từ khác nhau, mỗi unit ≥ 2, hai bài liền nhau đủ 24 từ', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const rnd = rng(seed);
    const history = [];
    for (let n = 0; n < 4; n++) {
      const ids = pickWords(WORDS, history, rnd);
      assert.ok(ids.length === 20 && uniq(ids));
      for (const u of Object.keys(UNITS)) assert.ok(ids.filter((id) => unitOf[id] === +u).length >= 2);
      if (n) assert.equal(new Set([...ids, ...history.findLast((h) => h.type === 'word').ids]).size, 24, `seed ${seed}`);
      history.push(entry('word', ids, Object.fromEntries(ids.map((id) => [id, rnd() < 0.5]))));
      history.push(entry('sentence', pickSentences(SENTENCES, history, rnd))); // bài câu xen giữa không ảnh hưởng
    }
  }
});

test('Chọn câu: 1.000 chuỗi bài luôn 5 câu thuộc 5 unit, hai bài liền nhau đủ 8 unit', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const rnd = rng(seed);
    const history = [];
    for (let n = 0; n < 4; n++) {
      const ids = pickSentences(SENTENCES, history, rnd);
      const us = ids.map((id) => unitOf[id]);
      assert.ok(ids.length === 5 && uniq(us));
      if (n) assert.equal(new Set([...us, ...history.at(-1).ids.map((id) => unitOf[id])]).size, 8, `seed ${seed}`);
      history.push(entry('sentence', ids));
    }
  }
});

test('Chọn câu: trong một unit, câu lâu chưa ra được ưu tiên', () => {
  const rnd = rng(7);
  const history = [];
  const count = {};
  for (let n = 0; n < 40; n++) {
    const ids = pickSentences(SENTENCES, history, rnd);
    for (const id of ids) count[id] = (count[id] ?? 0) + 1;
    history.push(entry('sentence', ids));
  }
  for (const u of Object.keys(UNITS)) {
    const c = SENTENCES.filter((s) => s.unit === +u).map((s) => count[s.id] ?? 0);
    assert.ok(Math.max(...c) - Math.min(...c) <= 1, `unit ${u}: ${c}`);
  }
});

test('Từ tự chấm ✗ được ưu tiên hơn từ chấm ✓ và từ chưa chấm', () => {
  for (let seed = 0; seed < 300; seed++) {
    const rnd = rng(seed);
    const ids = pickWords(WORDS, [], rnd);
    // mỗi unit tối đa một từ ✗, nên luôn còn đủ từ khác để bỏ bớt
    const wrong = Object.keys(UNITS).map((u) => ids.find((id) => unitOf[id] === +u));
    const marks = Object.fromEntries(ids.filter((_, i) => i % 2).map((id) => [id, true]));
    for (const id of wrong) marks[id] = false;
    const nextIds = pickWords(WORDS, [entry('word', ids, marks)], rnd);
    for (const id of wrong) assert.ok(nextIds.includes(id), `seed ${seed}: thiếu ${id}`);
  }
});

/* ---------------------------------------------------------------- 5. Đồng hồ (mục 4.8 và 4.7) */

const SEC = 1000;
const ids20 = WORDS.slice(0, 20).map((w) => w.id);

/** Cho đồng hồ chạy tới `until` theo nhịp 200 ms (lệch pha để giống máy thật), gom âm thanh. */
function run(s, from, until, sounds = []) {
  let prev = from;
  for (let t = from + 137; t <= until; t += 200) {
    const r = T.tick(s, prev, t);
    prev = t;
    s = r.session;
    if (r.sound) sounds.push(r.sound);
    if (r.timeUp) return { s, timeUp: t, sounds };
  }
  return { s, timeUp: null, sounds };
}

test('Đồng hồ 1: dùng hết giờ cả 20 từ → hết bài đúng 20:00, chỉ có chuông dài', () => {
  const { s, timeUp, sounds } = run(T.start('word', ids20, 0), 0, 1300 * SEC);
  assert.ok(timeUp >= 1200 * SEC && timeUp < 1200.2 * SEC);
  assert.equal(s.frontier, 19);
  assert.equal(sounds.at(-1), 'examEnd');
  // từ 19 hết giờ đúng lúc bài còn 1 phút: chỉ phát âm thanh của bài
  assert.equal(sounds.filter((x) => x === 'itemEnd').length, 18);
  assert.equal(sounds.filter((x) => x === 'examWarn').length, 1);
  assert.equal(sounds.filter((x) => x === 'itemWarn').length, 20);
  assert.equal(T.usedSec(s, timeUp), 1200);
});

test('Đồng hồ 2: 10 từ đầu mỗi từ 40 giây → còn 13:20', () => {
  let s = T.start('word', ids20, 0);
  for (let i = 1; i <= 10; i++) s = T.next(s, i * 40 * SEC);
  assert.equal(s.view, 10);
  assert.equal(T.clock(T.examLeft(s, 400 * SEC)), '13:20');
  assert.equal(T.clock(T.itemLeft(s, 400 * SEC)), '1:00');
});

test('Đồng hồ 3: lùi từ 8 về từ 5 trong 30 giây → từ 8 vẫn còn 0:45', () => {
  let s = T.start('word', ids20, 0);
  for (let i = 1; i <= 7; i++) s = T.next(s, i * SEC);
  let t = 22 * SEC; // từ 8 đã dùng 15 giây
  const before = T.examLeft(s, t);
  s = T.back(T.back(T.back(s, t), t), t);
  assert.equal(s.view, 4);
  assert.ok(T.isReviewing(s));
  assert.equal(s.itemEndsAt, null);
  t += 30 * SEC;
  assert.deepEqual(T.tick(s, t - 200, t).session, s);
  for (const back of [T.goTo(s, s.frontier, t), T.next(T.next(T.next(s, t), t), t)]) {
    assert.equal(back.view, 7);
    assert.equal(T.itemLeft(back, t), 45 * SEC);
    assert.equal(T.examLeft(back, t), before - 30 * SEC);
  }
});

test('Đồng hồ 4: không có thời gian dư mà xem lại 30 giây → hết bài khi từ 20 còn 0:30', () => {
  let { s } = run(T.start('word', ids20, 0), 0, 435 * SEC);
  assert.equal(s.view, 7);
  s = T.back(s, 435 * SEC);
  s = T.next(s, 465 * SEC);
  const end = run(s, 465 * SEC, 1300 * SEC);
  assert.equal(end.s.frontier, 19);
  assert.ok(Math.abs(T.itemLeft(end.s, 1200 * SEC) - 30 * SEC) < 200);
});

test('Đồng hồ 5: mỗi từ 45 giây → đi hết ở 15:00, còn 5:00', () => {
  let s = T.start('word', ids20, 0);
  for (let i = 1; i <= 20; i++) s = T.next(s, i * 45 * SEC);
  assert.ok(T.isDone(s) && s.view === 20 && s.itemEndsAt === null);
  assert.equal(T.clock(T.examLeft(s, 900 * SEC)), '5:00');
  assert.equal(T.next(s, 900 * SEC), s);
  const review = T.goTo(s, 0, 900 * SEC);
  assert.ok(T.isReviewing(review) && review.itemEndsAt === null);
  // hết giờ bài khi đang xem lại
  assert.equal(T.tick(review, 1199.9 * SEC, 1200 * SEC).timeUp, true);
});

test('Trang bị ẩn lâu: chỉ sang một mục, mục đó đủ giờ, đồng hồ bài vẫn trừ đủ', () => {
  const s = T.start('word', ids20, 0);
  const back = 300 * SEC;
  const r = T.tick(s, 10 * SEC, back);
  assert.equal(r.session.frontier, 1);
  assert.equal(T.itemLeft(r.session, back), 60 * SEC);
  assert.equal(T.examLeft(r.session, back), 900 * SEC);
  assert.equal(T.tick(r.session, back, back + 200).advanced, false);
});

test('Bài Câu: 5 câu, mỗi câu 3:00, tổng 15:00; lùi không quá câu đầu, không nhảy cóc', () => {
  const s = T.start('sentence', SENTENCES.slice(0, 5).map((x) => x.id), 0);
  assert.equal(T.clock(T.examLeft(s, 0)), '15:00');
  assert.equal(T.clock(T.itemLeft(s, 0)), '3:00');
  assert.equal(T.back(s, 5), s);
  assert.equal(T.goTo(s, 3, 5), s);
});

test('Hiển thị thời gian', () => {
  assert.equal(T.clock(59_001), '1:00');
  assert.equal(T.clock(0), '0:00');
  assert.equal(T.duration(1000), '16 phút 40 giây');
  assert.equal(T.duration(1200), '20 phút');
  assert.equal(T.duration(5), '5 giây');
});

/* ---------------------------------------------------------------- 6. Lưu và làm tiếp */

test('Làm tiếp bài dở: lưu rồi đọc lại đúng mục, đúng giờ; hết giờ thì kết thúc', () => {
  let s = T.start('word', ids20, 0);
  s = T.next(T.next(s, 20 * SEC), 40 * SEC);
  for (const x of [s, T.back(s, 50 * SEC)]) {
    const again = normalize(JSON.parse(JSON.stringify({ session: x }))).session;
    assert.deepEqual(again, x);
    const r = T.tick(again, 60 * SEC, 60 * SEC);
    assert.equal(r.timeUp, false);
    assert.equal(r.session.view, x.view);
    assert.equal(T.tick(again, 5000 * SEC, 5000 * SEC).timeUp, true);
  }
});

test('Dữ liệu hỏng về mặc định, lịch sử giữ 50 bài gần nhất', () => {
  const empty = { v: 1, sound: true, voice: true, viVoice: null, session: null, history: [] };
  const good = T.start('word', ids20, 0);
  for (const bad of [null, 5, 'x', [], { session: [], history: {} }, { history: [null, { type: 'toString', ids: [] }] }]) {
    assert.deepEqual(normalize(bad), empty);
  }
  for (const patch of [{ type: 'constructor' }, { ids: ['la'] }, { ids: [] }, { view: 3 }, { frontier: -1 }, { itemEndsAt: null }, { endsAt: 'x' }]) {
    assert.equal(normalize({ session: { ...good, ...patch } }).session, null, JSON.stringify(patch));
  }
  const history = Array.from({ length: 60 }, (_, i) => ({ ...entry('word', ids20, { [ids20[0]]: true, la: true }), finishedAt: i }));
  const out = normalize({ history }).history;
  assert.equal(out.length, 50);
  assert.equal(out[0].finishedAt, 10);
  assert.deepEqual(out[0].marks, { [ids20[0]]: true });
});

/* ---------------------------------------------------------------- 7. Không lộ đáp án, kết quả */

test('Màn hình Làm bài không có tiếng Anh, id hay tên unit', () => {
  for (const type of ['word', 'sentence']) {
    const ids = BANK[type].map((x) => x.id);
    ids.forEach((id, view) => {
      const v = itemView({ type, ids, view, frontier: view });
      assert.deepEqual(Object.keys(v).sort(), ['lines', 'no', 'speech', 'total']);
      const text = JSON.stringify(v);
      const x = BANK[type][view];
      assert.ok(!text.includes(id) && !text.includes(UNITS[x.unit]));
      // "pizza" và "van" là chữ có sẵn trong nghĩa tiếng Việt đã duyệt ở Phụ lục A
      for (const en of [].concat(x.en)) if (!['pizza', 'van'].includes(en)) assert.ok(!text.includes(en), `${id} lộ "${en}"`);
    });
  }
  const html = read('tieng-anh.html');
  for (const w of WORDS) assert.ok(!new RegExp(`\\b${w.en}\\b`, 'i').test(html.replace(/<[^>]+>/g, ' ')), w.en);
});

test('Giọng đọc: có ghi chú, bỏ ngoặc và gạch đầu dòng', () => {
  assert.equal(toSpeech(['mì ống (mì Ý)']), 'mì ống, mì Ý');
  assert.equal(toSpeech(['– Có con cáo nào không?', '– Có.']), 'Có con cáo nào không? Có.');
});

test('Chọn giọng: nhớ giọng đã chọn, mất giọng thì về mặc định, không lẫn thứ tiếng khác', () => {
  const v = (voiceURI, name, lang, def = false) => ({ voiceURI, name, lang, default: def });
  const all = [v('e', 'Samantha', 'en-US', true), v('a', 'Linh', 'vi-VN'), v('b', 'Linh', 'vi_VN'), v('x', 'Khác', 'vil-XX')];
  assert.equal(chooseVoice(all, 'vi').voiceURI, 'a');
  assert.equal(chooseVoice(all, 'vi', 'b').voiceURI, 'b');
  assert.equal(chooseVoice(all, 'vi', 'đã gỡ').voiceURI, 'a');
  assert.equal(chooseVoice(all, 'vi', 'e').voiceURI, 'a');
  assert.equal(chooseVoice([], 'vi', 'a'), null);
  assert.deepEqual(voiceOptions(all, 'vi'), [{ uri: 'a', name: 'Linh' }, { uri: 'b', name: 'Linh (2)' }]);
  assert.equal(normalize({ viVoice: 'b' }).viVoice, 'b');
  assert.equal(normalize({ viVoice: 5 }).viVoice, null);
});

test('Kết quả: đúng thứ tự, đủ Việt – Anh, nhãn chưa làm tới, điểm chỉ hiện khi chấm hết', () => {
  const rows = resultRows({ type: 'word', ids: ids20, reached: 8 });
  assert.deepEqual(rows.map((r) => r.id), ids20);
  assert.deepEqual(rows[0], { id: 'u1-pasta', no: 1, unit: 1, vi: ['mì ống (mì Ý)'], en: ['pasta'], speech: 'pasta', opened: true });
  assert.equal(rows.filter((r) => !r.opened).length, 12);
  assert.equal(score({ ids: ['a', 'b'], marks: { a: true } }), null);
  assert.equal(score({ ids: ['a', 'b'], marks: { a: true, b: false } }), 1);
});

/* ---------------------------------------------------------------- 8. Độc lập */

const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

test('Độc lập: không import từ trang khác, chỉ dùng khoá ta2:, hai trang kia không nhắc tới', () => {
  for (const f of walk('tieng-anh').filter((x) => x.endsWith('.js'))) {
    const src = read(f);
    for (const m of src.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) assert.match(m[1], /^\.\/[\w-]+\.js$/, `${f} import ${m[1]}`);
    assert.ok(!/['"`](tl2|emb):/.test(src), f);
  }
  assert.match(read('tieng-anh/js/store.js'), /KEY = 'ta2:data'/);
  const others = ['index.html', 'manifest.json', 'em-be.html', 'em-be.webmanifest', ...walk('js'), ...walk('css'), ...walk('em-be')];
  for (const f of others.filter((x) => /\.(js|css|html|json|webmanifest)$/.test(x))) assert.ok(!/tieng-anh|ta2:/.test(read(f)), f);
});

test('Manifest riêng: tên, trang mở, biểu tượng đúng kích thước', () => {
  const m = JSON.parse(read('tieng-anh.webmanifest'));
  assert.equal(m.short_name, 'Tiếng Anh');
  assert.equal(m.start_url, './tieng-anh.html');
  assert.equal(m.id, './tieng-anh.html');
  for (const i of m.icons) {
    const png = fs.readFileSync(path.join(root, i.src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes);
  }
});
