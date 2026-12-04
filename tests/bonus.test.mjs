/**
 * Kiểm thử phần thưởng: tiền "Ống heo" + "phút chơi điện thoại", trả thưởng từng phần
 * (requirement/20261124_tien-thuong-bai-kiem-tra.md và
 *  requirement/20261204_thuong-phut-choi-va-tra-thuong-tung-phan.md, mục 8).
 * Trong Node không có localStorage → storage.js tự dùng bộ nhớ tạm.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REWARD_TABLE, UNITS_TABLE, unitsFor, rewardOffers, earnsReward, creditBonus, chooseReward, getPendingRewards,
  lastChoice, payout, getBonusSummary, summarize, formatVnd, formatMinutes, offerText, rewardParts,
} from '../js/bonus.js';
import {
  getBonus, saveBonus, exportData, importData, saveSettings, clearHistory, normalizeTx, mergeLedger, DATA_VERSION,
} from '../js/storage.js';

let seq = 0;
const mk = (over = {}) => ({
  id: `t${++seq}`,
  mode: 'test',
  kind: 'normal',
  total: 10,
  correct: 10,
  level: 2,
  topics: ['so-den-100'],
  score10: 10,
  finishedAt: Date.now(),
  scorePct: 100,
  ...over,
});
const BOTH = { money: true, minutes: true };
const MONEY = { money: true, minutes: false };
const MINUTES = { money: false, minutes: true };
const NONE = { money: false, minutes: false };
const reset = () => saveBonus({ ledger: [] });
const bal = (opts) => {
  const s = getBonusSummary(opts);
  return [s.money.balance, s.minutes.balance];
};
/** Bài đạt thưởng, bé chọn ngay. */
function earn(choice, over = {}) {
  const e = mk(over);
  const r = creditBonus(e, BOTH);
  assert.ok(r?.pending, 'phải ra thưởng chờ chọn');
  assert.ok(chooseReward(e.id, choice, BOTH));
  return e;
}
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime();

/* ---------------- Bảng thưởng ---------------- */
test('Bảng thưởng: đúng 6 dòng × 2 gói như mục 3.3', () => {
  const expect = {
    10: { 1: [[1000, 1], [500, 2]], 2: [[2000, 1], [500, 4]], 3: [[3000, 2], [1000, 6]] },
    20: { 1: [[2000, 1], [500, 4]], 2: [[4000, 2], [1000, 8]], 3: [[6000, 3], [1500, 12]] },
  };
  let rows = 0;
  for (const count of [10, 20]) {
    for (const level of [1, 2, 3]) {
      const o = REWARD_TABLE[count][level];
      const [[ma, mm], [na, nm]] = expect[count][level];
      assert.deepEqual(o.money, { amount: ma, minutes: mm }, `${count} câu mức ${level} – gói 💰`);
      assert.deepEqual(o.minutes, { amount: na, minutes: nm }, `${count} câu mức ${level} – gói 🎮`);
      assert.deepEqual(rewardOffers({ total: count, level }), o);
      rows++;
    }
  }
  assert.equal(rows, 6);
  assert.equal(Object.values(REWARD_TABLE).flatMap((r) => Object.keys(r)).length, 6);
});

test('Bảng thưởng: số nguyên, bội 500, phút ≤ 12, bên kia = 1/4 làm tròn lên, đánh đổi rõ', () => {
  for (const [count, row] of Object.entries(REWARD_TABLE)) {
    for (const [level, o] of Object.entries(row)) {
      const k = UNITS_TABLE[count][level];
      assert.equal(unitsFor(+count, +level), k);
      for (const p of [o.money, o.minutes]) {
        assert.ok(Number.isInteger(p.amount) && p.amount % 500 === 0 && p.amount <= 10000, `tiền ${p.amount}`);
        assert.ok(Number.isInteger(p.minutes) && p.minutes >= 1 && p.minutes <= 12, `phút ${p.minutes}`);
      }
      assert.equal(o.money.amount, k * 1000, 'gói 💰 nhận đủ tiền');
      assert.equal(o.minutes.minutes, k * 2, 'gói 🎮 nhận đủ phút');
      assert.equal(o.money.minutes, Math.ceil((k * 2) / 4), 'phút ở gói 💰 = 1/4 làm tròn lên');
      assert.equal(o.minutes.amount, Math.ceil((k * 1000) / 4 / 500) * 500, 'tiền ở gói 🎮 = 1/4 làm tròn lên bội 500');
      assert.ok(o.money.amount > o.minutes.amount, 'gói 💰 nhiều tiền hơn');
      assert.ok(o.minutes.minutes > o.money.minutes, 'gói 🎮 nhiều phút hơn');
    }
  }
});

/* ---------------- Điều kiện đạt thưởng ---------------- */
test('earnsReward: không đạt khi thiếu điều kiện', () => {
  assert.equal(earnsReward(mk(), BOTH), true);
  assert.equal(earnsReward(mk({ mode: 'practice' }), BOTH), false, 'Luyện tập');
  assert.equal(earnsReward(mk({ total: 20, correct: 17 }), BOTH), false, '8,5 điểm (17/20)');
  assert.equal(earnsReward(mk({ kind: 'retry' }), BOTH), false, 'Làm lại đề này');
  assert.equal(earnsReward(mk({ kind: 'retry-wrong' }), BOTH), false, 'Làm lại câu sai');
  assert.equal(earnsReward(mk({ total: 15, correct: 15 }), BOTH), false, 'Số câu khác 10/20');
  assert.equal(earnsReward(mk(), NONE), false, 'Tắt cả hai loại');
  assert.equal(earnsReward(mk(), MONEY), true, 'Chỉ bật tiền');
  assert.equal(earnsReward(mk(), MINUTES), true, 'Chỉ bật phút');
  assert.equal(earnsReward(mk({ kind: undefined }), BOTH), true, 'Bài cũ không có kind = đề mới');
  assert.equal(earnsReward(mk({ total: 10, correct: 9 }), BOTH), true, 'biên 9/10');
  assert.equal(earnsReward(mk({ total: 20, correct: 18 }), BOTH), true, 'biên 18/20');
  assert.equal(earnsReward(mk({ total: 10, correct: 8 }), BOTH), false);
});

/* ---------------- creditBonus ---------------- */
test('creditBonus: bật cả hai loại → thưởng chờ chọn, số dư không đổi', () => {
  reset();
  const e = mk({ total: 20, correct: 19, level: 2 });
  const r = creditBonus(e, BOTH);
  assert.deepEqual(r, { pending: true, amount: 0, minutes: 0, offers: { money: { amount: 4000, minutes: 2 }, minutes: { amount: 1000, minutes: 8 } } });
  assert.deepEqual(bal(), [0, 0]);
  assert.equal(getPendingRewards().length, 1);
  const tx = getBonus().ledger[0];
  assert.equal(tx.id, `earn-${e.id}`);
  assert.equal(tx.choice, null);
  assert.equal(tx.k, 4);
  assert.equal(getBonusSummary().pending.length, 1);
});

test('creditBonus: chỉ bật một loại → cộng ngay đúng loại đó', () => {
  reset();
  assert.deepEqual(creditBonus(mk({ level: 3 }), MONEY), { pending: false, amount: 3000, minutes: 0, offers: rewardOffers({ total: 10, level: 3 }) });
  assert.deepEqual(bal(), [3000, 0]);
  const r = creditBonus(mk({ level: 3 }), MINUTES);
  assert.equal(r.pending, false);
  assert.equal(r.amount, 0);
  assert.equal(r.minutes, 6);
  assert.deepEqual(bal(), [3000, 6]);
  assert.equal(getPendingRewards().length, 0);
  assert.equal(creditBonus(mk(), NONE), null, 'tắt cả hai → không thưởng');
  assert.equal(getBonus().ledger.length, 2);
});

test('creditBonus: gọi 2 lần cho cùng một bài → chỉ ghi 1 lần', () => {
  reset();
  const e = mk();
  assert.ok(creditBonus(e, BOTH));
  assert.equal(creditBonus(e, BOTH), null);
  assert.equal(creditBonus(e, MONEY), null);
  assert.equal(getBonus().ledger.length, 1);
  assert.equal(creditBonus(mk({ mode: 'practice' }), BOTH), null);
  assert.equal(getBonus().ledger.length, 1);
});

test('creditBonus: không truyền opts thì theo Cài đặt', () => {
  reset();
  saveSettings({ bonusEnabled: true, playtimeEnabled: false });
  assert.equal(creditBonus(mk()).pending, false);
  assert.deepEqual(bal(), [2000, 0]);
  saveSettings({ bonusEnabled: false, playtimeEnabled: false });
  assert.equal(creditBonus(mk()), null);
  saveSettings({ bonusEnabled: true, playtimeEnabled: true });
  assert.equal(creditBonus(mk()).pending, true);
  assert.deepEqual(bal(), [2000, 0], 'bật lại số dư còn nguyên');
});

/* ---------------- chooseReward ---------------- */
test('chooseReward: chọn xong số dư tăng đúng; chọn lần 2 không đổi; bài không tồn tại không lỗi', () => {
  reset();
  const e = mk({ total: 20, correct: 19, level: 2 });
  creditBonus(e, BOTH);
  const tx = chooseReward(e.id, 'minutes', BOTH);
  assert.equal(tx.id, `earn-${e.id}`, 'cập nhật tại chỗ, cùng id');
  assert.equal(tx.choice, 'minutes');
  assert.ok(tx.chosenAt);
  assert.deepEqual(bal(), [1000, 8]);
  assert.equal(chooseReward(e.id, 'money', BOTH), null, 'không đổi lựa chọn được (QĐ7)');
  assert.deepEqual(bal(), [1000, 8]);
  assert.equal(chooseReward('khong-co', 'money', BOTH), null);
  assert.deepEqual(bal(), [1000, 8]);
  assert.equal(getBonus().ledger.length, 1);

  const e2 = mk({ total: 20, correct: 19, level: 2 });
  creditBonus(e2, BOTH);
  assert.equal(chooseReward(e2.id, 'gì-đó', BOTH), null, 'lựa chọn không hợp lệ');
  chooseReward(e2.id, 'money', BOTH);
  assert.deepEqual(bal(), [5000, 10]);
});

test('chooseReward: tắt một loại → cộng theo loại còn bật; tắt cả hai → giữ chờ chọn', () => {
  reset();
  const a = mk({ level: 3 });
  const b = mk({ level: 3 });
  const c = mk({ level: 3 });
  for (const e of [a, b, c]) creditBonus(e, BOTH);
  assert.equal(chooseReward(a.id, null, NONE), null);
  assert.equal(getPendingRewards().length, 3);
  assert.equal(chooseReward(a.id, 'minutes', MONEY).choice, 'money', 'chỉ bật tiền → cộng tiền');
  assert.deepEqual(bal(), [3000, 0]);
  assert.equal(chooseReward(b.id, null, MINUTES).choice, 'minutes');
  assert.deepEqual(bal(), [3000, 6]);
  assert.deepEqual(getPendingRewards().map((t) => t.historyId), [c.id]);
});

test('lastChoice: gói bé tự chọn lần gần nhất (bỏ qua lần cộng tự động)', () => {
  reset();
  assert.equal(lastChoice(), null);
  earn('minutes');
  assert.equal(lastChoice(), 'minutes');
  creditBonus(mk(), MONEY);
  assert.equal(lastChoice(), 'minutes');
});

/* ---------------- payout ---------------- */
test('payout: trả một phần → số dư giảm đúng, phần còn lại giữ nguyên', () => {
  reset();
  earn('money', { total: 20, correct: 20, level: 3 }); // 6.000 + 3
  earn('money', { total: 20, correct: 20, level: 3 }); // 6.000 + 3
  assert.deepEqual(bal(), [12000, 6]);
  const tx = payout('money', 5000, '  Mua truyện  ');
  assert.equal(tx.unit, 'money');
  assert.equal(tx.amount, 5000);
  assert.equal(tx.note, 'Mua truyện');
  assert.deepEqual(bal(), [7000, 6]);
  payout('minutes', 4);
  const s = getBonusSummary();
  assert.equal(s.money.balance, 7000);
  assert.equal(s.money.paid, 5000);
  assert.equal(s.minutes.balance, 2);
  assert.equal(s.minutes.paid, 4);
  assert.equal(s.minutes.paidToday, 4);
  assert.equal(s.payouts.length, 2);
  assert.equal(payout('money', 7000).amount, 7000, 'trả tất cả');
  assert.equal(getBonusSummary().money.balance, 0);
});

test('payout: từ chối 0, âm, thập phân, chữ, lớn hơn số dư, sai loại', () => {
  reset();
  earn('money', { level: 3 }); // 3.000 + 2
  for (const bad of [0, -1000, 1500.5, NaN, '1000', null, undefined, 3001]) {
    assert.equal(payout('money', bad), null, `tiền ${bad}`);
  }
  assert.equal(payout('minutes', 3), null, 'quá số dư phút');
  assert.equal(payout('gift', 1), null, 'loại không hợp lệ');
  assert.equal(getBonus().ledger.length, 1);
  reset();
  assert.equal(payout('money', 1), null, 'số dư = 0');
});

test('payout: ghi chú bị cắt còn 50 ký tự', () => {
  reset();
  earn('money');
  assert.equal(payout('money', 1, 'x'.repeat(80)).note.length, 50);
});

test('Giới hạn mỗi ngày: đã chơi 45/60 phút → chỉ trả thêm 15, sang ngày mới trả lại tới 60', () => {
  reset();
  const ledger = [{ id: 'earn-x', type: 'earn', at: 1, choice: 'minutes', amount: 0, minutes: 100 }];
  saveBonus({ ledger });
  const day1 = at(2026, 12, 4, 9);
  assert.ok(payout('minutes', 45, '', { now: day1, limit: 60 }));
  const s = getBonusSummary({ now: at(2026, 12, 4, 20), limit: 60 });
  assert.equal(s.minutes.paidToday, 45);
  assert.equal(s.minutes.todayMax, 15);
  assert.equal(payout('minutes', 16, '', { now: at(2026, 12, 4, 20), limit: 60 }), null);
  assert.ok(payout('minutes', 15, '', { now: at(2026, 12, 4, 20), limit: 60 }));
  assert.equal(getBonusSummary({ now: at(2026, 12, 4, 21), limit: 60 }).minutes.todayMax, 0);
  const next = getBonusSummary({ now: at(2026, 12, 5, 8), limit: 60 });
  assert.equal(next.minutes.paidToday, 0);
  assert.equal(next.minutes.todayMax, 40, 'min(số dư 40, 60)');
  assert.equal(getBonusSummary({ now: at(2026, 12, 4, 21), limit: 0 }).minutes.todayMax, 40, 'không giới hạn = số dư');
});

test('Ranh giới ngày: lần trả lúc 23:59 hôm trước không tính vào hôm nay', () => {
  reset();
  saveBonus({ ledger: [{ id: 'earn-x', type: 'earn', at: 1, choice: 'minutes', amount: 0, minutes: 100 }] });
  assert.ok(payout('minutes', 60, '', { now: at(2026, 12, 3, 23, 59), limit: 60 }));
  const s = getBonusSummary({ now: at(2026, 12, 4, 0, 0), limit: 60 });
  assert.equal(s.minutes.paidToday, 0);
  assert.equal(s.minutes.todayMax, 40);
  assert.equal(getBonusSummary({ now: at(2026, 12, 3, 23, 59) + 30000, limit: 60 }).minutes.todayMax, 0);
});

test('Giới hạn mỗi ngày mặc định 60 phút, đổi được trong Cài đặt', () => {
  reset();
  saveBonus({ ledger: [{ id: 'earn-x', type: 'earn', at: 1, choice: 'minutes', amount: 0, minutes: 200 }] });
  assert.equal(getBonusSummary().minutes.limit, 60);
  assert.equal(getBonusSummary().minutes.todayMax, 60);
  saveSettings({ dailyPlayLimit: 90 });
  assert.equal(getBonusSummary().minutes.todayMax, 90);
  saveSettings({ dailyPlayLimit: 0 });
  assert.equal(getBonusSummary().minutes.todayMax, 200);
  saveSettings({ dailyPlayLimit: 60 });
});

/* ---------------- Tương thích dữ liệu cũ ---------------- */
const V2_LEDGER = [
  { id: 'earn-a', type: 'earn', at: 1, amount: 1000, historyId: 'a', count: 10, level: 1 },
  { id: 'earn-b', type: 'earn', at: 2, amount: 4000, historyId: 'b', count: 20, level: 2 },
  { id: 'payout-3', type: 'payout', at: 3, amount: 5000, note: 'Lego' },
  { id: 'earn-c', type: 'earn', at: 4, amount: 3000, historyId: 'c', count: 10, level: 3 },
  { id: 'earn-d', type: 'earn', at: 5, amount: 6000, historyId: 'd', count: 20, level: 3 },
];
/** Cách tính bản 1.1.0: chỉ cộng các khoản earn sau lần payout gần nhất. */
function oldBalance(ledger) {
  const sorted = [...ledger].sort((a, b) => a.at - b.at);
  const last = sorted.filter((t) => t.type === 'payout').pop()?.at ?? -Infinity;
  return sorted.filter((t) => t.type === 'earn' && t.at > last).reduce((s, t) => s + t.amount, 0);
}

test('Tương thích: sổ kiểu v2 (earn → trao toàn bộ → earn) cho cùng số dư tiền', () => {
  const s = summarize(V2_LEDGER);
  assert.equal(s.money.balance, oldBalance(V2_LEDGER));
  assert.equal(s.money.balance, 9000);
  assert.equal(s.money.paid, 5000);
  assert.equal(s.minutes.balance, 0, 'không cộng phút hồi tố');
  assert.equal(s.pending.length, 0);
  assert.equal(s.payouts[0].unit, 'money');
  assert.equal(s.recentEarns.length, 4, 'các lần thưởng cũ vẫn hiện');
});

test('Nâng cấp v2 → v3: chuẩn hoá giao dịch cũ, số dư tiền không đổi', () => {
  assert.equal(DATA_VERSION, 3);
  const n = V2_LEDGER.map(normalizeTx);
  assert.deepEqual(n.filter((t) => t.type === 'earn').map((t) => [t.choice, t.minutes]), Array(4).fill(['money', 0]));
  assert.equal(n.find((t) => t.type === 'payout').unit, 'money');
  assert.equal(V2_LEDGER[0].choice, undefined, 'không sửa đối tượng gốc');
  assert.equal(summarize(n).money.balance, oldBalance(V2_LEDGER));
  // Đã chuẩn hoá thì chuẩn hoá lại không đổi gì
  assert.deepEqual(n.map(normalizeTx), n);
  // Giao dịch mới giữ nguyên
  const pending = { id: 'earn-p', type: 'earn', at: 9, choice: null, amount: 0, minutes: 0, offers: rewardOffers({ total: 10, level: 1 }) };
  assert.deepEqual(normalizeTx(pending), pending);
});

/* ---------------- Sao lưu / Khôi phục ---------------- */
test('Sao lưu v3: gộp sổ giao dịch giao nhau không trùng, số dư đúng', () => {
  reset();
  const a = earn('money', { level: 1 }); // 1.000 + 1
  const b = earn('minutes', { level: 3 }); // 1.000 + 6
  payout('money', 500, 'Kẹo');
  const backup = exportData();
  assert.equal(backup.version, 3);
  assert.equal(backup.bonus.ledger.length, 3);
  assert.equal(backup.settings.dailyPlayLimit, 60);
  assert.equal(backup.settings.playtimeEnabled, true);

  // Máy hiện tại: chỉ còn khoản b, có thêm khoản c
  saveBonus({ ledger: getBonus().ledger.filter((t) => t.historyId === b.id) });
  earn('money', { level: 3 }); // 3.000 + 2
  const r = importData(JSON.parse(JSON.stringify(backup)));
  assert.equal(r.bonusAdded, 1, 'chỉ thêm khoản a');
  assert.equal(r.payoutAdded, 1);
  assert.equal(getBonus().ledger.length, 4);
  assert.deepEqual(bal(), [1000 + 1000 + 3000 - 500, 1 + 6 + 2]);
  assert.ok(getBonus().ledger.some((t) => t.historyId === a.id));

  const again = importData(JSON.parse(JSON.stringify(backup)));
  assert.equal(again.bonusAdded + again.payoutAdded, 0, 'khôi phục lại cùng file → không thêm gì');
  assert.equal(getBonus().ledger.length, 4);
});

test('Sao lưu → xoá dữ liệu → khôi phục: hai số dư, lần trả, thưởng chờ chọn khớp', () => {
  reset();
  earn('minutes', { total: 20, correct: 20, level: 3 });
  earn('money', { total: 20, correct: 20, level: 2 });
  creditBonus(mk({ level: 3 }), BOTH); // chờ chọn
  payout('money', 1000, 'Kem');
  payout('minutes', 5);
  const before = getBonusSummary();
  const backup = JSON.parse(JSON.stringify(exportData()));
  reset();
  importData(backup);
  const after = getBonusSummary();
  assert.deepEqual(after.money, before.money);
  assert.deepEqual(after.minutes, before.minutes);
  assert.equal(after.pending.length, 1);
  assert.deepEqual(after.payouts.map((p) => [p.unit, p.amount, p.note]), before.payouts.map((p) => [p.unit, p.amount, p.note]));
});

test('Khôi phục file v2: chuẩn hoá trước khi gộp, số dư tiền đúng', () => {
  reset();
  const r = importData({ app: 'toan-lop-2', version: 2, history: [], bonus: { ledger: V2_LEDGER } });
  assert.equal(r.bonusAdded, 4);
  assert.equal(r.payoutAdded, 1);
  assert.deepEqual(bal(), [9000, 0]);
  assert.ok(getBonus().ledger.every((t) => (t.type === 'earn' ? t.choice === 'money' : t.unit === 'money')));
});

test('Khôi phục file v1 (không có bonus) vẫn thành công; file mới hơn bị từ chối', () => {
  reset();
  earn('money');
  const r = importData({ app: 'toan-lop-2', version: 1, history: [mk({ id: 'old1' })], badges: [], stats: { totalStars: 0 } });
  assert.equal(r.bonusAdded, 0);
  assert.deepEqual(bal(), [2000, 1], 'số dư cũ giữ nguyên');
  assert.throws(() => importData({ app: 'toan-lop-2', version: 4, history: [] }), /phiên bản mới hơn/);
});

test('Khôi phục: bỏ qua giao dịch không hợp lệ', () => {
  reset();
  const offers = rewardOffers({ total: 10, level: 1 });
  const r = importData({
    app: 'toan-lop-2',
    version: 3,
    history: [],
    bonus: {
      ledger: [
        { id: 'earn-x', type: 'earn', at: 10, amount: 2000 }, // v2 → hợp lệ
        { id: 'earn-big', type: 'earn', at: 11, amount: 50000 },
        { id: 'earn-frac', type: 'earn', at: 12, amount: 1500.5 },
        { id: 'earn-neg', type: 'earn', at: 13, amount: -1000 },
        { id: 'earn-noat', type: 'earn', amount: 1000 },
        { id: 'earn-badchoice', type: 'earn', at: 14, choice: 'gift', amount: 0, minutes: 0, offers },
        { id: 'earn-bigmin', type: 'earn', at: 15, choice: 'minutes', amount: 0, minutes: 13 },
        { id: 'earn-fracmin', type: 'earn', at: 16, choice: 'minutes', amount: 0, minutes: 2.5 },
        { id: 'earn-nooffers', type: 'earn', at: 17, choice: null, amount: 0, minutes: 0 },
        { id: 'earn-pend', type: 'earn', at: 18, historyId: 'p', choice: null, amount: 0, minutes: 0, offers },
        { id: 'earn-min', type: 'earn', at: 19, choice: 'minutes', amount: 500, minutes: 12, offers },
        { id: 'weird', type: 'gift', at: 20, amount: 1000 },
        { id: 'payout-0', type: 'payout', at: 21, amount: 0 },
        { id: 'payout-unit', type: 'payout', at: 22, unit: 'hours', amount: 5 },
        { id: 'payout-frac', type: 'payout', at: 23, unit: 'minutes', amount: 1.5 },
        { id: 'payout-30', type: 'payout', at: 30, amount: 1000, note: 'Kem' }, // v2 → tiền
        { id: 'payout-31', type: 'payout', at: 31, unit: 'minutes', amount: 2 },
      ],
    },
  });
  assert.equal(r.bonusAdded, 3, 'earn-x, earn-pend, earn-min');
  assert.equal(r.payoutAdded, 2);
  const s = getBonusSummary();
  assert.equal(s.money.balance, 2000 + 500 - 1000);
  assert.equal(s.minutes.balance, 10);
  assert.equal(s.pending.length, 1);
  assert.equal(s.payouts.find((p) => p.unit === 'money').note, 'Kem');
});

test('Gộp: bản đang chờ chọn với bản đã chọn → lấy bản đã chọn (cả hai chiều)', () => {
  const offers = rewardOffers({ total: 20, level: 3 });
  const pend = { id: 'earn-h', type: 'earn', at: 5, historyId: 'h', choice: null, amount: 0, minutes: 0, offers };
  const chosen = { ...pend, choice: 'minutes', amount: 1500, minutes: 12, chosenAt: 9 };
  let m = mergeLedger([pend], [chosen]);
  assert.equal(m.ledger.length, 1);
  assert.equal(m.ledger[0].choice, 'minutes');
  assert.equal(m.updated.length, 1);
  m = mergeLedger([chosen], [pend]);
  assert.equal(m.ledger[0].choice, 'minutes');
  assert.equal(m.updated.length, 0);

  // Qua importData
  reset();
  saveBonus({ ledger: [pend] });
  const r = importData({ app: 'toan-lop-2', version: 3, history: [], bonus: { ledger: [chosen] } });
  assert.equal(r.bonusUpdated, 1);
  assert.deepEqual(bal(), [1500, 12]);
  assert.equal(getPendingRewards().length, 0);
});

test('Số dư âm (gộp từ hai thiết bị cùng trả thưởng) hiển thị 0', () => {
  const s = summarize([
    { id: 'earn-a', type: 'earn', at: 1, choice: 'minutes', amount: 1000, minutes: 6 },
    { id: 'payout-2', type: 'payout', at: 2, unit: 'money', amount: 1000 },
    { id: 'payout-3', type: 'payout', at: 3, unit: 'money', amount: 1000 },
    { id: 'payout-4', type: 'payout', at: 4, unit: 'minutes', amount: 6 },
    { id: 'payout-5', type: 'payout', at: 5, unit: 'minutes', amount: 6 },
  ]);
  assert.equal(s.money.balance, 0);
  assert.equal(s.minutes.balance, 0);
  assert.equal(s.minutes.todayMax, 0);
});

/* ---------------- Liên quan chức năng khác ---------------- */
test('Xoá toàn bộ lịch sử không làm mất số dư và thưởng chờ chọn', () => {
  reset();
  earn('minutes', { level: 3 });
  creditBonus(mk(), BOTH);
  clearHistory();
  assert.deepEqual(bal(), [1000, 6]);
  assert.equal(getPendingRewards().length, 1);
});

test('summarize: 30 lần nhận thưởng gần nhất, mới nhất ở trên, không gồm chờ chọn', () => {
  const ledger = Array.from({ length: 35 }, (_, i) => ({ id: `earn-${i}`, type: 'earn', at: i + 1, choice: 'money', amount: 1000, minutes: 1, chosenAt: i + 1 }));
  ledger.push({ id: 'earn-p', type: 'earn', at: 100, choice: null, amount: 0, minutes: 0, offers: rewardOffers({ total: 10, level: 1 }) });
  const s = summarize(ledger);
  assert.equal(s.recentEarns.length, 30);
  assert.equal(s.recentEarns[0].id, 'earn-34');
  assert.equal(s.money.balance, 35000);
  assert.equal(s.pending.length, 1);
});

/* ---------------- Định dạng ---------------- */
test('formatVnd', () => {
  assert.equal(formatVnd(12000), '12.000đ');
  assert.equal(formatVnd(0), '0đ');
  assert.equal(formatVnd(500), '500đ');
  assert.equal(formatVnd(1234567), '1.234.567đ');
});

test('formatMinutes', () => {
  assert.equal(formatMinutes(45), '45 phút');
  assert.equal(formatMinutes(90), '90 phút (1 giờ 30 phút)');
  assert.equal(formatMinutes(60), '60 phút (1 giờ)');
  assert.equal(formatMinutes(0), '0 phút');
  assert.equal(formatMinutes(125), '125 phút (2 giờ 5 phút)');
});

test('offerText / rewardParts theo loại đang bật', () => {
  const o = rewardOffers({ total: 10, level: 2 });
  assert.equal(offerText(o, BOTH), '💰 2.000đ hoặc 🎮 4 phút');
  assert.equal(offerText(o, MONEY), '💰 2.000đ');
  assert.equal(offerText(o, MINUTES), '🎮 4 phút');
  const tx = { type: 'earn', choice: 'minutes', amount: 500, minutes: 4 };
  assert.deepEqual(rewardParts(tx, BOTH).map((p) => `${p.icon} ${p.text}${p.chosen ? '*' : ''}`), ['🎮 +4 phút*', '💰 +500đ']);
  assert.deepEqual(rewardParts(tx, MONEY).map((p) => p.text), ['+500đ']);
  assert.deepEqual(rewardParts({ ...tx, choice: null }, BOTH), []);
  assert.deepEqual(rewardParts({ type: 'earn', amount: 2000 }, BOTH).map((p) => p.text), ['+2.000đ'], 'giao dịch cũ');
});

/* ---------------- Kịch bản mẫu mục 5 ---------------- */
test('Kịch bản mục 5: đối chiếu từng bước', () => {
  saveSettings({ bonusEnabled: true, playtimeEnabled: true, dailyPlayLimit: 60 });
  // 0. Sau khi nâng cấp, số dư cũ còn 12.000đ
  saveBonus({ ledger: [{ id: 'earn-old', type: 'earn', at: 1, amount: 12000 }].map(normalizeTx) });
  assert.deepEqual(bal(), [12000, 0]);
  // 1. 20 câu Vừa, 19/20 → 🎮
  earn('minutes', { total: 20, correct: 19, level: 2 });
  assert.deepEqual(bal(), [13000, 8]);
  // 2. 20 câu Khó, 18/20 → 🎮
  earn('minutes', { total: 20, correct: 18, level: 3 });
  assert.deepEqual(bal(), [14500, 20]);
  // 3. 10 câu Dễ, 10/10 → 💰
  earn('money', { total: 10, correct: 10, level: 1 });
  assert.deepEqual(bal(), [15500, 21]);
  // 4. Bố mẹ cho chơi 15 phút
  assert.ok(payout('minutes', 15));
  assert.deepEqual(bal(), [15500, 6]);
  // 5. Tối đa hôm nay = min(6, 60 − 15) = 6
  assert.equal(getBonusSummary().minutes.todayMax, 6);
  assert.equal(payout('minutes', 7), null);
  // 6. Trả 10.000đ
  assert.ok(payout('money', 10000, 'Mua truyện'));
  assert.deepEqual(bal(), [5500, 6]);
  // 7. 20 câu Khó, 20/20, thoát trước khi chọn → chờ chọn
  const e7 = mk({ total: 20, correct: 20, level: 3 });
  assert.equal(creditBonus(e7).pending, true);
  assert.deepEqual(bal(), [5500, 6]);
  assert.equal(getPendingRewards().length, 1);
  // 8. Hôm sau chọn 🎮
  chooseReward(getPendingRewards()[0].historyId, 'minutes');
  assert.deepEqual(bal(), [7000, 18]);
  assert.equal(getPendingRewards().length, 0);
});
