/**
 * Trang "Hành trình của em" – lưu dữ liệu trên iPad (localStorage, khoá có tiền tố "emb:")
 * và sao lưu / khôi phục riêng. Không đọc, không ghi khoá của ứng dụng Toán (tiền tố tl2).
 *
 * ⚠️ Không đặt ngày hay tên thật làm giá trị mặc định: kho mã để công khai.
 */

export const KEY = 'emb:data';
export const DATA_V = 1;
export const BACKUP_APP = 'em-be';

export const DEFAULTS = Object.freeze({
  v: DATA_V,
  startDate: null, // 'YYYY-MM-DD' – ngày bắt đầu (IUI)
  dueDate: null, // 'YYYY-MM-DD' – ngày dự sinh theo bác sĩ (không bắt buộc)
  childBirthday: null, // { day, month, year|null } – ngày sinh của con
  birthdayWish: '', // lời chúc sinh nhật của bố mẹ
  nickname: '', // tên ở nhà của em
  siblingRole: null, // 'anh' | 'chi' | null
  babySex: 'unknown', // 'unknown' | 'boy' | 'girl'
  specialDays: [], // [{ id, date, title, icon }]
  born: null, // { date, weightG|null, lengthCm|null }
  openedWeeks: [], // tuần đã mở quà (0 = ngày đầu tiên, 99 = ngày em chào đời)
  openedDays: [], // mốc ngày đã mở (số ngày tuổi của em, xem dayKey trong calc.js)
  greetedBirthday: null, // 'YYYY-MM-DD' đã hiện màn hình chúc mừng sinh nhật
  sound: true,
  updatedAt: 0,
});

const YMD = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const ymd = (v) => (typeof v === 'string' && YMD.test(v) ? v : null);
const ints = (v) => (Array.isArray(v) ? [...new Set(v.filter(Number.isInteger))].sort((a, b) => a - b) : []);
const int = (v) => (Number.isInteger(v) ? v : null);

/** Đưa dữ liệu bất kỳ (có thể hỏng) về đúng cấu trúc. */
export function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const b = r.childBirthday;
  const born = r.born;
  return {
    v: DATA_V,
    startDate: ymd(r.startDate),
    dueDate: ymd(r.dueDate),
    childBirthday:
      b && int(b.day) && int(b.month) ? { day: b.day, month: b.month, year: int(b.year) } : null,
    birthdayWish: str(r.birthdayWish, 200),
    nickname: str(r.nickname, 20),
    siblingRole: r.siblingRole === 'anh' || r.siblingRole === 'chi' ? r.siblingRole : null,
    babySex: ['boy', 'girl'].includes(r.babySex) ? r.babySex : 'unknown',
    specialDays: Array.isArray(r.specialDays)
      ? r.specialDays
          .filter((s) => s && s.id && ymd(s.date))
          .map((s) => ({ id: String(s.id), date: s.date, title: str(s.title, 40), icon: str(s.icon, 8) || '⭐' }))
      : [],
    born: born && ymd(born.date) ? { date: born.date, weightG: int(born.weightG), lengthCm: int(born.lengthCm) } : null,
    openedWeeks: ints(r.openedWeeks),
    openedDays: ints(r.openedDays),
    greetedBirthday: ymd(r.greetedBirthday),
    sound: r.sound !== false,
    updatedAt: Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
  };
}

/* ---------- localStorage (có dự phòng khi trình duyệt không cho lưu) ---------- */
let memory = null;
function ls() {
  try {
    const s = globalThis.localStorage;
    const k = 'emb:__test';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}

export const canPersist = () => !!ls();

export function load() {
  const s = ls();
  if (!s) return normalize(memory);
  try {
    return normalize(JSON.parse(s.getItem(KEY) || 'null'));
  } catch {
    return normalize(null);
  }
}

/**
 * Ghi các trường thay đổi.
 * @param {boolean} settings  true khi bố mẹ sửa cài đặt (cập nhật updatedAt để gộp sao lưu).
 */
export function save(patch, settings = false) {
  const next = normalize({ ...load(), ...patch, ...(settings ? { updatedAt: Date.now() } : {}) });
  const s = ls();
  if (s) s.setItem(KEY, JSON.stringify(next));
  else memory = next;
  return next;
}

/** Xoá toàn bộ dữ liệu của trang (chỉ khoá "emb:"). */
export function clearAll() {
  const s = ls();
  memory = null;
  if (!s) return;
  for (let i = s.length - 1; i >= 0; i--) {
    const k = s.key(i);
    if (k && k.startsWith('emb:')) s.removeItem(k);
  }
}

/* ---------- Sao lưu / khôi phục ---------- */

export function makeBackup(data, now = new Date()) {
  return { app: BACKUP_APP, v: DATA_V, exportedAt: now.toISOString(), data: normalize(data) };
}

const SETTING_KEYS = ['startDate', 'dueDate', 'childBirthday', 'birthdayWish', 'nickname', 'siblingRole', 'babySex', 'born', 'sound'];

/**
 * Gộp file sao lưu vào dữ liệu đang có (hàm thuần).
 * - Cài đặt: lấy theo file nếu file mới hơn (updatedAt), hoặc máy chưa có ngày bắt đầu.
 * - openedWeeks, openedDays: hợp hai bên. specialDays: gộp theo id (bên mới hơn thắng khi trùng id).
 * @throws {Error} file không phải sao lưu của trang Em bé, hoặc từ phiên bản mới hơn.
 */
export function mergeBackup(current, file) {
  if (!file || file.app !== BACKUP_APP || typeof file.data !== 'object') {
    throw new Error('File không phải sao lưu của trang Em bé.');
  }
  if (file.v > DATA_V) throw new Error('File sao lưu được tạo từ phiên bản mới hơn. Hãy cập nhật trang trước.');
  const cur = normalize(current);
  const inc = normalize(file.data);
  const fileWins = inc.updatedAt > cur.updatedAt || !cur.startDate;
  const out = { ...cur };
  if (fileWins) {
    for (const k of SETTING_KEYS) out[k] = inc[k];
    out.updatedAt = inc.updatedAt;
  }
  out.openedWeeks = [...new Set([...cur.openedWeeks, ...inc.openedWeeks])].sort((a, b) => a - b);
  out.openedDays = ints([...cur.openedDays, ...inc.openedDays]);
  const byId = new Map();
  const [older, newer] = fileWins ? [cur, inc] : [inc, cur];
  for (const s of older.specialDays) byId.set(s.id, s);
  for (const s of newer.specialDays) byId.set(s.id, s);
  out.specialDays = [...byId.values()].sort((a, b) => a.date.localeCompare(b.date));
  out.greetedBirthday = [cur.greetedBirthday, inc.greetedBirthday].filter(Boolean).sort().pop() || null;
  return normalize(out);
}

/** Thay toàn bộ dữ liệu (sau khi gộp sao lưu). */
export function replaceAll(data) {
  const next = normalize(data);
  const s = ls();
  if (s) s.setItem(KEY, JSON.stringify(next));
  else memory = next;
  return next;
}
