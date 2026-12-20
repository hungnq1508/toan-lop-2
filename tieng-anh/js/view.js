/**
 * Trang "Ôn Tiếng Anh lớp 2" – nội dung chữ của màn hình Làm bài và Kết quả (hàm thuần).
 * ⚠️ itemView() KHÔNG được trả về tiếng Anh, id hay tên unit: bé đang làm bài.
 */
import { BANK } from './content.js';

const find = (type, id) => BANK[type].find((x) => x.id === id);

/** Các dòng tiếng Việt của một mục: "mì ống (mì Ý)" hoặc hai dòng hỏi – đáp có gạch đầu dòng. */
function viLines(type, x) {
  if (type === 'word') return [x.note ? `${x.vi} (${x.note})` : x.vi];
  return x.vi.length > 1 ? x.vi.map((l) => `– ${l}`) : x.vi;
}

/** Màn hình Làm bài: số thứ tự, tiếng Việt để hiện và để đọc. */
export function itemView(session) {
  const { type, ids, view } = session;
  const lines = viLines(type, find(type, ids[view]));
  return { no: view + 1, total: ids.length, lines, speech: toSpeech(lines) };
}

/** Bỏ gạch đầu dòng, đổi ngoặc thành chỗ ngắt để giọng đọc tự nhiên. */
export function toSpeech(lines) {
  return lines
    .map((l) => l.replace(/^– /, '').replace(/ \((.+)\)/, ', $1'))
    .join(' ');
}

/** Màn hình Kết quả: đúng thứ tự trong bài, đủ Việt – Anh. */
export function resultRows({ type, ids, reached }) {
  return ids.map((id, i) => {
    const x = find(type, id);
    const en = [].concat(x.en);
    return {
      id, no: i + 1, unit: x.unit, vi: viLines(type, x),
      en: en.length > 1 ? en.map((l) => `– ${l}`) : en,
      speech: en.join(' '),
      opened: i < reached,
    };
  });
}

/** Đã chấm hết thì trả về số mục đúng, chưa hết thì null. */
export function score({ ids, marks }) {
  return ids.every((id) => id in marks) ? ids.filter((id) => marks[id]).length : null;
}
