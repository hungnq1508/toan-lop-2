/**
 * Kiểm thử nâng cấp lên bản 2.0.0 (bộ sách Kết nối tri thức, 14 chủ đề):
 *  - máy đang dùng bản 1.2.0: chủ đề mới tự bật; lịch sử, sao, huy hiệu, số dư thưởng giữ nguyên;
 *  - khôi phục file sao lưu cũ không tắt mất chủ đề mới (việc 8);
 *  - huy hiệu "Nhà thám hiểm" tính theo chủ đề đang bật, tối thiểu 5 chủ đề (việc 9).
 * Giả lập localStorage chứa dữ liệu bản 1.2.0 TRƯỚC khi nạp storage.js.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const LEGACY = ['so-den-100', 'thanh-phan', 'cong-tru-20', 'cong-tru-100', 'hinh-hoc', 'thong-ke', 'loi-van'];
const DAY = 86400000;
const t0 = Date.now() - 10 * DAY;

const oldHistory = [
  { id: 'h1', startedAt: t0, finishedAt: t0 + 60000, durationMs: 60000, topics: ['so-den-100'], level: 1, mode: 'test', kind: 'normal', total: 10, correct: 10, scorePct: 100, score10: 10, stars: 3, maxStreak: 10, questions: [{ topic: 'so-den-100', type: 'input', text: 'Số liền sau của 5 là số nào?', answer: '6', userAnswer: '6', isCorrect: true, explain: '...' }] },
  { id: 'h2', startedAt: t0 + DAY, finishedAt: t0 + DAY + 60000, durationMs: 60000, topics: LEGACY, level: 2, mode: 'practice', kind: 'normal', total: 20, correct: 15, scorePct: 75, score10: 7.5, stars: 2, maxStreak: 6 },
];
const oldBonus = {
  ledger: [
    { id: 'earn-h1', type: 'earn', at: t0 + 60000, historyId: 'h1', count: 10, level: 1, topics: ['so-den-100'], score10: 10, k: 1, offers: { money: { amount: 1000, minutes: 1 }, minutes: { amount: 500, minutes: 2 } }, choice: 'money', chosenAt: t0 + 70000, amount: 1000, minutes: 1 },
    { id: 'earn-hx', type: 'earn', at: t0 + 2 * DAY, historyId: 'hx', count: 20, level: 3, topics: ['cong-tru-100'], score10: 10, k: 6, offers: { money: { amount: 6000, minutes: 3 }, minutes: { amount: 1500, minutes: 12 } }, choice: 'minutes', chosenAt: t0 + 2 * DAY, amount: 1500, minutes: 12 },
    { id: `payout-${t0 + 3 * DAY}`, type: 'payout', at: t0 + 3 * DAY, unit: 'money', amount: 500, note: 'Mua kẹo' },
  ],
};
const oldStore = {
  'tl2:version': 3,
  'tl2:settings': { childName: 'Bé', sound: true, voice: true, timer: false, bonusEnabled: true, playtimeEnabled: true, dailyPlayLimit: 60, enabledTopics: LEGACY.filter((id) => id !== 'thong-ke'), knownTopics: LEGACY, lastBackupAt: null },
  'tl2:history': oldHistory,
  'tl2:badges': [{ id: 'first-quiz', count: 1, firstAt: t0, lastAt: t0 }, { id: 'perfect', count: 1, firstAt: t0, lastAt: t0 }],
  'tl2:stats': { totalStars: 5 },
  'tl2:bonus': oldBonus,
  'tl2:inProgress': null,
};

const backing = new Map(Object.entries(oldStore).map(([k, v]) => [k, JSON.stringify(v)]));
globalThis.localStorage = {
  getItem: (k) => (backing.has(k) ? backing.get(k) : null),
  setItem: (k, v) => backing.set(k, String(v)),
  removeItem: (k) => backing.delete(k),
};

const storage = await import('../js/storage.js');
const { TOPICS, topicsOfSemester } = await import('../js/topics.js');
const { getBonusSummary } = await import('../js/bonus.js');
const { explorerReached, evaluateBadges, getBadge, EXPLORER_MIN } = await import('../js/badges.js');
const ALL = TOPICS.map((t) => t.id);
const NEW = ALL.filter((id) => !LEGACY.includes(id));

test('Nâng cấp từ 1.2.0: chủ đề mới tự bật, chủ đề bố mẹ đã tắt vẫn tắt', () => {
  assert.equal(storage.storageAvailable(), true);
  const s = storage.getSettings();
  for (const id of NEW) assert.ok(s.enabledTopics.includes(id), `Chủ đề mới ${id} phải được bật`);
  assert.ok(!s.enabledTopics.includes('thong-ke'), 'Chủ đề bố mẹ đã tắt phải giữ nguyên');
  assert.deepEqual([...s.knownTopics].sort(), [...ALL].sort());
  assert.equal(s.childName, 'Bé');
});

test('Nâng cấp từ 1.2.0: lịch sử, sao, huy hiệu, số dư thưởng không đổi', () => {
  assert.equal(storage.DATA_VERSION, 3, 'Cấu trúc dữ liệu không đổi');
  assert.deepEqual(storage.getHistory(), oldHistory);
  assert.deepEqual(storage.getStats(), { totalStars: 5 });
  assert.deepEqual(storage.getBadges(), oldStore['tl2:badges']);
  const b = getBonusSummary();
  // Mỗi gói thưởng có cả tiền lẫn phút: 1000 + 1500 − 500 đã trả; 1 + 12 phút
  assert.equal(b.money.balance, 2000);
  assert.equal(b.minutes.balance, 13);
  assert.equal(b.money.paid, 500);
});

test('Khôi phục file cũ không có knownTopics: chủ đề mới giữ theo máy, 7 chủ đề cũ theo file', () => {
  storage.saveSettings({ enabledTopics: ALL.filter((id) => id !== 'nhan-chia') }); // máy: tắt nhan-chia
  const file = {
    app: 'toan-lop-2', version: 2, history: [], badges: [], stats: { totalStars: 0 },
    settings: { childName: 'Bé', sound: true, voice: true, timer: false, enabledTopics: LEGACY.filter((id) => id !== 'hinh-hoc') },
  };
  storage.importData(file);
  const on = storage.getSettings().enabledTopics;
  assert.ok(!on.includes('hinh-hoc'), 'Chủ đề cũ: theo file (tắt)');
  assert.ok(on.includes('thong-ke'), 'Chủ đề cũ: theo file (bật)');
  assert.ok(!on.includes('nhan-chia'), 'Chủ đề mới: giữ trạng thái máy (tắt)');
  for (const id of NEW.filter((x) => x !== 'nhan-chia')) assert.ok(on.includes(id), `Chủ đề mới ${id} không bị tắt`);
});

test('Khôi phục file có knownTopics: chủ đề file đã biết lấy theo file', () => {
  storage.saveSettings({ enabledTopics: ALL });
  const fileOn = ALL.filter((id) => id !== 'so-den-1000' && id !== 'loi-van');
  storage.importData({ app: 'toan-lop-2', version: 3, history: [], settings: { enabledTopics: fileOn, knownTopics: ALL } });
  assert.deepEqual(storage.getSettings().enabledTopics, fileOn);
  // File thiếu enabledTopics: giữ nguyên máy
  storage.importData({ app: 'toan-lop-2', version: 3, history: [], settings: { childName: 'Bé' } });
  assert.deepEqual(storage.getSettings().enabledTopics, fileOn);
  storage.saveSettings({ enabledTopics: ALL });
});

test('Khôi phục file sao lưu cũ không làm đổi lịch sử, sao, huy hiệu, số dư', () => {
  const before = { h: storage.getHistory().length, s: storage.getStats().totalStars, b: getBonusSummary() };
  storage.importData({ app: 'toan-lop-2', version: 3, history: oldHistory, badges: oldStore['tl2:badges'], stats: { totalStars: 5 }, bonus: oldBonus, settings: { enabledTopics: LEGACY, knownTopics: LEGACY } });
  assert.equal(storage.getHistory().length, before.h);
  assert.equal(storage.getStats().totalStars, before.s);
  assert.deepEqual(getBonusSummary().money, before.b.money);
  assert.deepEqual(getBonusSummary().minutes, before.b.minutes);
  for (const id of NEW) assert.ok(storage.getSettings().enabledTopics.includes(id));
});

const hist = (ids) => ids.map((id) => ({ topics: [id] }));

test('Nhà thám hiểm: đủ mọi chủ đề đang bật và ít nhất 5 chủ đề', () => {
  assert.equal(EXPLORER_MIN, 5);
  const hk1 = topicsOfSemester(1).map((t) => t.id);
  // Mọi chủ đề đều bật: làm hết học kì 1 chưa đủ, phải làm cả học kì 2
  assert.equal(explorerReached(hist(hk1), ALL), false);
  assert.equal(explorerReached(hist(ALL), ALL), true);
  // Bố mẹ chỉ bật 3 chủ đề: làm 3 chủ đề chưa đủ (tối thiểu 5)
  const three = ALL.slice(0, 3);
  assert.equal(explorerReached(hist(three), three), false);
  assert.equal(explorerReached(hist(ALL.slice(0, 5)), three), true);
  // Bật 6 chủ đề, làm đủ 6 → đạt; thiếu 1 → chưa
  const six = ALL.slice(2, 8);
  assert.equal(explorerReached(hist(six), six), true);
  assert.equal(explorerReached(hist(six.slice(1)), six), false);
  // Bài Tổng hợp tính cho mọi chủ đề trong bài
  assert.equal(explorerReached([{ topics: ALL }], ALL), true);
  // Không có chủ đề nào bật → không trao
  assert.equal(explorerReached(hist(ALL), []), false);
  assert.match(getBadge('explorer').desc, /chủ đề đang bật/);
  assert.ok(!/7 chủ đề/.test(getBadge('explorer').desc));
});

test('Nhà thám hiểm: trao sau bài làm khi đủ điều kiện', () => {
  storage.clearHistory();
  const enabled = ALL.slice(0, 5);
  storage.saveSettings({ enabledTopics: enabled });
  const entry = (id, i) => ({ id: `e${i}`, startedAt: i, finishedAt: Date.now() + i, durationMs: 1, topics: [id], level: 1, mode: 'practice', kind: 'normal', total: 10, correct: 5, scorePct: 50, stars: 0, maxStreak: 1 });
  let got = [];
  enabled.forEach((id, i) => {
    const e = entry(id, i);
    storage.addHistory(e);
    got = evaluateBadges(e);
    if (i < enabled.length - 1) assert.ok(!got.includes('explorer'), `Chưa đủ chủ đề mà đã trao (bài ${i + 1})`);
  });
  assert.ok(got.includes('explorer'), 'Làm đủ 5 chủ đề đang bật phải nhận huy hiệu');
  storage.saveSettings({ enabledTopics: ALL });
});
