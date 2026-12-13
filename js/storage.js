/**
 * Lưu trữ cục bộ bằng localStorage.
 *
 * Khoá (tiền tố "tl2:"):
 *   version     số phiên bản cấu trúc dữ liệu (để nâng cấp sau này)
 *   settings    { childName, sound, voice, timer, bonusEnabled, playtimeEnabled, dailyPlayLimit,
 *                 enabledTopics[], knownTopics[], lastBackupAt }
 *   history     [ { id, startedAt, finishedAt, durationMs, topics[], level, mode, total, correct,
 *                   scorePct, stars, questions[ {text, big, visual, choices, answer, userAnswer, isCorrect, ...} ] } ]
 *                 (mới nhất ở đầu; chỉ giữ chi tiết câu hỏi của 500 bài gần nhất)
 *   inProgress  bài đang làm dở (hoặc null)
 *   badges      [ { id, count, firstAt, lastAt } ]
 *   stats       { totalStars }
 *   bonus       { ledger: [ giao dịch ] }   (phần thưởng tiền + phút chơi – xem js/bonus.js)
 *                 earn:   { id: 'earn-<historyId>', type, at, historyId, count, level, topics[], score10, k,
 *                           offers: { money: {amount, minutes}, minutes: {amount, minutes} },
 *                           choice: null|'money'|'minutes', chosenAt, amount, minutes, auto? }
 *                 payout: { id: 'payout-<at>', type, at, unit: 'money'|'minutes', amount, note }
 *                 (không bị "Xoá toàn bộ lịch sử" xoá; số dư luôn tính lại từ sổ giao dịch)
 */
import { TOPICS, LEGACY_TOPIC_IDS } from './topics.js';

const PREFIX = 'tl2:';
export const DATA_VERSION = 3;
export const DEFAULT_DAILY_PLAY_LIMIT = 60; // phút (QĐ5)
export const MAX_DETAILED = 500;

/* ---------- Lớp an toàn quanh localStorage ---------- */
const memory = new Map();
let available = true;
try {
  const k = PREFIX + '__test';
  localStorage.setItem(k, '1');
  localStorage.removeItem(k);
} catch {
  available = false; // chế độ riêng tư hoặc bị chặn → dùng tạm bộ nhớ
}

export const storageAvailable = () => available;

function read(key, fallback) {
  try {
    const raw = available ? localStorage.getItem(PREFIX + key) : memory.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  const raw = JSON.stringify(value);
  if (!available) {
    memory.set(key, raw);
    return true;
  }
  try {
    localStorage.setItem(PREFIX + key, raw);
    return true;
  } catch (e) {
    console.warn('Không ghi được dữ liệu', key, e);
    return false;
  }
}

/* ---------- Nâng cấp cấu trúc ---------- */
function migrate() {
  const v = read('version', 0);
  if (v === DATA_VERSION) return;
  // v0 → v1: chưa có dữ liệu cũ, chỉ cần ghi số phiên bản.
  // v1 → v2: thêm ống heo tiền thưởng (bắt đầu từ 0, không cộng hồi tố – quyết định D1).
  if (v < 2 && !read('bonus', null)) write('bonus', { ledger: [] });
  // v2 → v3: phút chơi + trả thưởng từng phần. Chuẩn hoá giao dịch cũ (payout → unit 'money';
  //          earn → choice 'money', minutes 0). Không cộng phút chơi hồi tố. Số dư tiền giữ nguyên.
  if (v < 3) {
    const b = read('bonus', null);
    if (Array.isArray(b?.ledger)) write('bonus', { ledger: b.ledger.map(normalizeTx) });
  }
  // Các phiên bản sau thêm bước chuyển đổi tại đây: if (v < 4) { ... }
  write('version', DATA_VERSION);
}
migrate();

/* ---------- Cài đặt ---------- */
const allTopicIds = () => TOPICS.map((t) => t.id);

export function defaultSettings() {
  return {
    childName: '',
    sound: true,
    voice: true,
    timer: false,
    bonusEnabled: true, // thưởng tiền (giữ tên khoá cũ)
    playtimeEnabled: true, // thưởng phút chơi điện thoại
    dailyPlayLimit: DEFAULT_DAILY_PLAY_LIMIT, // 0 = không giới hạn
    enabledTopics: allTopicIds(),
    knownTopics: allTopicIds(),
    lastBackupAt: null,
  };
}

export function getSettings() {
  const s = { ...defaultSettings(), ...read('settings', {}) };
  // Chủ đề mới được thêm ở phiên bản sau → tự bật
  const known = new Set(s.knownTopics || []);
  const fresh = allTopicIds().filter((id) => !known.has(id));
  if (fresh.length) {
    s.enabledTopics = [...new Set([...s.enabledTopics, ...fresh])];
    s.knownTopics = allTopicIds();
    write('settings', s);
  }
  s.enabledTopics = s.enabledTopics.filter((id) => allTopicIds().includes(id));
  return s;
}

export function saveSettings(patch) {
  const s = { ...getSettings(), ...patch };
  write('settings', s);
  return s;
}

/* ---------- Lịch sử ---------- */
export function getHistory() {
  return read('history', []);
}

export function getHistoryItem(id) {
  return getHistory().find((h) => h.id === id);
}

/** Thêm một bài vào đầu lịch sử, cắt bớt chi tiết bài cũ khi cần. */
export function addHistory(entry) {
  const list = [entry, ...getHistory().filter((h) => h.id !== entry.id)];
  saveHistory(list);
}

function saveHistory(list) {
  list.sort((a, b) => b.finishedAt - a.finishedAt);
  list.forEach((h, i) => {
    if (i >= MAX_DETAILED) delete h.questions;
  });
  // Nếu đầy bộ nhớ: bỏ dần chi tiết của các bài cũ nhất rồi thử lại
  let keep = Math.min(list.length, MAX_DETAILED);
  while (!write('history', list) && keep > 10) {
    keep = Math.floor(keep * 0.8);
    list.forEach((h, i) => {
      if (i >= keep) delete h.questions;
    });
  }
}

export function clearHistory() {
  write('history', []);
  write('badges', []);
  write('stats', { totalStars: 0 });
  write('inProgress', null);
}

/* ---------- Bài đang làm dở ---------- */
export const getInProgress = () => read('inProgress', null);
export const saveInProgress = (state) => write('inProgress', state);
export const clearInProgress = () => write('inProgress', null);

/* ---------- Huy hiệu & sao ---------- */
export const getBadges = () => read('badges', []);

/** Ghi nhận huy hiệu; trả về true nếu là lần đầu đạt. */
export function awardBadge(id) {
  const list = getBadges();
  const now = Date.now();
  const found = list.find((b) => b.id === id);
  if (found) {
    found.count += 1;
    found.lastAt = now;
  } else list.push({ id, count: 1, firstAt: now, lastAt: now });
  write('badges', list);
  return !found;
}

export const getStats = () => ({ totalStars: 0, ...read('stats', {}) });

export function addStars(n) {
  const s = getStats();
  s.totalStars += n;
  write('stats', s);
}

/* ---------- Phần thưởng (ống heo + phút chơi) ---------- */
/**
 * Chuẩn hoá một giao dịch từ bản cũ (v2 trở về trước):
 *   earn thiếu `choice`  → choice 'money', minutes 0 (bản cũ chỉ thưởng tiền, cộng ngay)
 *   payout thiếu `unit`  → unit 'money'
 * Không sửa đối tượng gốc. Giao dịch đã đúng dạng được trả về y nguyên (bản sao).
 */
export function normalizeTx(t) {
  if (!t || typeof t !== 'object') return t;
  if (t.type === 'earn' && !('choice' in t)) return { ...t, choice: 'money', minutes: 0, chosenAt: t.at };
  if (t.type === 'earn' && t.minutes === undefined) return { ...t, minutes: 0 };
  if (t.type === 'payout' && t.unit === undefined) return { ...t, unit: 'money' };
  return { ...t };
}

export function getBonus() {
  const b = read('bonus', null);
  return { ledger: Array.isArray(b?.ledger) ? b.ledger.map(normalizeTx) : [] };
}

export function saveBonus(bonus) {
  return write('bonus', { ledger: bonus.ledger });
}

export const MAX_EARN = 10000; // tiền tối đa một bài
export const MAX_EARN_MINUTES = 12; // phút chơi tối đa một bài
const isInt = (n, min, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;
const validPack = (p) => !!p && isInt(p.amount, 0, MAX_EARN) && isInt(p.minutes, 0, MAX_EARN_MINUTES);

/** Giao dịch (đã chuẩn hoá) hợp lệ khi khôi phục; giao dịch lỗi bị bỏ qua. */
export function validTransaction(t) {
  if (!t || typeof t.id !== 'string' || !t.id || typeof t.at !== 'number' || !Number.isFinite(t.at)) return false;
  if (t.type === 'earn') {
    if (![null, 'money', 'minutes'].includes(t.choice)) return false;
    if (!isInt(t.amount, 0, MAX_EARN) || !isInt(t.minutes, 0, MAX_EARN_MINUTES)) return false;
    if (t.offers !== undefined && !(validPack(t.offers?.money) && validPack(t.offers?.minutes))) return false;
    // Thưởng chờ chọn phải có đủ hai gói để bé chọn sau này
    return t.choice !== null || t.offers !== undefined;
  }
  if (t.type === 'payout') return ['money', 'minutes'].includes(t.unit) && isInt(t.amount, 1);
  return false;
}

/**
 * Gộp hai sổ giao dịch theo `id` (đã có thì giữ bản đang có), sắp xếp theo thời gian.
 * Riêng `earn`: một bên đang chờ chọn, bên kia đã chọn → lấy bản đã chọn.
 * Giao dịch từ file cũ được chuẩn hoá trước khi gộp.
 * @returns {{ledger:object[], added:object[], updated:object[]}}
 */
export function mergeLedger(current, incoming) {
  const ledger = current.map(normalizeTx);
  const index = new Map(ledger.map((t, i) => [t.id, i]));
  const added = [];
  const updated = [];
  for (const raw of incoming || []) {
    const t = normalizeTx(raw);
    if (!validTransaction(t)) continue;
    if (index.has(t.id)) {
      const i = index.get(t.id);
      const mine = ledger[i];
      if (mine.type === 'earn' && t.type === 'earn' && mine.choice === null && t.choice !== null) {
        ledger[i] = t;
        updated.push(t);
      }
      continue;
    }
    index.set(t.id, ledger.length);
    ledger.push(t);
    added.push(t);
  }
  ledger.sort((a, b) => a.at - b.at);
  return { ledger, added, updated };
}

/* ---------- Sao lưu / Khôi phục ---------- */
export function exportData() {
  return {
    app: 'toan-lop-2',
    version: DATA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    history: getHistory(),
    badges: getBadges(),
    stats: getStats(),
    bonus: getBonus(),
  };
}

/**
 * Khôi phục từ file sao lưu. Lịch sử được GỘP (không mất bài đang có),
 * huy hiệu lấy số lần lớn hơn, cài đặt lấy theo file (chủ đề: xem restoredTopics), sổ phần thưởng gộp theo id.
 * Nhận file v1 (chưa có `bonus`), v2 (chỉ có tiền) và v3.
 * @returns {{added:number,total:number,bonusAdded:number,payoutAdded:number,bonusUpdated:number}}
 */
export function importData(data) {
  if (!data || data.app !== 'toan-lop-2' || !Array.isArray(data.history)) {
    throw new Error('File không đúng định dạng sao lưu của ứng dụng.');
  }
  if (data.version > DATA_VERSION) {
    throw new Error('File sao lưu được tạo từ phiên bản mới hơn. Hãy cập nhật ứng dụng trước.');
  }
  const current = getHistory();
  const ids = new Set(current.map((h) => h.id));
  const valid = data.history.filter((h) => h && h.id && typeof h.finishedAt === 'number' && typeof h.scorePct === 'number');
  const fresh = valid.filter((h) => !ids.has(h.id));
  saveHistory([...current, ...fresh]);

  const badges = getBadges();
  for (const b of data.badges || []) {
    const mine = badges.find((x) => x.id === b.id);
    if (!mine) badges.push(b);
    else {
      mine.count = Math.max(mine.count, b.count || 1);
      mine.firstAt = Math.min(mine.firstAt, b.firstAt || mine.firstAt);
    }
  }
  write('badges', badges);

  const stats = getStats();
  stats.totalStars = Math.max(stats.totalStars, data.stats?.totalStars || 0);
  write('stats', stats);

  const incoming = Array.isArray(data.bonus?.ledger) ? data.bonus.ledger : [];
  const merged = mergeLedger(getBonus().ledger, incoming);
  const bonusAdded = merged.added.filter((t) => t.type === 'earn').length;
  const payoutAdded = merged.added.filter((t) => t.type === 'payout').length;
  if (merged.added.length || merged.updated.length) saveBonus({ ledger: merged.ledger });

  if (data.settings) {
    const { childName, sound, voice, timer, bonusEnabled, playtimeEnabled, dailyPlayLimit } = data.settings;
    const patch = { childName, sound, voice, timer, enabledTopics: restoredTopics(data.settings) };
    if (typeof bonusEnabled === 'boolean') patch.bonusEnabled = bonusEnabled;
    if (typeof playtimeEnabled === 'boolean') patch.playtimeEnabled = playtimeEnabled;
    if (Number.isInteger(dailyPlayLimit) && dailyPlayLimit >= 0) patch.dailyPlayLimit = dailyPlayLimit;
    saveSettings(patch);
  }
  return { added: fresh.length, total: current.length + fresh.length, bonusAdded, payoutAdded, bonusUpdated: merged.updated.length };
}

/**
 * Chủ đề bật sau khi khôi phục: chủ đề file đã biết (`knownTopics` của file; file không có trường này
 * thì coi là 7 chủ đề ban đầu) lấy theo file; chủ đề file chưa biết (thêm ở bản sau) giữ trạng thái
 * theo máy hiện tại – để file cũ không tắt mất các chủ đề mới.
 */
export function restoredTopics(fileSettings) {
  const current = getSettings().enabledTopics;
  const fileEnabled = Array.isArray(fileSettings?.enabledTopics) ? fileSettings.enabledTopics : null;
  if (!fileEnabled) return current;
  const fileKnown = new Set(Array.isArray(fileSettings.knownTopics) ? fileSettings.knownTopics : LEGACY_TOPIC_IDS);
  return allTopicIds().filter((id) => (fileKnown.has(id) ? fileEnabled.includes(id) : current.includes(id)));
}

/** Xin trình duyệt giữ dữ liệu lâu dài (giảm nguy cơ iOS tự xoá). */
export function requestPersistence() {
  try {
    navigator.storage?.persist?.();
  } catch { /* không hỗ trợ */ }
}
