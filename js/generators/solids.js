/**
 * Chủ đề học kì 2 – Khối trụ, khối cầu (KNTT Bài 46–47)
 * Dễ: nhận dạng khối · Vừa: nhận dạng qua đồ vật quen thuộc · Khó: đếm khối trong hình
 * (Khối lập phương, khối hộp chữ nhật đã học ở lớp 1, chỉ dùng làm lựa chọn nhiễu.)
 */
import { randInt, pick, chance, pickForm, q, shuffle, sample, textChoices, TF_CHOICES } from './utils.js';

export const SOLID_NAMES = { tru: 'Khối trụ', cau: 'Khối cầu', 'lap-phuong': 'Khối lập phương', hop: 'Khối hộp chữ nhật' };
const KINDS = Object.keys(SOLID_NAMES);
const ALL_NAMES = Object.values(SOLID_NAMES);
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

const THINGS = [
  { k: 'tru', name: 'Lon sữa', emoji: '🥫' },
  { k: 'tru', name: 'Cây nến', emoji: '🕯️' },
  { k: 'tru', name: 'Cái trống', emoji: '🥁' },
  { k: 'tru', name: 'Cục pin', emoji: '🔋' },
  { k: 'tru', name: 'Cuộn giấy', emoji: '🧻' },
  { k: 'tru', name: 'Khúc gỗ', emoji: '🪵' },
  { k: 'cau', name: 'Quả bóng đá', emoji: '⚽' },
  { k: 'cau', name: 'Quả bóng rổ', emoji: '🏀' },
  { k: 'cau', name: 'Quả địa cầu', emoji: '🌍' },
  { k: 'cau', name: 'Quả cam', emoji: '🍊' },
  { k: 'cau', name: 'Cuộn len', emoji: '🧶' },
  { k: 'lap-phuong', name: 'Con xúc xắc', emoji: '🎲' },
  { k: 'hop', name: 'Thùng các-tông', emoji: '📦' },
  { k: 'hop', name: 'Viên gạch', emoji: '🧱' },
];

/* ---------- Dễ ---------- */

function identifySolid() {
  const k = chance(0.8) ? pick(['tru', 'cau']) : pick(['lap-phuong', 'hop']);
  return q({
    type: 'choice',
    text: 'Hình dưới đây là khối gì?',
    visual: { kind: 'solids', items: [{ k, c: randInt(0, 5) }] },
    choices: ALL_NAMES,
    answer: SOLID_NAMES[k],
    explain: k === 'tru'
      ? 'Khối trụ có hai mặt đáy là hình tròn, lăn được khi đặt nằm.'
      : k === 'cau'
        ? 'Khối cầu tròn đều mọi phía, lăn được về mọi hướng.'
        : `Đây là ${low(SOLID_NAMES[k])}.`,
  });
}

function whichIs() {
  const target = pick(['tru', 'cau']);
  const others = sample(KINDS.filter((k) => k !== target), randInt(2, 3));
  const items = shuffle([target, ...others]).map((k) => ({ k, c: randInt(0, 5) }));
  const idx = items.findIndex((it) => it.k === target);
  return q({
    type: 'choice',
    text: `Hình nào là ${low(SOLID_NAMES[target])}?`,
    visual: { kind: 'solids', items, labels: true },
    choices: items.map((_, i) => `Hình ${i + 1}`),
    answer: `Hình ${idx + 1}`,
    explain: `Hình ${idx + 1} là ${low(SOLID_NAMES[target])}.`,
  });
}

/* ---------- Vừa ---------- */

function thingShape() {
  const t = pick(THINGS.filter((x) => x.k === 'tru' || x.k === 'cau'));
  return q({
    type: 'choice',
    text: `${t.name} có dạng khối gì?`,
    big: t.emoji,
    speak: `${t.name} có dạng khối gì?`,
    choices: ALL_NAMES,
    answer: SOLID_NAMES[t.k],
    explain: `${t.name} có dạng ${low(SOLID_NAMES[t.k])}.`,
  });
}

function whichThing() {
  const target = pick(['tru', 'cau']);
  const right = pick(THINGS.filter((x) => x.k === target));
  const wrongs = sample(THINGS.filter((x) => x.k !== target), 3);
  const fmt = (t) => `${t.emoji} ${t.name}`;
  return q({
    type: 'choice',
    text: `Đồ vật nào có dạng ${low(SOLID_NAMES[target])}?`,
    choices: textChoices(fmt(right), wrongs.map(fmt)),
    answer: fmt(right),
    explain: `${right.name} có dạng ${low(SOLID_NAMES[target])}.`,
  });
}

/* ---------- Khó: đếm khối ---------- */

function mixItems() {
  const n = randInt(5, 9);
  const items = Array.from({ length: n }, () => ({ k: pick(['tru', 'tru', 'cau', 'cau', 'lap-phuong', 'hop']), c: randInt(0, 5) }));
  if (!items.some((it) => it.k === 'tru') || !items.some((it) => it.k === 'cau')) return mixItems();
  return items;
}

const countOf = (items, k) => items.filter((it) => it.k === k).length;

function countSolids() {
  const items = mixItems();
  const target = pick(['tru', 'cau']);
  const n = countOf(items, target);
  return q({
    type: 'input',
    text: `Trong hình có bao nhiêu ${low(SOLID_NAMES[target])}?`,
    visual: { kind: 'solids', items },
    answer: n,
    explain: `Đếm được ${n} ${low(SOLID_NAMES[target])}.`,
  });
}

function countTotal() {
  const items = mixItems();
  const a = countOf(items, 'tru');
  const b = countOf(items, 'cau');
  return q({
    type: 'input',
    text: 'Trong hình có tất cả bao nhiêu khối trụ và khối cầu?',
    visual: { kind: 'solids', items },
    answer: a + b,
    explain: `Có ${a} khối trụ và ${b} khối cầu: ${a} + ${b} = ${a + b}.`,
  });
}

function compareCount() {
  const items = mixItems();
  const a = countOf(items, 'tru');
  const b = countOf(items, 'cau');
  const sayMore = chance(0.5);
  const truth = sayMore ? a > b : a < b;
  return q({
    type: 'truefalse',
    text: `Trong hình, số khối trụ ${sayMore ? 'nhiều' : 'ít'} hơn số khối cầu.`,
    visual: { kind: 'solids', items },
    choices: TF_CHOICES,
    answer: truth ? 'Đúng' : 'Sai',
    explain: `Có ${a} khối trụ và ${b} khối cầu.`,
  });
}

const LEVELS = {
  1: [[2, identifySolid], whichIs],
  2: [[1.5, thingShape], [1.5, whichThing], whichIs],
  3: [[2, countSolids], countTotal, compareCount],
};

export default {
  id: 'hinh-khoi',
  order: 10,
  semester: 2,
  max: 1000,
  name: 'Khối trụ, khối cầu',
  icon: '🥫',
  color: '#0369a1',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
