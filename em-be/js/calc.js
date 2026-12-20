/**
 * Trang "Hành trình của em" – các phép tính ngày, tuần, mốc (hàm thuần, không đụng DOM).
 *
 * Quy ước:
 * - Một "ngày" là số nguyên = số ngày kể từ 01/01/1970 (theo UTC của năm/tháng/ngày),
 *   nên không bị lệch múi giờ. "Hôm nay" lấy theo ngày giờ trên iPad (dayOf).
 * - Tuần thai theo cách bác sĩ tính: ngày bắt đầu (IUI) là 2 tuần 0 ngày,
 *   ngày dự sinh là 40 tuần 0 ngày (= ngày bắt đầu + 266 ngày).
 * - Bố mẹ nhập ngày dự sinh theo bác sĩ thì mọi phép tính dựa trên ngày đó.
 */

export const DAY_MS = 86400000;
export const TERM_DAYS = 280; // 40 tuần
export const START_GEST_DAYS = 14; // ngày bắt đầu = 2 tuần 0 ngày
export const FIRST_WEEK = 3; // thẻ tuần đầu tiên (tuần 2 là mốc "Ngày đầu tiên")
export const DUE_WEEK = 40;
export const MAX_WEEK = 42;
export const DUE_MIN_OFFSET = 238; // ngày dự sinh hợp lệ: ngày bắt đầu + 238..294 ngày
export const DUE_MAX_OFFSET = 294;
export const START_MAX_AHEAD = 30; // ngày bắt đầu không được sau hôm nay quá 30 ngày

const pad = (n) => String(n).padStart(2, '0');
export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** 'YYYY-MM-DD' → số ngày, sai định dạng hoặc ngày không có thật → null. */
export function parseYMD(s) {
  if (typeof s !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  return fromParts(+m[1], +m[2], +m[3]);
}

/** Năm, tháng (1–12), ngày → số ngày; ngày không có thật → null. */
export function fromParts(y, mo, d) {
  if (![y, mo, d].every(Number.isInteger)) return null;
  const t = Date.UTC(y, mo - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return t / DAY_MS;
}

export function parts(day) {
  const dt = new Date(day * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

export function toYMD(day) {
  const { y, m, d } = parts(day);
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Ngày hôm nay (theo giờ của máy). */
export function dayOf(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/** Thứ trong tuần, 0 = Chủ nhật. */
export const weekday = (day) => new Date(day * DAY_MS).getUTCDay();

/* ---------------------------------------------------------------- Tuần thai */

/** Ngày dự sinh (số ngày) – theo bác sĩ nếu có, không thì tự tính. */
export function dueDay(cfg) {
  const start = parseYMD(cfg?.startDate);
  if (start == null) return null;
  const due = parseYMD(cfg.dueDate);
  return due ?? start + TERM_DAYS - START_GEST_DAYS;
}

/**
 * Tuổi của em ở ngày `today`.
 * @returns {null | {start:number, due:number, zero:number, days:number, week:number, day:number, daysLeft:number, started:boolean}}
 *   zero = ngày "0 tuần 0 ngày"; days = số ngày tuổi; daysLeft ≥ 0.
 */
export function gestation(cfg, today) {
  const start = parseYMD(cfg?.startDate);
  if (start == null) return null;
  const due = dueDay(cfg);
  const zero = due - TERM_DAYS;
  const days = today - zero;
  return {
    start,
    due,
    zero,
    days,
    week: Math.floor(days / 7),
    day: ((days % 7) + 7) % 7,
    daysLeft: Math.max(0, due - today),
    started: today >= start,
  };
}

/** Ngày bắt đầu của tuần thai `w`. */
export const weekStartDay = (zero, w) => zero + 7 * w;

/** Giai đoạn (1, 2, 3) theo tuần thai. */
export const phaseOf = (week) => (week <= 13 ? 1 : week <= 27 ? 2 : 3);

/** Dáng em bé (1–6) theo tuần thai – xem mục 4.3 tài liệu yêu cầu. */
export const stageOf = (week) => (week <= 5 ? 1 : week <= 8 ? 2 : week <= 13 ? 3 : week <= 20 ? 4 : week <= 30 ? 5 : 6);

/* ---------------------------------------------------------------- Sinh nhật con */

/** Sinh nhật (ngày/tháng) trong năm y; 29/02 năm không nhuận → 28/02. */
export function birthdayInYear(b, y) {
  const d = b.month === 2 && b.day === 29 && !isLeap(y) ? 28 : b.day;
  return fromParts(y, b.month, d);
}

/** Lần sinh nhật đầu tiên của con nằm trong [from, to], không có → null. */
export function birthdayBetween(b, from, to) {
  if (!b || from == null || to == null) return null;
  const y0 = parts(from).y;
  for (let y = y0; y <= y0 + 1; y++) {
    const day = birthdayInYear(b, y);
    if (day != null && day >= from && day <= to) return day;
  }
  return null;
}

/** Số tuổi tròn của người sinh {day, month, year} vào ngày `day`. */
export function ageOn(b, day) {
  if (!b?.year) return null;
  const { y, m, d } = parts(day);
  let age = y - b.year;
  if (m < b.month || (m === b.month && d < b.day)) age--;
  return age;
}

/* ---------------------------------------------------------------- Dòng thời gian */

/**
 * Ngày lễ trong khoảng [from, to].
 * @param {{recurring:Array<{md:string,icon:string,title:string}>, fixed:Array<{date:string,icon:string,title:string}>}} list
 */
export function expandHolidays(list, from, to) {
  const out = [];
  if (!list) return out;
  const y0 = parts(from).y;
  const y1 = parts(to).y;
  for (const h of list.recurring || []) {
    const [m, d] = h.md.split('-').map(Number);
    for (let y = y0; y <= y1; y++) {
      const day = fromParts(y, m, d);
      if (day != null && day >= from && day <= to) out.push({ day, icon: h.icon, title: h.title });
    }
  }
  for (const h of list.fixed || []) {
    const day = parseYMD(h.date);
    if (day != null && day >= from && day <= to) out.push({ day, icon: h.icon, title: h.title });
  }
  return out.sort((a, b) => a.day - b.day);
}

const RANK = { start: 0, week: 1, birthday: 2, special: 3, born: 4 };

/**
 * Dựng toàn bộ dòng thời gian cho ngày `today`.
 * Mỗi mốc: { id, kind: 'start'|'week'|'birthday'|'special'|'born', day, week (tuần thai ở ngày đó),
 *            phase, state: 'past'|'current'|'future'|'today', locked, daysUntil, labels[] }
 * @returns {null | {g, items, current, birthday, born, pastDue, end}}
 */
export function buildTimeline(cfg, today, holidays) {
  const g = gestation(cfg, today);
  if (!g) return null;
  const { start, zero, due } = g;
  const bornDay = cfg.born ? parseYMD(cfg.born.date) : null;
  const born = bornDay != null && bornDay >= start ? bornDay : null;

  // Tuần 41, 42 chỉ hiện khi đã tới mà em chưa chào đời (hoặc em chào đời trong tuần đó).
  let lastWeek = DUE_WEEK;
  const reach = born ?? today;
  if (reach >= weekStartDay(zero, 42)) lastWeek = 42;
  else if (reach >= weekStartDay(zero, 41)) lastWeek = 41;
  const end = born ?? weekStartDay(zero, MAX_WEEK + 1) - 1;

  const items = [{ id: 'start', kind: 'start', day: start }];
  for (let w = FIRST_WEEK; w <= lastWeek; w++) {
    const day = weekStartDay(zero, w);
    if (day < start) continue; // ngày dự sinh bác sĩ chỉnh sớm hơn: bỏ các tuần trước ngày bắt đầu
    if (born != null && day > born) continue; // em đã chào đời: ẩn các tuần sau ngày sinh
    items.push({ id: `w${w}`, kind: 'week', day, week: w });
  }

  const bday = birthdayBetween(cfg.childBirthday, start, end);
  if (bday != null) {
    const it = { id: 'bday', kind: 'birthday', day: bday, age: ageOn(cfg.childBirthday, bday) };
    items.push(it);
  }

  for (const sp of cfg.specialDays || []) {
    const day = parseYMD(sp.date);
    if (day != null && day >= start && day <= end) items.push({ id: `sp-${sp.id}`, kind: 'special', day, icon: sp.icon, title: sp.title });
  }

  if (born != null) items.push({ id: 'born', kind: 'born', day: born });

  items.sort((a, b) => a.day - b.day || RANK[a.kind] - RANK[b.kind]);

  // Trạng thái
  const progress = items.filter((it) => it.kind === 'start' || it.kind === 'week');
  let current = null;
  if (born == null && today >= start) current = [...progress].reverse().find((it) => it.day <= today) || null;
  for (const it of items) {
    it.week = it.kind === 'week' ? it.week : Math.max(2, Math.floor((it.day - zero) / 7));
    it.phase = it.kind === 'start' ? 1 : phaseOf(it.week);
    it.daysUntil = it.day - today;
    it.labels = [];
    if (it.kind === 'start' || it.kind === 'week') {
      if (born != null) it.state = 'past';
      else if (!current) it.state = 'future';
      else it.state = it.day < current.day ? 'past' : it === current ? 'current' : 'future';
    } else if (it.kind === 'born') {
      it.state = 'current';
    } else {
      it.state = it.day < today ? 'past' : it.day === today ? 'today' : 'future';
    }
    // Chỉ thẻ tuần chưa tới mới là "hộp quà bí mật"; ngày đầu tiên, sinh nhật, ngày đặc biệt luôn hiện.
    it.locked = it.kind === 'week' && it.state === 'future';
  }

  // Gắn nhãn ngày lễ vào mốc tuần (hoặc ngày đầu tiên) chứa ngày đó
  for (const h of expandHolidays(holidays, start, end)) {
    const host = [...progress].reverse().find((it) => it.day <= h.day);
    if (host) host.labels.push(h);
  }

  return {
    g,
    items,
    current,
    birthday: items.find((it) => it.kind === 'birthday') || null,
    born,
    pastDue: born == null && today > due,
    end,
  };
}

/** Khoá lưu "đã mở" của một mốc ngày = số ngày tuổi của em (đổi ngày dự sinh vẫn đúng nội dung). */
export const dayKey = (week, d) => week * 7 + d;

/**
 * Sáu mốc ngày nằm giữa mốc tuần `week` và tuần sau (bản 1.2.0).
 * Bỏ: ngày trước ngày bắt đầu, ngày sau khi em chào đời, ngày sinh nhật con (đã có mốc riêng).
 * @param {object} m  kết quả buildTimeline
 * @returns {Array<{id,kind:'day',key,day,week,d,phase,state:'past'|'today'|'future',locked,daysUntil,labels}>}
 */
export function daysOfWeek(m, week, today) {
  const host = m.items.find((it) => it.kind === 'week' && it.week === week);
  if (!host) return [];
  const out = [];
  for (let d = 1; d <= 6; d++) {
    const day = weekStartDay(m.g.zero, week) + d;
    if (day < m.g.start || (m.born != null && day > m.born) || m.birthday?.day === day) continue;
    const state = m.born != null || day < today ? 'past' : day === today ? 'today' : 'future';
    const key = dayKey(week, d);
    out.push({
      id: `d${key}`, kind: 'day', key, day, week, d, phase: phaseOf(week), state,
      locked: state === 'future', daysUntil: day - today, labels: host.labels.filter((h) => h.day === day),
    });
  }
  return out;
}

/* ---------------------------------------------------------------- Kiểm tra dữ liệu nhập */

/** @returns {string|null} câu báo lỗi, hợp lệ → null */
export function checkStart(ymd, today) {
  const d = parseYMD(ymd);
  if (d == null) return 'Bố mẹ chọn ngày bắt đầu nhé.';
  if (d > today + START_MAX_AHEAD) return 'Ngày bắt đầu ở quá xa trong tương lai, bố mẹ kiểm tra lại năm nhé.';
  return null;
}

export function checkDue(ymd, startYmd) {
  if (!ymd) return null;
  const d = parseYMD(ymd);
  const s = parseYMD(startYmd);
  if (d == null) return 'Ngày dự sinh không hợp lệ.';
  if (s == null) return null;
  if (d < s + DUE_MIN_OFFSET || d > s + DUE_MAX_OFFSET) return 'Ngày dự sinh có vẻ chưa đúng, bố mẹ kiểm tra lại nhé.';
  return null;
}

/** b = { day, month, year|null } */
export function checkBirthday(b, today) {
  if (!b) return null;
  if (fromParts(2000, b.month, b.day) == null) return 'Ngày sinh của con không có thật, bố mẹ kiểm tra lại nhé.';
  if (b.year != null) {
    const y = parts(today).y;
    if (!Number.isInteger(b.year) || b.year < y - 30 || b.year > y) return 'Năm sinh của con chưa đúng.';
    if (fromParts(b.year, b.month, b.day) == null) return 'Năm đó không có ngày 29/02.';
  }
  return null;
}

/** born = { date, weightG|null, lengthCm|null } */
export function checkBorn(born, startYmd, today) {
  const d = parseYMD(born?.date);
  const s = parseYMD(startYmd);
  if (d == null) return 'Bố mẹ chọn ngày em chào đời nhé.';
  if (s != null && d < s) return 'Ngày em chào đời phải sau ngày bắt đầu.';
  if (d > today) return 'Ngày em chào đời chưa tới mà.';
  if (born.weightG != null && !(Number.isInteger(born.weightG) && born.weightG >= 300 && born.weightG <= 7000))
    return 'Cân nặng ghi bằng gam, ví dụ 3200.';
  if (born.lengthCm != null && !(Number.isInteger(born.lengthCm) && born.lengthCm >= 20 && born.lengthCm <= 70))
    return 'Chiều dài ghi bằng xăng-ti-mét, ví dụ 50.';
  return null;
}

/* ---------------------------------------------------------------- Định dạng */

/** dd/mm nếu cùng năm với hôm nay, dd/mm/yyyy nếu khác năm. */
export function fmtDate(day, today) {
  const { y, m, d } = parts(day);
  return y === parts(today).y ? `${pad(d)}/${pad(m)}` : `${pad(d)}/${pad(m)}/${y}`;
}

export const fmtDateFull = (day) => {
  const { y, m, d } = parts(day);
  return `${pad(d)}/${pad(m)}/${y}`;
};

/** 430 → "430 g"; 1300 → "1 kg 300 g"; 3000 → "3 kg". */
export function fmtWeight(g) {
  if (g == null) return '';
  if (g < 1000) return `${g} g`;
  const kg = Math.floor(g / 1000);
  const r = g % 1000;
  return r ? `${kg} kg ${r} g` : `${kg} kg`;
}

/** { cm } → "5 cm"; { mm } → "2 mm". */
export function fmtLength(x) {
  if (x?.mm != null) return `${x.mm} mm`;
  if (x?.cm != null) return `${x.cm} cm`;
  return '';
}

/* ---------------------------------------------------------------- Xưng hô */

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Tên gọi: em bé (tên ở nhà hoặc "em"), bé (anh / chị / con). */
export function names(cfg) {
  const em = (cfg?.nickname || '').trim() || 'em';
  const anhChi = cfg?.siblingRole === 'anh' ? 'anh' : cfg?.siblingRole === 'chi' ? 'chị' : 'con';
  return { em, anhChi };
}

/** Tên gọi trong lời "em thì thầm": chưa chọn anh/chị thì em gọi "anh chị" (không gọi "con"). */
export function whisperNames(cfg) {
  const n = names(cfg);
  return n.anhChi === 'con' ? { ...n, anhChi: 'anh chị' } : n;
}

/** Điền {em} {Em} {anhChi} {AnhChi} vào câu. */
export function fill(text, n, extra = {}) {
  return String(text).replace(/\{(\w+)\}/g, (all, k) => {
    if (k === 'em') return n.em;
    if (k === 'Em') return cap(n.em);
    if (k === 'anhChi') return n.anhChi;
    if (k === 'AnhChi') return cap(n.anhChi);
    return k in extra ? String(extra[k]) : all;
  });
}
