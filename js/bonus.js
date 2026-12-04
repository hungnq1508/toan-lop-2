/**
 * Phần thưởng: tiền "Ống heo" + "phút chơi điện thoại" (không phụ thuộc giao diện).
 *
 * Quy tắc (requirement/20261124_tien-thuong-bai-kiem-tra.md, sửa đổi bởi
 * requirement/20261204_thuong-phut-choi-va-tra-thuong-tung-phan.md):
 *   Một bài được thưởng khi: hình thức Kiểm tra · điểm ≥ 9 · đề mới (kind 'normal')
 *   · 10 hoặc 20 câu · bật ít nhất một loại thưởng · chưa từng được thưởng (theo entry.id).
 *
 *   Mỗi bài có k đơn vị thưởng (UNITS_TABLE). 1 đơn vị = 1.000đ = 2 phút chơi.
 *   Bé chọn một trong hai gói: bên được chọn nhận đủ, bên kia nhận 1/4 rồi làm tròn lên
 *   (tiền lên bội số 500đ, phút lên số nguyên). Chỉ bật một loại thì cộng ngay loại đó.
 *
 * Số dư KHÔNG lưu riêng mà luôn tính từ sổ giao dịch (bonus.ledger):
 *   - Số dư từng loại = tổng `earn` đã chọn − tổng `payout` của loại đó (âm thì hiển thị 0).
 *   - Tổng đã nhận từng loại = tổng `payout` của loại đó.
 *   - `earn` có `choice: null` là thưởng chờ chọn, chưa tính vào số dư.
 */
import { getBonus, saveBonus, getSettings, normalizeTx, DEFAULT_DAILY_PLAY_LIMIT } from './storage.js';

/** Số đơn vị thưởng k: số câu → mức độ (1 Dễ, 2 Vừa, 3 Khó). */
export const UNITS_TABLE = Object.freeze({
  10: Object.freeze({ 1: 1, 2: 2, 3: 3 }),
  20: Object.freeze({ 1: 2, 2: 4, 3: 6 }),
});

export const MONEY_PER_UNIT = 1000; // đồng
export const MINUTES_PER_UNIT = 2; // phút chơi
const MONEY_STEP = 500; // tiền ở gói 🎮 làm tròn lên bội số 500đ (QĐ1)

/** Gói thưởng cho k đơn vị: bên được chọn nhận đủ, bên kia 1/4 làm tròn lên. */
export function offersForUnits(k) {
  return {
    money: { amount: k * MONEY_PER_UNIT, minutes: Math.ceil((k * MINUTES_PER_UNIT) / 4) },
    minutes: { amount: Math.ceil((k * MONEY_PER_UNIT) / 4 / MONEY_STEP) * MONEY_STEP, minutes: k * MINUTES_PER_UNIT },
  };
}

const freezeOffers = (o) => Object.freeze({ money: Object.freeze(o.money), minutes: Object.freeze(o.minutes) });

/**
 * BẢNG THƯỞNG: số câu → mức độ → { money: {amount, minutes}, minutes: {amount, minutes} }.
 * Muốn đổi mức thưởng chỉ cần sửa UNITS_TABLE / tỷ giá ở trên.
 * Thưởng được chốt lúc nộp bài (lưu kèm giao dịch) nên đổi bảng không tính lại khoản cũ.
 */
export const REWARD_TABLE = Object.freeze(
  Object.fromEntries(
    Object.entries(UNITS_TABLE).map(([count, row]) => [
      count,
      Object.freeze(Object.fromEntries(Object.entries(row).map(([level, k]) => [level, freezeOffers(offersForUnits(k))]))),
    ]),
  ),
);

/** Số đơn vị thưởng theo số câu + mức độ; 0 nếu không có trong bảng. */
export const unitsFor = (count, level) => UNITS_TABLE[count]?.[level] || 0;

/** Hai gói thưởng của một bài (theo số câu + mức độ), null nếu không có trong bảng. */
export function rewardOffers(entry) {
  const o = entry && REWARD_TABLE[entry.total]?.[entry.level];
  return o ? { money: { ...o.money }, minutes: { ...o.minutes } } : null;
}

/* ---------- Bật / tắt từng loại thưởng ---------- */
export const moneyEnabled = () => getSettings().bonusEnabled !== false;
export const playtimeEnabled = () => getSettings().playtimeEnabled !== false;

/** Loại thưởng đang bật. opts.money / opts.minutes (true/false) ghi đè cài đặt – dùng cho kiểm thử. */
export function rewardModes(opts = {}) {
  const s = getSettings();
  return {
    money: opts.money ?? s.bonusEnabled !== false,
    minutes: opts.minutes ?? s.playtimeEnabled !== false,
  };
}

/** Có bật ít nhất một loại thưởng không. */
export const bonusEnabled = (opts = {}) => {
  const m = rewardModes(opts);
  return m.money || m.minutes;
};

/** Giới hạn phút chơi được trả mỗi ngày (0 = không giới hạn). */
export function dailyPlayLimit() {
  const v = getSettings().dailyPlayLimit;
  return Number.isInteger(v) && v >= 0 ? v : DEFAULT_DAILY_PLAY_LIMIT;
}

/**
 * Bài có thuộc diện xét thưởng không (ĐK1, ĐK3, ĐK4, ĐK5) – chưa xét điểm.
 * opts.enabled ghi đè "có bật ít nhất một loại thưởng".
 */
export function isBonusEligible(entry, opts = {}) {
  const enabled = opts.enabled ?? bonusEnabled(opts);
  if (!enabled || !entry) return false;
  if (entry.mode !== 'test') return false;
  if ((entry.kind || 'normal') !== 'normal') return false;
  return unitsFor(entry.total, entry.level) > 0;
}

/** Điểm ≥ 9/10, so sánh số nguyên để tránh sai số làm tròn (ĐK2). */
export const passesScore = (entry) => entry.correct * 10 >= 9 * entry.total;

/** Bài có đạt thưởng không (chưa xét ĐK6 "đã thưởng chưa" – việc đó do creditBonus() đảm bảo). */
export const earnsReward = (entry, opts = {}) => isBonusEligible(entry, opts) && passesScore(entry);

const earnId = (historyId) => `earn-${historyId}`;

/** Phần thưởng thực nhận khi chỉ bật một loại (cộng ngay, không hỏi bé). */
function autoReward(offers, modes) {
  if (modes.money) return { choice: 'money', amount: offers.money.amount, minutes: 0 };
  return { choice: 'minutes', amount: 0, minutes: offers.minutes.minutes };
}

/**
 * Ghi thưởng cho một bài vừa nộp. Idempotent theo entry.id.
 *   - Bật cả hai loại → ghi thưởng chờ chọn (chưa cộng gì vào số dư).
 *   - Chỉ bật một loại → cộng ngay loại đó.
 * @returns {{pending:boolean, amount:number, minutes:number, offers:object}|null}
 *          null nếu không đạt hoặc đã ghi trước đó
 */
export function creditBonus(entry, opts = {}) {
  const modes = rewardModes(opts);
  if (!earnsReward(entry, { ...opts, enabled: modes.money || modes.minutes })) return null;
  const bonus = getBonus();
  const id = earnId(entry.id);
  if (bonus.ledger.some((t) => t.id === id)) return null;
  const offers = rewardOffers(entry);
  const pending = modes.money && modes.minutes;
  const now = Date.now();
  const got = pending ? { choice: null, amount: 0, minutes: 0 } : { ...autoReward(offers, modes), auto: true };
  bonus.ledger.push({
    id,
    type: 'earn',
    at: now,
    historyId: entry.id,
    count: entry.total,
    level: entry.level,
    topics: [...(entry.topics || [])],
    score10: entry.score10,
    k: unitsFor(entry.total, entry.level),
    offers,
    chosenAt: pending ? null : now,
    ...got,
  });
  saveBonus(bonus);
  return { pending, amount: got.amount, minutes: got.minutes, offers };
}

/**
 * Bé chọn gói cho một thưởng đang chờ chọn (cập nhật giao dịch tại chỗ, cùng id).
 * Chỉ bật một loại thì cộng theo loại còn bật (bỏ qua `choice`). Tắt cả hai thì giữ nguyên.
 * Chỉ có tác dụng một lần: gọi lại, hoặc bài không tồn tại / không chờ chọn → null.
 * @param {'money'|'minutes'|null} choice
 * @returns {object|null} giao dịch sau khi cập nhật
 */
export function chooseReward(historyId, choice, opts = {}) {
  const modes = rewardModes(opts);
  if (!modes.money && !modes.minutes) return null;
  const bonus = getBonus();
  const tx = bonus.ledger.find((t) => t.type === 'earn' && t.historyId === historyId && t.choice === null);
  if (!tx) return null;
  const offers = tx.offers || offersForUnits(tx.k || unitsFor(tx.count, tx.level));
  let got;
  if (modes.money && modes.minutes) {
    if (choice !== 'money' && choice !== 'minutes') return null;
    got = { choice, amount: offers[choice].amount, minutes: offers[choice].minutes };
  } else got = { ...autoReward(offers, modes), auto: true };
  Object.assign(tx, got, { offers, chosenAt: Date.now() });
  saveBonus(bonus);
  return { ...tx };
}

/** Các thưởng đang chờ chọn, cũ nhất trước. */
export const getPendingRewards = () => pendingOf(getBonus().ledger);
const pendingOf = (ledger) => ledger.filter((t) => t.type === 'earn' && t.choice === null).sort((a, b) => a.at - b.at);

/** Gói bé tự chọn lần gần nhất ('money' | 'minutes' | null) – để làm nổi trong hộp chọn. */
export function lastChoice() {
  let best = null;
  for (const t of getBonus().ledger) {
    if (t.type !== 'earn' || !t.choice || t.auto || !t.offers) continue;
    if (!best || (t.chosenAt || t.at) > (best.chosenAt || best.at)) best = t;
  }
  return best ? best.choice : null;
}

/* ---------- Ngày theo giờ trên iPad ---------- */
export function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function endOfDay(ts) {
  const d = new Date(startOfDay(ts));
  d.setDate(d.getDate() + 1); // đúng cả ngày chuyển giờ mùa hè
  return d.getTime();
}

export const RECENT_EARNS = 30;

/**
 * Tóm tắt từ một sổ giao dịch (hàm thuần, dùng cho cả kiểm thử).
 * @param {object[]} ledger
 * @param {{now?:number, limit?:number}} opts  limit = giới hạn phút mỗi ngày (0 = không giới hạn)
 */
export function summarize(ledger, { now = Date.now(), limit = DEFAULT_DAILY_PLAY_LIMIT } = {}) {
  const txs = ledger.map(normalizeTx);
  const earns = txs.filter((t) => t.type === 'earn' && t.choice !== null);
  const payouts = txs.filter((t) => t.type === 'payout').sort((a, b) => b.at - a.at);
  const sum = (list, key) => list.reduce((s, t) => s + (t[key] || 0), 0);
  const paidOf = (unit) => payouts.filter((t) => t.unit === unit);

  const moneyPaid = sum(paidOf('money'), 'amount');
  const minutesPaid = sum(paidOf('minutes'), 'amount');
  const from = startOfDay(now);
  const to = endOfDay(now);
  const paidToday = sum(paidOf('minutes').filter((t) => t.at >= from && t.at < to), 'amount');
  const minutesBalance = Math.max(0, sum(earns, 'minutes') - minutesPaid);
  const todayMax = limit > 0 ? Math.max(0, Math.min(minutesBalance, limit - paidToday)) : minutesBalance;

  return {
    money: { balance: Math.max(0, sum(earns, 'amount') - moneyPaid), paid: moneyPaid },
    minutes: { balance: minutesBalance, paid: minutesPaid, paidToday, todayMax, limit },
    pending: pendingOf(txs),
    recentEarns: earns.sort((a, b) => (b.chosenAt || b.at) - (a.chosenAt || a.at)).slice(0, RECENT_EARNS),
    payouts,
  };
}

/** @returns {{money:{balance,paid}, minutes:{balance,paid,paidToday,todayMax,limit}, pending:object[], recentEarns:object[], payouts:object[]}} */
export const getBonusSummary = (opts = {}) => summarize(getBonus().ledger, { limit: dailyPlayLimit(), ...opts });

/** Bản đồ historyId → giao dịch earn (để gắn nhãn trong Lịch sử / Xem lại bài / Kết quả). */
export function earnedByHistory() {
  const map = new Map();
  for (const t of getBonus().ledger) if (t.type === 'earn') map.set(t.historyId, t);
  return map;
}

/**
 * Bố mẹ trả thưởng một phần hoặc toàn bộ số dư của một loại.
 * Kiểm tra: số nguyên ≥ 1, không quá số dư; phút chơi không quá mức tối đa hôm nay.
 * @param {'money'|'minutes'} unit
 * @param {{now?:number, limit?:number}} opts  dùng cho kiểm thử
 * @returns {object|null} giao dịch vừa ghi, null nếu không hợp lệ
 */
export function payout(unit, amount, note = '', opts = {}) {
  if (unit !== 'money' && unit !== 'minutes') return null;
  if (!Number.isInteger(amount) || amount < 1) return null;
  const now = opts.now ?? Date.now();
  const bonus = getBonus();
  const s = summarize(bonus.ledger, { now, limit: opts.limit ?? dailyPlayLimit() });
  const max = unit === 'money' ? s.money.balance : s.minutes.todayMax;
  if (amount > max) return null;
  let at = now;
  while (bonus.ledger.some((t) => t.id === `payout-${at}`)) at++;
  const tx = { id: `payout-${at}`, type: 'payout', at, unit, amount, note: String(note || '').trim().slice(0, 50) };
  bonus.ledger.push(tx);
  saveBonus(bonus);
  return tx;
}

/* ---------- Định dạng ---------- */
/** 12000 → "12.000đ" (giống nhau trên Safari và Chrome). */
export function formatVnd(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? '-' : '';
  return `${sign}${String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
}

/** 90 → "1 giờ 30 phút"; 60 → "1 giờ"; 45 → "45 phút". */
export function formatHours(n) {
  const v = Math.round(Number(n) || 0);
  const h = Math.floor(v / 60);
  const m = v % 60;
  return h ? `${h} giờ${m ? ` ${m} phút` : ''}` : `${m} phút`;
}

/** 45 → "45 phút"; 90 → "90 phút (1 giờ 30 phút)"; 60 → "60 phút (1 giờ)". */
export function formatMinutes(n) {
  const v = Math.round(Number(n) || 0);
  return v < 60 ? `${v} phút` : `${v} phút (${formatHours(v)})`;
}

/**
 * Mô tả gói thưởng của một bài theo loại đang bật, ví dụ "💰 2.000đ hoặc 🎮 4 phút".
 * @returns {string} chuỗi thuần (chưa có HTML); '' nếu không có loại nào bật
 */
export function offerText(offers, modes = rewardModes()) {
  if (!offers) return '';
  const parts = [];
  if (modes.money) parts.push(`💰 ${formatVnd(offers.money.amount)}`);
  if (modes.minutes) parts.push(`🎮 ${formatMinutes(offers.minutes.minutes)}`);
  return parts.join(' hoặc ');
}

/**
 * Các phần đã nhận của một giao dịch earn theo loại đang bật, gói được chọn đứng trước.
 * @returns {{icon:string, text:string, chosen:boolean}[]}  rỗng nếu đang chờ chọn
 */
export function rewardParts(tx, modes = rewardModes()) {
  if (!tx || tx.choice === null) return [];
  const t = normalizeTx(tx);
  const parts = [];
  if (modes.money && t.amount > 0) parts.push({ unit: 'money', icon: '💰', text: `+${formatVnd(t.amount)}`, chosen: t.choice === 'money' });
  if (modes.minutes && t.minutes > 0) parts.push({ unit: 'minutes', icon: '🎮', text: `+${formatMinutes(t.minutes)}`, chosen: t.choice === 'minutes' });
  return parts.sort((a, b) => b.chosen - a.chosen);
}
