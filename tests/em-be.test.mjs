/**
 * Trang độc lập "Hành trình của em" (em-be.html): tính tuần, mốc sinh nhật con, trạng thái mốc,
 * kiểm tra ngày nhập, nội dung an toàn cho trẻ, sao lưu, tính độc lập với ứng dụng Toán.
 * Mọi ngày trong file này là ngày mẫu giả (bắt đầu 22/09/2026, sinh nhật 27/03), không phải ngày thật của gia đình:
 * kho mã công khai, ngày thật chỉ nhập trong Cài đặt trên máy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as C from '../em-be/js/calc.js';
import { START, WEEKS, weekData, HOLIDAYS, BIRTHDAY, BORN, FOOD_NOTE } from '../em-be/js/weeks.js';
import { DAYS, DAY_KINDS, FIRST_DAY_WEEK, dayData } from '../em-be/js/days.js';
import { DEFAULTS, normalize, makeBackup, mergeBackup } from '../em-be/js/store.js';

const root = new URL('..', import.meta.url).pathname;
const D = (s) => C.parseYMD(s);
const cfg = (extra = {}) => ({ ...DEFAULTS, startDate: '2026-09-22', ...extra });
const BDAY = { day: 27, month: 3, year: null };

/* ---------------------------------------------------------------- 1–3. Tính tuần */

test('Tính tuần theo ngày bắt đầu 22/09/2026 (không có ngày dự sinh)', () => {
  const c = cfg();
  assert.equal(C.toYMD(C.dueDay(c)), '2027-06-15');
  const cases = [
    ['2026-09-22', 2, 0, 266],
    ['2026-11-24', 11, 0, 203],
    ['2026-11-30', 11, 6, 197],
    ['2026-12-01', 12, 0, 196],
    ['2027-06-15', 40, 0, 0],
  ];
  for (const [day, week, d, left] of cases) {
    const g = C.gestation(c, D(day));
    assert.deepEqual([g.week, g.day, g.daysLeft], [week, d, left], day);
  }
  assert.equal(C.weekday(D('2026-09-22')), 2, '22/09/2026 là thứ Ba');
});

test('Có ngày dự sinh theo bác sĩ 19/06/2027 → 24/11/2026 là 10 tuần 3 ngày, còn 207 ngày', () => {
  const g = C.gestation(cfg({ dueDate: '2027-06-19' }), D('2026-11-24'));
  assert.deepEqual([g.week, g.day, g.daysLeft], [10, 3, 207]);
});

test('Chưa có ngày bắt đầu → không tính', () => {
  assert.equal(C.gestation(DEFAULTS, D('2026-11-24')), null);
  assert.equal(C.buildTimeline(DEFAULTS, D('2026-11-24'), HOLIDAYS), null);
});

test('Ngày bắt đầu của từng tuần', () => {
  const t = C.buildTimeline(cfg(), D('2026-11-24'), HOLIDAYS);
  const day = (id) => C.toYMD(t.items.find((x) => x.id === id).day);
  assert.equal(day('start'), '2026-09-22');
  assert.equal(day('w3'), '2026-09-29');
  assert.equal(day('w12'), '2026-12-01');
  assert.equal(day('w20'), '2027-01-26');
  assert.equal(day('w26'), '2027-03-09');
  assert.equal(day('w40'), '2027-06-15');
  const weeks = t.items.filter((x) => x.kind === 'week').map((x) => x.week);
  assert.deepEqual(weeks, Array.from({ length: 38 }, (_, i) => i + 3));
});

test('Trạng thái mốc ngày 24/11/2026: tuần 11 hiện tại, tuần 12 là hộp quà còn 7 ngày', () => {
  const t = C.buildTimeline(cfg(), D('2026-11-24'), HOLIDAYS);
  const it = (id) => t.items.find((x) => x.id === id);
  assert.equal(t.current.id, 'w11');
  assert.equal(it('start').state, 'past');
  assert.equal(it('w10').state, 'past');
  assert.equal(it('w11').state, 'current');
  assert.equal(it('w12').state, 'future');
  assert.equal(it('w12').locked, true);
  assert.equal(it('w12').daysUntil, 7);
  assert.equal(it('w11').locked, false);
  // 30/11 vẫn tuần 11, tuần 12 còn 1 ngày; 01/12 sang tuần 12
  assert.equal(C.buildTimeline(cfg(), D('2026-11-30'), HOLIDAYS).current.id, 'w11');
  assert.equal(C.buildTimeline(cfg(), D('2026-11-30'), HOLIDAYS).items.find((x) => x.id === 'w12').daysUntil, 1);
  assert.equal(C.buildTimeline(cfg(), D('2026-12-01'), HOLIDAYS).current.id, 'w12');
});

test('Ngày đầu tiên: là mốc hiện tại trong tuần 2, không bị khoá', () => {
  const t = C.buildTimeline(cfg(), D('2026-09-22'), HOLIDAYS);
  assert.equal(t.current.id, 'start');
  assert.equal(t.items[0].id, 'start');
  assert.equal(t.items[0].locked, false);
});

test('Trước ngày bắt đầu: chưa bắt đầu, mọi mốc tuần là hộp quà, không có mốc hiện tại', () => {
  const t = C.buildTimeline(cfg(), D('2026-09-17'), HOLIDAYS);
  assert.equal(t.g.started, false);
  assert.equal(t.current, null);
  assert.ok(t.items.filter((x) => x.kind === 'week').every((x) => x.locked));
});

test('Qua ngày dự sinh: thêm tuần 41, 42, không quá 42, không có số ngày âm', () => {
  const at = (s) => C.buildTimeline(cfg(), D(s), HOLIDAYS);
  assert.equal(at('2027-06-21').items.some((x) => x.id === 'w41'), false);
  const t41 = at('2027-06-22');
  assert.equal(t41.current.id, 'w41');
  assert.equal(t41.pastDue, true);
  assert.equal(t41.g.daysLeft, 0);
  const t42 = at('2027-06-29');
  assert.equal(t42.current.id, 'w42');
  const later = at('2027-08-07');
  assert.equal(later.current.id, 'w42');
  assert.equal(later.items.some((x) => x.week > 42 && x.kind === 'week'), false);
  assert.equal(later.g.daysLeft, 0);
});

test('Ngày dự sinh bác sĩ chỉnh lùi: tuần 11 đã mở quà trở thành "sắp tới" mà không mất trạng thái', () => {
  const c = cfg({ dueDate: '2027-06-19', openedWeeks: [11] });
  const t = C.buildTimeline(c, D('2026-11-24'), HOLIDAYS);
  assert.equal(t.current.id, 'w10');
  assert.equal(t.items.find((x) => x.id === 'w11').state, 'future');
  assert.deepEqual(normalize(c).openedWeeks, [11]);
});

test('Ngày dự sinh bác sĩ chỉnh sớm: các tuần trước ngày bắt đầu không hiện', () => {
  const t = C.buildTimeline(cfg({ dueDate: '2027-05-18' }), D('2026-11-24'), HOLIDAYS);
  assert.ok(t.items.filter((x) => x.kind === 'week').every((x) => x.day >= D('2026-09-22')));
  assert.equal(t.items[0].id, 'start');
});

/* ---------------------------------------------------------------- 4. Sinh nhật con */

test('Sinh nhật con 27/03 → mốc 27/03/2027, tuần 28, ngay sau thẻ tuần 28, còn 123 ngày', () => {
  const t = C.buildTimeline(cfg({ childBirthday: BDAY }), D('2026-11-24'), HOLIDAYS);
  const b = t.birthday;
  assert.equal(C.toYMD(b.day), '2027-03-27');
  assert.equal(C.weekday(b.day), 6, 'thứ Bảy');
  assert.equal(b.week, 28);
  assert.equal(b.daysUntil, 123);
  assert.equal(b.locked, false, 'sinh nhật không bao giờ là hộp quà');
  assert.equal(b.state, 'future');
  const ids = t.items.map((x) => x.id);
  assert.equal(ids.indexOf('bday'), ids.indexOf('w28') + 1);
  assert.equal(ids.indexOf('w29'), ids.indexOf('bday') + 1);
  assert.equal(b.age, null, 'không có năm sinh → không có tuổi');
  assert.equal(C.buildTimeline(cfg({ childBirthday: BDAY }), D('2026-09-22'), HOLIDAYS).birthday.daysUntil, 186);
});

test('Sinh nhật: đúng ngày là "today", sau đó là "past"; có năm sinh thì tính tuổi', () => {
  const c = cfg({ childBirthday: { day: 27, month: 3, year: 2017 } });
  assert.equal(C.buildTimeline(c, D('2027-03-27'), HOLIDAYS).birthday.state, 'today');
  assert.equal(C.buildTimeline(c, D('2027-03-28'), HOLIDAYS).birthday.state, 'past');
  assert.equal(C.buildTimeline(c, D('2027-03-27'), HOLIDAYS).birthday.age, 10);
  assert.equal(C.buildTimeline(c, D('2027-03-27'), HOLIDAYS).current.id, 'w28');
  // Khi em tròn 1 tuổi (15/06/2028) thì con 11 tuổi
  assert.equal(C.ageOn(c.childBirthday, D('2028-06-15')), 11);
});

test('Sinh nhật: không có mốc khi chưa nhập, hoặc em chào đời trước ngày đó', () => {
  assert.equal(C.buildTimeline(cfg(), D('2026-11-24'), HOLIDAYS).birthday, null);
  const early = cfg({ childBirthday: BDAY, born: { date: '2027-03-14', weightG: null, lengthCm: null } });
  assert.equal(C.buildTimeline(early, D('2027-03-19'), HOLIDAYS).birthday, null);
});

test('Sinh nhật 29/02, năm 2027 không nhuận → mừng vào 28/02/2027', () => {
  const t = C.buildTimeline(cfg({ childBirthday: { day: 29, month: 2, year: null } }), D('2026-11-24'), HOLIDAYS);
  assert.equal(C.toYMD(t.birthday.day), '2027-02-28');
});

test('Sinh nhật rơi vào tuần đầu (trước tuần 3) vẫn nằm trong hành trình', () => {
  const t = C.buildTimeline(cfg({ childBirthday: { day: 25, month: 9, year: null } }), D('2026-11-24'), HOLIDAYS);
  assert.equal(C.toYMD(t.birthday.day), '2026-09-25');
  assert.equal(t.birthday.state, 'past');
});

/* ---------------------------------------------------------------- 5. Em chào đời */

test('Em chào đời 12/06/2027: ẩn tuần 40, có mốc cuối, mọi mốc là đã qua, sinh nhật còn nguyên', () => {
  const c = cfg({ childBirthday: BDAY, born: { date: '2027-06-12', weightG: 3200, lengthCm: 50 } });
  const t = C.buildTimeline(c, D('2027-06-17'), HOLIDAYS);
  const ids = t.items.map((x) => x.id);
  assert.ok(!ids.includes('w40'));
  assert.ok(ids.includes('w39'));
  assert.equal(ids.at(-1), 'born');
  assert.equal(t.current, null);
  assert.ok(t.items.filter((x) => x.kind === 'week').every((x) => x.state === 'past' && !x.locked));
  assert.ok(ids.includes('bday'));
  assert.equal(t.pastDue, false);
});

test('Em chào đời sau ngày dự sinh (23/06): hiện đến tuần 41, không có tuần 42', () => {
  const t = C.buildTimeline(cfg({ born: { date: '2027-06-23', weightG: null, lengthCm: null } }), D('2027-07-07'), HOLIDAYS);
  const weeks = t.items.filter((x) => x.kind === 'week').map((x) => x.week);
  assert.equal(weeks.at(-1), 41);
});

/* ---------------------------------------------------------------- 6. Kiểm tra ngày nhập */

test('Kiểm tra ngày nhập', () => {
  const today = D('2026-11-24');
  assert.equal(C.checkStart('2026-09-22', today), null);
  assert.ok(C.checkStart('2026-12-25', today), 'sau hôm nay quá 30 ngày');
  assert.equal(C.checkStart('2026-12-24', today), null);
  assert.ok(C.checkStart('', today));
  assert.equal(C.checkDue('', '2026-09-22'), null);
  assert.equal(C.checkDue('2027-06-19', '2026-09-22'), null);
  assert.equal(C.checkDue('2027-05-18', '2026-09-22'), null, '+238 ngày');
  assert.equal(C.checkDue('2027-07-13', '2026-09-22'), null, '+294 ngày');
  assert.ok(C.checkDue('2027-05-17', '2026-09-22'));
  assert.ok(C.checkDue('2027-07-14', '2026-09-22'));
  assert.equal(C.checkBirthday({ day: 27, month: 3, year: null }, today), null);
  assert.equal(C.checkBirthday({ day: 27, month: 3, year: 2017 }, today), null);
  assert.ok(C.checkBirthday({ day: 31, month: 4, year: null }, today));
  assert.ok(C.checkBirthday({ day: 27, month: 3, year: 2027 }, today));
  assert.ok(C.checkBirthday({ day: 29, month: 2, year: 2019 }, today));
  assert.equal(C.checkBirthday({ day: 29, month: 2, year: 2020 }, today), null);
  assert.equal(C.checkBorn({ date: '2027-06-12', weightG: 3200, lengthCm: 50 }, '2026-09-22', D('2027-06-13')), null);
  assert.ok(C.checkBorn({ date: '2027-06-12', weightG: 3.2, lengthCm: null }, '2026-09-22', D('2027-06-13')));
  assert.ok(C.checkBorn({ date: '2027-06-14', weightG: null, lengthCm: null }, '2026-09-22', D('2027-06-13')));
  assert.equal(C.parseYMD('2027-02-29'), null);
});

/* ---------------------------------------------------------------- 8. Nội dung */

const TEXT_FIELDS = ['can', 'fun', 'todo'];
const sentences = (s) => s.split(/[.!?]+(?=\s|$)/).map((x) => x.trim()).filter((x) => x && !/^["”]?$/.test(x));
const toMm = (w) => (w.mm != null ? w.mm : w.cm != null ? w.cm * 10 : null);

test('Nội dung: đủ mốc ngày đầu tiên và tuần 3–42, đủ mục bắt buộc', () => {
  assert.deepEqual(WEEKS.map((w) => w.w), Array.from({ length: 40 }, (_, i) => i + 3));
  for (const w of [START, ...WEEKS]) {
    for (const f of TEXT_FIELDS) assert.ok(typeof w[f] === 'string' && w[f].length > 10, `tuần ${w.w} thiếu ${f}`);
    assert.ok(Array.isArray(w.size) && w.size[1], `tuần ${w.w} thiếu "to bằng"`);
    if (w.w <= 40) assert.ok(w.mm != null || w.cm != null || w.lenText, `tuần ${w.w} thiếu chiều dài`);
    if (w.w >= 8 && w.w <= 40) assert.ok(Number.isInteger(w.g), `tuần ${w.w} thiếu cân nặng`);
  }
  assert.equal(weekData(2), START);
  assert.equal(weekData(26).w, 26);
});

test('Nội dung: số nguyên, chiều dài và cân nặng không giảm theo tuần, mm chỉ dùng cho tuần 3–6', () => {
  let len = 0;
  let g = 0;
  for (const w of WEEKS) {
    for (const k of ['mm', 'cm', 'g']) if (w[k] != null) assert.ok(Number.isInteger(w[k]), `tuần ${w.w}: ${k} phải là số nguyên`);
    if (w.mm != null) assert.ok(w.w <= 6, `tuần ${w.w} dùng mm`);
    const l = toMm(w);
    if (l != null) {
      assert.ok(l >= len, `tuần ${w.w}: chiều dài giảm`);
      len = l;
    }
    if (w.g != null) {
      assert.ok(w.g >= g, `tuần ${w.w}: cân nặng giảm`);
      g = w.g;
    }
  }
  assert.ok(WEEKS.find((w) => w.w === 20).note, 'tuần 20 phải giải thích cách đo mới');
});

test('Nội dung: mỗi mục tối đa 2 câu', () => {
  const all = [START, ...WEEKS, BORN].flatMap((w) => TEXT_FIELDS.map((f) => [w.w ?? 'born', f, w[f]]));
  for (const k of ['wish', 'wishEarly', 'gift', 'giftEarly', 'todo', 'teaser']) all.push(['sinh nhật', k, BIRTHDAY[k]]);
  for (const w of [START, ...WEEKS]) if (w.food) all.push([w.w, 'food.why', w.food.why]);
  for (const [w, f, s] of all) assert.ok(sentences(s).length <= 2, `tuần ${w}, ${f}: quá 2 câu – "${s}"`);
});

/* ---------------------------------------------------------------- 8b. Mẹ ăn gì cho em lớn (bản 1.1.0) */

/** Món không đưa vào gợi ý: cần kiêng/hạn chế khi mang thai, đồ sống/tái, thuốc bổ (sửa được). */
const FOOD_AVOID = ['gan', 'rượu', 'bia', 'cà phê', 'trà', 'đu đủ', 'dứa', 'rau ngót', 'rau răm', 'ngải cứu', 'nha đam', 'mướp đắng', 'khổ qua', 'rau sam', 'cá ngừ', 'cá kiếm', 'cá mập', 'cá thu', 'sống', 'tái', 'gỏi', 'sushi', 'phô mai', 'lòng đào', 'nhân sâm', 'nước ngọt', 'thuốc', 'viên uống', 'liều', 'kiêng', 'giảm cân'];

test('Mẹ ăn gì: mốc ngày đầu và tuần 3–42 đều có 2–3 món, câu cho bé và dòng cho bố mẹ', () => {
  for (const w of [START, ...WEEKS]) {
    const f = w.food;
    assert.ok(f, `tuần ${w.w} thiếu mục "Mẹ ăn gì"`);
    assert.ok(Array.isArray(f.items) && f.items.length >= 2 && f.items.length <= 3, `tuần ${w.w}: cần 2–3 món`);
    for (const it of f.items) assert.ok(Array.isArray(it) && it[0] && typeof it[1] === 'string' && it[1].length > 1, `tuần ${w.w}: món sai dạng`);
    assert.equal(new Set(f.items.map((x) => x[1])).size, f.items.length, `tuần ${w.w}: món trùng`);
    assert.ok(typeof f.why === 'string' && f.why.length > 10, `tuần ${w.w} thiếu câu "why"`);
    assert.ok(typeof f.tip === 'string' && f.tip.length > 3, `tuần ${w.w} thiếu dòng cho bố mẹ`);
  }
  assert.match(FOOD_NOTE, /chín/);
  assert.match(FOOD_NOTE, /bác sĩ/);
});

test('Mẹ ăn gì: không gợi ý món cần kiêng, đồ sống, thuốc bổ', () => {
  for (const w of [START, ...WEEKS]) {
    const text = [...w.food.items.map((x) => x[1]), w.food.why, w.food.tip].join('\n');
    for (const word of FOOD_AVOID) {
      const re = new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'iu');
      assert.ok(!re.test(text), `tuần ${w.w}: có "${word}"`);
    }
  }
});

test('Mẹ ăn gì: các tuần kế tiếp không lặp y hệt nhau, có đủ nhóm chất chính', () => {
  const all = [START, ...WEEKS];
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1].food.items.map((x) => x[1]).sort().join('|');
    const b = all[i].food.items.map((x) => x[1]).sort().join('|');
    assert.notEqual(a, b, `tuần ${all[i].w} lặp y hệt tuần trước`);
  }
  const tips = all.map((w) => w.food.tip).join(' ');
  for (const k of ['folate', 'sắt', 'can-xi', 'chất đạm', 'omega-3', 'i-ốt', 'vitamin C', 'chất xơ', 'nước']) assert.ok(tips.includes(k), `thiếu nhóm "${k}"`);
});

const BANNED = ['phôi', 'thai nhi', 'tử cung', 'nước ối', 'IUI', 'tam cá nguyệt', 'sảy', 'dị tật', 'biến chứng', 'nguy hiểm', 'bệnh', 'đau', 'kim tiêm', 'máu', 'mổ', 'chết', 'sinh non'];

test('Từ ngữ an toàn cho trẻ: nội dung không có từ cấm', () => {
  const src = ['weeks.js', 'days.js'].map((f) => fs.readFileSync(path.join(root, 'em-be/js', f), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\\]*(?:\\.[^'\\]*)*)'/g)].map((m) => m[1]).join('\n');
  for (const word of BANNED) {
    const re = new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'iu');
    assert.ok(!re.test(strings), `nội dung có từ "${word}"`);
  }
});

test('Chỗ trống trong nội dung chỉ dùng {em} {Em} {anhChi} {AnhChi}', () => {
  const src = ['weeks.js', 'days.js'].map((f) => fs.readFileSync(path.join(root, 'em-be/js', f), 'utf8')).join('\n');
  const keys = new Set([...src.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
  assert.deepEqual([...keys].filter((k) => !['em', 'Em', 'anhChi', 'AnhChi'].includes(k)), []);
});

test('Xưng hô: tên ở nhà, anh/chị/con', () => {
  assert.equal(C.fill('{Em} và {anhChi}', C.names({})), 'Em và con');
  assert.equal(C.fill('{AnhChi} yêu {em}', C.names({ siblingRole: 'chi', nickname: 'Bơ' })), 'Chị yêu Bơ');
  assert.equal(C.fill('{AnhChi}', C.names({ siblingRole: 'anh' })), 'Anh');
});

test('Ngày lễ gắn vào đúng tuần: 20/10 tuần 6, Giáng sinh tuần 15, Tết 2027 tuần 21, 8/3 tuần 25', () => {
  const t = C.buildTimeline(cfg(), D('2026-11-24'), HOLIDAYS);
  const labels = (id) => t.items.find((x) => x.id === id).labels.map((l) => l.icon);
  assert.ok(labels('w6').includes('🌸'));
  assert.ok(labels('w15').includes('🎄'));
  assert.ok(labels('w21').includes('🧧'));
  assert.ok(labels('w25').includes('💐'));
  assert.equal(labels('start').length, 0);
});

/* ---------------------------------------------------------------- 10. Định dạng */

test('Định dạng cân nặng, chiều dài, ngày', () => {
  assert.equal(C.fmtWeight(430), '430 g');
  assert.equal(C.fmtWeight(1300), '1 kg 300 g');
  assert.equal(C.fmtWeight(3000), '3 kg');
  assert.equal(C.fmtWeight(1000), '1 kg');
  assert.equal(C.fmtLength({ mm: 2 }), '2 mm');
  assert.equal(C.fmtLength({ cm: 5 }), '5 cm');
  assert.equal(C.fmtDate(D('2026-12-01'), D('2026-11-24')), '01/12');
  assert.equal(C.fmtDate(D('2027-06-15'), D('2026-11-24')), '15/06/2027');
});

/* ---------------------------------------------------------------- 8c. Mốc ngày (bản 1.2.0) */

const daysAt = (c, date, week) => {
  const m = C.buildTimeline(c, D(date), HOLIDAYS);
  return C.daysOfWeek(m, week, D(date));
};

test('Mốc ngày: 04/12/2026 là 12 tuần 3 ngày → 2 ngày đã qua, 1 hôm nay, 3 ngày còn khoá', () => {
  const l = daysAt(cfg(), '2026-12-04', 12);
  assert.deepEqual(l.map((x) => x.d), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(l.map((x) => x.state), ['past', 'past', 'today', 'future', 'future', 'future']);
  assert.deepEqual(l.map((x) => x.locked), [false, false, false, true, true, true]);
  assert.equal(C.toYMD(l[0].day), '2026-12-02');
  assert.equal(l[2].key, 12 * 7 + 3);
  // Sang tuần 13: cả sáu ngày của tuần 12 xem lại được; ngày đầu tuần không có mốc ngày "hôm nay"
  assert.ok(daysAt(cfg(), '2026-12-08', 12).every((x) => x.state === 'past' && !x.locked));
  assert.ok(daysAt(cfg(), '2026-12-08', 13).every((x) => x.state === 'future'));
});

test('Mốc ngày: ngày sinh nhật con không có mốc ngày; ngày lễ gắn đúng ngày', () => {
  const l = daysAt(cfg({ childBirthday: BDAY }), '2027-03-27', 28);
  assert.equal(l.length, 5);
  assert.ok(l.every((x) => C.toYMD(x.day) !== '2027-03-27' && x.state !== 'today'));
  const xmas = daysAt(cfg(), '2026-12-25', 15).filter((x) => x.labels.length);
  assert.deepEqual(xmas.map((x) => C.toYMD(x.day)), ['2026-12-25']);
});

test('Mốc ngày: em chào đời → ẩn ngày sau đó, ngày trước vẫn mở; đổi ngày dự sinh → đi theo tuổi của em', () => {
  const born = { date: '2027-06-12', weightG: null, lengthCm: null };
  const l = daysAt(cfg({ born }), '2027-06-20', 39);
  assert.deepEqual(l.map((x) => x.d), [1, 2, 3, 4]);
  assert.ok(l.every((x) => !x.locked));
  const moved = daysAt(cfg({ dueDate: '2027-06-19' }), '2026-12-09', 12);
  const t = moved.find((x) => x.state === 'today');
  assert.deepEqual([t.week, t.d, t.key], [12, 4, 88]);
});

const dayTexts = (w) => DAYS[w].map((x, i) => [i + 1, ...(Array.isArray(x) ? x : [x])]);

test('Nội dung mốc ngày: tuần 11–42 đủ 6 ngày, tối đa 2 câu và 35 chữ, không trùng, không có số đo', () => {
  assert.deepEqual(Object.keys(DAYS).map(Number), Array.from({ length: 42 - FIRST_DAY_WEEK + 1 }, (_, i) => i + FIRST_DAY_WEEK));
  const seen = new Set();
  let n = 0;
  for (const w of Object.keys(DAYS)) {
    assert.equal(DAYS[w].length, 6, `tuần ${w}`);
    assert.ok(Array.isArray(DAYS[w][3]) && DAYS[w][3].length === 2, `tuần ${w}: câu đố cần đáp án`);
    for (const [d, ...texts] of dayTexts(w)) {
      n++;
      for (const s of texts) {
        assert.ok(s.length > 10 && sentences(s).length <= 2, `tuần ${w} ngày ${d}: quá dài – "${s}"`);
        assert.ok(s.split(/\s+/).length <= 35, `tuần ${w} ngày ${d}: quá 35 chữ`);
        assert.ok(!/\d\s*(mm|cm|g|kg)(?![\p{L}])/u.test(s), `tuần ${w} ngày ${d}: có số đo`);
        assert.ok(!seen.has(s), `trùng: "${s}"`);
        seen.add(s);
      }
    }
  }
  assert.equal(n, 192);
  assert.equal(dayData(10, 1), null);
  assert.equal(dayData(12, 7), null);
  assert.equal(Object.keys(DAY_KINDS).length, 6);
});

test('Nội dung mốc ngày: câu hé lộ không nói trước đáp án của tuần sau', () => {
  for (let w = FIRST_DAY_WEEK; w < 40; w++) {
    const name = weekData(w + 1).size[1].replace(/^(\d+ )?(quả|củ|cây|bắp)? ?/, '').replace(/ (to|nhỏ)$/, '');
    assert.ok(!DAYS[w][5].toLowerCase().includes(name), `tuần ${w}: lộ "${name}"`);
  }
});

test('Em thì thầm: chưa chọn anh/chị thì em không gọi "con"', () => {
  assert.equal(C.fill('{Em} chào {anhChi}', C.whisperNames({})), 'Em chào anh chị');
  assert.equal(C.whisperNames({ siblingRole: 'chi' }).anhChi, 'chị');
});

test('Sao lưu: gộp openedDays; file cũ không có openedDays vẫn khôi phục được', () => {
  const cur = normalize(cfg({ openedDays: [85, 87], updatedAt: 10 }));
  const file = makeBackup(normalize(cfg({ openedDays: [86, 87], updatedAt: 5 })));
  assert.deepEqual(mergeBackup(cur, file).openedDays, [85, 86, 87]);
  delete file.data.openedDays;
  assert.deepEqual(mergeBackup(cur, file).openedDays, [85, 87]);
});

/* ---------------------------------------------------------------- 13. Sao lưu */

test('Sao lưu: xuất rồi khôi phục giữ nguyên dữ liệu', () => {
  const data = normalize(cfg({ childBirthday: BDAY, nickname: 'Bơ', siblingRole: 'chi', openedWeeks: [0, 3, 4], updatedAt: 5 }));
  const file = JSON.parse(JSON.stringify(makeBackup(data)));
  assert.deepEqual(mergeBackup(normalize(null), file), data);
});

test('Sao lưu: từ chối file của ứng dụng Toán và file phiên bản mới hơn', () => {
  assert.throws(() => mergeBackup(DEFAULTS, { app: 'toan-lop-2', version: 3, history: [] }), /không phải sao lưu/);
  assert.throws(() => mergeBackup(DEFAULTS, { app: 'em-be', v: 99, data: {} }), /phiên bản mới hơn/);
});

test('Sao lưu: gộp openedWeeks, specialDays; cài đặt theo bên mới hơn', () => {
  const cur = normalize(cfg({ nickname: 'A', openedWeeks: [3, 4], updatedAt: 10, specialDays: [{ id: 'x', date: '2026-11-01', title: 'Một', icon: '⭐' }] }));
  const old = normalize(cfg({ nickname: 'B', openedWeeks: [5], updatedAt: 5, specialDays: [{ id: 'y', date: '2026-12-01', title: 'Hai', icon: '⭐' }] }));
  const m = mergeBackup(cur, makeBackup(old));
  assert.equal(m.nickname, 'A');
  assert.deepEqual(m.openedWeeks, [3, 4, 5]);
  assert.deepEqual(m.specialDays.map((s) => s.id), ['x', 'y']);
  const m2 = mergeBackup(old, makeBackup(cur));
  assert.equal(m2.nickname, 'A');
});

test('Dữ liệu hỏng được đưa về mặc định an toàn', () => {
  const n = normalize({ startDate: 'abc', childBirthday: { day: 'x' }, openedWeeks: [1, 1, 'a'], nickname: 'x'.repeat(50) });
  assert.equal(n.startDate, null);
  assert.equal(n.childBirthday, null);
  assert.deepEqual(n.openedWeeks, [1]);
  assert.equal(n.nickname.length, 20);
});

/* ---------------------------------------------------------------- 9–11. Riêng tư & độc lập */

function walk(dir) {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.posix.join(dir, e.name);
    return e.isDirectory() ? walk(rel) : [rel];
  });
}
const pageFiles = ['em-be.html', 'em-be.webmanifest', ...walk('em-be')].filter((f) => /\.(js|css|html|webmanifest)$/.test(f));

test('Không có ngày riêng của gia đình trong mã của trang', () => {
  // Chỉ cho phép ngày Tết trong bảng ngày lễ; mọi ngày khác phải do bố mẹ nhập trong Cài đặt.
  const allowed = HOLIDAYS.fixed.map((h) => h.date);
  for (const f of pageFiles) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of src.matchAll(/\b(20\d\d|19\d\d)-\d\d-\d\d\b/g)) {
      assert.ok(allowed.includes(m[0]), `${f} chứa ngày "${m[0]}"`);
    }
  }
  assert.equal(DEFAULTS.startDate, null);
  assert.equal(DEFAULTS.childBirthday, null);
});

test('Độc lập với ứng dụng Toán', () => {
  for (const f of pageFiles.filter((x) => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of src.matchAll(/from\s+'([^']+)'/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]));
      assert.ok(target.startsWith('em-be/') || target === 'js/lib/confetti.module.js', `${f} import ${m[1]}`);
    }
    assert.ok(!/['"`]tl2:/.test(src), `${f} dùng khoá của ứng dụng Toán`);
  }
  const mathFiles = ['index.html', 'manifest.json', ...walk('js'), ...walk('css')].filter((f) => /\.(js|css|html|json)$/.test(f));
  for (const f of mathFiles) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/em-be|emb:/.test(src), `${f} (ứng dụng Toán) nhắc tới trang Em bé`);
  }
});

test('Service worker trả đúng trang được mở (không trả cố định index.html cho mọi trang)', () => {
  const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const nav = sw.slice(sw.indexOf("req.mode === 'navigate'"), sw.indexOf("req.mode === 'navigate'") + 400);
  assert.match(nav, /caches\.match\(req/);
  assert.ok(sw.includes("'./em-be.html'"));
});
