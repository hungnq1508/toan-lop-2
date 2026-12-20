/**
 * Trang "Ôn Tiếng Anh lớp 2" – chọn đề (hàm thuần, nhận lịch sử và hàm ngẫu nhiên làm tham số).
 * `history` xếp từ cũ đến mới, chỉ gồm bài đã tới màn hình kết quả.
 */
import { RULES } from './timer.js';

const MIN_WORDS_PER_UNIT = 2;

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ofType = (history, type) => history.filter((h) => h.type === type);
const units = (bank) => [...new Set(bank.map((x) => x.unit))];

/** Xáo trộn rồi xếp theo mức ưu tiên (sort của JS giữ thứ tự khi bằng nhau). */
const ranked = (list, rank, rnd) => shuffle(list, rnd).sort((a, b) => rank(a) - rank(b));

/**
 * 20 từ: từ vắng mặt ở bài gần nhất → từ tự chấm ✗ ở lần gần nhất có từ đó → còn lại.
 * Bỏ bớt từ cuối danh sách ưu tiên, nhưng mỗi unit luôn còn ít nhất 2 từ.
 */
export function pickWords(bank, history = [], rnd = Math.random) {
  const past = ofType(history, 'word');
  const last = past.at(-1);
  const rank = (w) => {
    if (!last) return 0;
    if (!last.ids.includes(w.id)) return 0;
    return last.marks[w.id] === false ? 1 : 2;
  };
  const left = Object.fromEntries(units(bank).map((u) => [u, bank.filter((w) => w.unit === u).length]));
  let drop = bank.length - RULES.word.count;
  const kept = [];
  for (const w of ranked(bank, rank, rnd).reverse()) {
    if (drop > 0 && left[w.unit] > MIN_WORDS_PER_UNIT) {
      drop--;
      left[w.unit]--;
    } else kept.push(w);
  }
  return shuffle(kept, rnd).map((w) => w.id);
}

/**
 * 5 câu thuộc 5 unit khác nhau: ưu tiên unit vắng mặt ở bài câu gần nhất,
 * trong mỗi unit ưu tiên câu lâu chưa ra nhất.
 */
export function pickSentences(bank, history = [], rnd = Math.random) {
  const past = ofType(history, 'sentence');
  const unitOf = Object.fromEntries(bank.map((x) => [x.id, x.unit]));
  const lastUnits = new Set((past.at(-1)?.ids ?? []).map((id) => unitOf[id]));
  const lastSeen = (x) => past.findLastIndex((h) => h.ids.includes(x.id)); // -1 = chưa ra lần nào
  const chosen = ranked(units(bank), (u) => (lastUnits.has(u) ? 1 : 0), rnd).slice(0, RULES.sentence.count);
  const picked = chosen.map((u) => ranked(bank.filter((x) => x.unit === u), lastSeen, rnd)[0].id);
  return shuffle(picked, rnd);
}

export const pick = (type, bank, history, rnd) =>
  type === 'word' ? pickWords(bank, history, rnd) : pickSentences(bank, history, rnd);
