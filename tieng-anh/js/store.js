/**
 * Trang "Ôn Tiếng Anh lớp 2" – lưu dữ liệu trên iPad, một khoá localStorage duy nhất.
 * Dữ liệu hỏng thì bỏ phần hỏng, không làm trang lỗi.
 */
import { BANK } from './content.js';

export const KEY = 'ta2:data';
export const DATA_V = 1;
const MAX_HISTORY = 50;

const num = Number.isFinite;
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const validIds = (type, ids) =>
  Object.hasOwn(BANK, type) && Array.isArray(ids) && ids.length > 0 && ids.every((id) => BANK[type].some((x) => x.id === id));

function cleanSession(raw) {
  const s = obj(raw);
  if (!s || !validIds(s.type, s.ids)) return null;
  const { type, ids, startedAt, endsAt, frontier, view, itemLeftMs, itemEndsAt } = s;
  if (![startedAt, endsAt, itemLeftMs].every(num) || endsAt <= startedAt) return null;
  if (!Number.isInteger(frontier) || !Number.isInteger(view)) return null;
  if (frontier < 0 || frontier > ids.length || view < 0 || view > frontier) return null;
  const running = view === frontier && frontier < ids.length;
  if (running ? !num(itemEndsAt) : itemEndsAt !== null) return null;
  return { type, ids, startedAt, endsAt, frontier, view, itemLeftMs, itemEndsAt };
}

function cleanEntry(raw) {
  const h = obj(raw);
  // Câu đã bị bỏ khỏi sách vẫn giữ được trong lịch sử cũ: chỉ lọc id lạ, không bỏ cả bài.
  if (!h || !Object.hasOwn(BANK, h.type) || !Array.isArray(h.ids) || !num(h.finishedAt)) return null;
  const ids = h.ids.filter((id) => validIds(h.type, [id]));
  if (!ids.length) return null;
  const marks = Object.fromEntries(Object.entries(obj(h.marks) ?? {}).filter(([id, v]) => ids.includes(id) && typeof v === 'boolean'));
  return { type: h.type, finishedAt: h.finishedAt, usedSec: num(h.usedSec) ? h.usedSec : 0, reached: num(h.reached) ? h.reached : ids.length, ids, marks };
}

/** Đưa dữ liệu bất kỳ về đúng cấu trúc. */
export function normalize(raw) {
  const r = obj(raw) ?? {};
  return {
    v: DATA_V,
    sound: r.sound !== false,
    voice: r.voice !== false,
    viVoice: typeof r.viVoice === 'string' ? r.viVoice : null, // voiceURI đã chọn, null = giọng mặc định của máy
    session: cleanSession(r.session),
    history: (Array.isArray(r.history) ? r.history : []).map(cleanEntry).filter(Boolean).slice(-MAX_HISTORY),
  };
}

let memory = null; // dự phòng khi trình duyệt không cho lưu

export function load() {
  try {
    return normalize(JSON.parse(globalThis.localStorage.getItem(KEY)) ?? memory);
  } catch {
    return normalize(memory);
  }
}

export function save(data) {
  memory = normalize(data);
  try {
    globalThis.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch (e) {
    console.warn('Không lưu được dữ liệu', e);
  }
  return memory;
}
