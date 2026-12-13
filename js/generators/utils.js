/**
 * Tiện ích dùng chung cho các module sinh câu hỏi.
 *
 * QUY ƯỚC MỘT CÂU HỎI (object thuần, lưu được vào localStorage):
 * {
 *   topic:   'add-sub-20'            // id chủ đề (engine tự gán)
 *   level:   1 | 2 | 3               // Dễ / Vừa / Khó (engine tự gán)
 *   type:    'choice' | 'input' | 'compare' | 'truefalse'
 *   (phép nhân viết '×', phép chia viết ':' như trong sách: 10 : 2 = 5)
 *   text:    'Tính:'                 // câu dẫn (chữ thường, ≥ 32px)
 *   big:     '8 + 7 = ?'             // (tuỳ chọn) biểu thức chữ to. '?' = ô cần điền, '□' = ô điền dấu
 *   visual:  { kind: 'objects', ... } // (tuỳ chọn) mô tả hình minh hoạ, xem js/visuals.js
 *   choices: ['13', '15', ...]       // với choice / compare / truefalse
 *   answer:  '15'                    // luôn là chuỗi
 *   unit:    'cm'                    // (tuỳ chọn) đơn vị hiện cạnh ô điền số
 *   explain: '8 + 7 = 15'            // giải thích ngắn khi bé làm sai
 *   speak:   '...'                   // (tuỳ chọn) câu đọc thay cho text + big
 * }
 *
 * Các hàm ở đây KHÔNG dùng DOM để có thể chạy kiểm thử bằng Node.
 */

/** Giới hạn số mặc định (học kì 1). Chủ đề học kì 2 truyền `max` riêng (MAX_1000). */
export const MAX = 100;
export const MAX_1000 = 1000;
export const MINUS = '−'; // dấu trừ chuẩn (U+2212) cho dễ đọc

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function chance(p) {
  return Math.random() < p;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Lấy k phần tử khác nhau ngẫu nhiên. */
export function sample(arr, k) {
  return shuffle(arr).slice(0, k);
}

/**
 * Chọn ngẫu nhiên một hàm sinh theo trọng số.
 * forms: [[trọng số, hàm], ...] hoặc [hàm, ...]
 */
export function pickForm(forms) {
  const list = forms.map((f) => (Array.isArray(f) ? f : [1, f]));
  const total = list.reduce((s, [w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [w, fn] of list) {
    r -= w;
    if (r < 0) return fn;
  }
  return list[list.length - 1][1];
}

/**
 * Tạo các lựa chọn số cho câu trắc nghiệm.
 * - `traps`: các đáp án nhiễu "có chủ ý" (ví dụ quên nhớ) được ưu tiên.
 * - Sau đó dùng các lỗi hay gặp: lệch ±1, ±10 (±100 khi max > 100), ±2.
 * - Mọi lựa chọn nằm trong [min, max] (mặc định 0..100; chủ đề học kì 2 truyền max 1000).
 */
export function numberChoices(answer, traps = [], { count = 4, min = 0, max = MAX } = {}) {
  const set = new Set([answer]);
  const ok = (v) => Number.isInteger(v) && v >= min && v <= max;
  for (const t of traps) {
    if (set.size >= count) break;
    if (ok(t)) set.add(t);
  }
  const common = shuffle([answer + 1, answer - 1, answer + 10, answer - 10]);
  if (max > 100) common.push(...shuffle([answer + 100, answer - 100]));
  const more = shuffle([answer + 2, answer - 2, answer + 11, answer - 11, answer + 9, answer - 9]);
  for (const c of [...common, ...more]) {
    if (set.size >= count) break;
    if (ok(c)) set.add(c);
  }
  // Dự phòng khi phạm vi quá hẹp
  for (let tries = 0; set.size < count && tries < 200; tries++) {
    const c = randInt(Math.max(min, answer - 15), Math.min(max, answer + 15));
    set.add(c);
  }
  return shuffle([...set]).map(String);
}

/** Lựa chọn dạng chữ: đáp án đúng + các đáp án nhiễu (loại trùng). */
export function textChoices(answer, wrongs, count = 4) {
  const set = new Set([answer]);
  for (const w of wrongs) {
    if (set.size >= count) break;
    if (w && w !== answer) set.add(w);
  }
  return shuffle([...set]);
}

export const COMPARE_CHOICES = ['>', '<', '='];
export const TF_CHOICES = ['Đúng', 'Sai'];

export function compareSign(a, b) {
  return a > b ? '>' : a < b ? '<' : '=';
}

/* ---------------------------------------------------------------
 * Đọc số tiếng Việt (0..1000) theo cách viết trong sách giáo khoa.
 * 21 → "hai mươi mốt", 15 → "mười lăm", 25 → "hai mươi lăm",
 * 10 → "mười", 70 → "bảy mươi", 100 → "một trăm",
 * 105 → "một trăm linh năm", 115 → "một trăm mười lăm", 1000 → "một nghìn".
 * ------------------------------------------------------------- */
const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

/** Đọc số 0..99. */
function twoDigitWords(n) {
  if (n < 10) return DIGITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  const tens = t === 1 ? 'mười' : `${DIGITS[t]} mươi`;
  if (u === 0) return tens;
  if (u === 1) return `${tens} ${t === 1 ? 'một' : 'mốt'}`;
  if (u === 5) return `${tens} lăm`;
  return `${tens} ${DIGITS[u]}`;
}

export function numberToWords(n) {
  if (n === 1000) return 'một nghìn';
  if (n < 100) return twoDigitWords(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  const head = `${DIGITS[h]} trăm`;
  if (r === 0) return head;
  if (r < 10) return `${head} linh ${DIGITS[r]}`;
  return `${head} ${twoDigitWords(r)}`;
}

/** Các cách đọc SAI hay gặp của số 0..99 (phần đuôi, chưa loại trùng). */
function wrongTwoDigit(n) {
  const t = Math.floor(n / 10);
  const u = n % 10;
  const out = [];
  if (t === 0) return out;
  if (u !== 0 && u !== t) out.push(twoDigitWords(u * 10 + t)); // đảo chữ số
  if (t >= 2 && u === 1) out.push(`${DIGITS[t]} mươi một`); // "mốt" → "một"
  if (u === 5) out.push(`${t === 1 ? 'mười' : DIGITS[t] + ' mươi'} năm`); // "lăm" → "năm"
  if (t >= 2) out.push(`${DIGITS[t]} mười${u ? ' ' + (u === 5 ? 'lăm' : u === 1 ? 'một' : DIGITS[u]) : ''}`); // "mươi" → "mười"
  if (t >= 2 && u !== 0) out.push(`${DIGITS[t]} ${DIGITS[u]}`); // thiếu "mươi"
  return out;
}

/** Các cách đọc SAI hay gặp (0..1000), dùng làm đáp án nhiễu. */
export function wrongReadings(n) {
  const right = numberToWords(n);
  const out = [];
  if (n === 1000) {
    out.push('mười trăm', 'một trăm', 'chín trăm chín mươi chín', 'mười nghìn');
  } else if (n < 100) {
    out.push(...wrongTwoDigit(n));
    out.push(numberToWords(Math.min(100, n + 1)), numberToWords(Math.max(0, n - 1)));
    if (n + 10 <= 99) out.push(numberToWords(n + 10));
  } else {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const t = Math.floor(r / 10);
    const u = r % 10;
    const head = `${DIGITS[h]} trăm`;
    if (r > 0 && r < 10) {
      out.push(`${head} ${DIGITS[u]}`); // thiếu "linh"
      out.push(numberToWords(h * 100 + u * 10)); // 105 → "một trăm năm mươi"
    }
    if (r >= 10) out.push(...wrongTwoDigit(r).map((w) => `${head} ${w}`));
    if (r === 0) out.push(numberToWords(h * 10)); // 300 → "ba mươi"
    if (u !== h && u !== 0) out.push(numberToWords(u * 100 + t * 10 + h)); // đảo chữ số
    if (t !== h && t !== 0) out.push(numberToWords(t * 100 + h * 10 + u));
    for (const d of [1, -1, 10, -10, 100, -100]) {
      if (n + d >= 0 && n + d <= 1000) out.push(numberToWords(n + d));
    }
  }
  return shuffle([...new Set(out)].filter((s) => s && s !== right));
}

/* --------------------- Ngữ liệu quen thuộc với trẻ --------------------- */

export const NAMES = ['Lan', 'Mai', 'Nam', 'An', 'Bình', 'Hoa', 'Minh', 'Hà', 'Tú', 'Linh', 'Khôi', 'Ngọc', 'Việt', 'Thư'];

export function twoNames() {
  const [a, b] = sample(NAMES, 2);
  return [a, b];
}

/** Đồ vật để đếm (emoji hiển thị rất đẹp trên iPad). */
export const OBJECTS = [
  { noun: 'quả táo', emoji: '🍎' },
  { noun: 'quả cam', emoji: '🍊' },
  { noun: 'bông hoa', emoji: '🌸' },
  { noun: 'ngôi sao', emoji: '⭐' },
  { noun: 'con cá', emoji: '🐟' },
  { noun: 'quả bóng', emoji: '⚽' },
  { noun: 'cái kẹo', emoji: '🍬' },
  { noun: 'quả bóng bay', emoji: '🎈' },
  { noun: 'con gà con', emoji: '🐥' },
  { noun: 'chiếc lá', emoji: '🍀' },
  { noun: 'quả dâu tây', emoji: '🍓' },
  { noun: 'chiếc ô tô', emoji: '🚗' },
];

/** Tạo câu hỏi, loại bỏ trường hợp quên khai báo. */
export function q(obj) {
  if (!obj.type || obj.answer === undefined) throw new Error('Câu hỏi thiếu type/answer');
  return { ...obj, answer: String(obj.answer) };
}
