/**
 * Chủ đề học kì 1 – Ki-lô-gam, lít (KNTT Bài 15–18)
 * Dễ: nặng hơn – nhẹ hơn trên cân đĩa, đọc cân đồng hồ, đếm ca 1 lít, cân thăng bằng với quả cân
 * Vừa: cộng, trừ số đo kg, l; cân thăng bằng nhiều quả cân
 * Khó: toán có lời văn; so sánh biểu thức có đơn vị; cân thăng bằng có quả cân ở cả hai đĩa
 */
import { randInt, pick, chance, pickForm, q, sample, compareSign, COMPARE_CHOICES, TF_CHOICES, MINUS, twoNames } from './utils.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Đồ vật đặt lên cân: "hạng" nặng nhẹ ngoài đời (để cân đĩa nghiêng hợp lý)
// và khoảng cân nặng (kg) hợp lý để dùng với cân đồng hồ, quả cân.
const THINGS = [
  { name: 'quả táo', emoji: '🍎', rank: 1 },
  { name: 'quả lê', emoji: '🍐', rank: 1 },
  { name: 'củ cà rốt', emoji: '🥕', rank: 1 },
  { name: 'bắp ngô', emoji: '🌽', rank: 2 },
  { name: 'quả dứa', emoji: '🍍', rank: 3, kg: [1, 2] },
  { name: 'quả dừa', emoji: '🥥', rank: 3, kg: [1, 3] },
  { name: 'bắp cải', emoji: '🥬', rank: 3, kg: [1, 3] },
  { name: 'con gà', emoji: '🐔', rank: 4, kg: [1, 4] },
  { name: 'con mèo', emoji: '🐈', rank: 5, kg: [2, 6] },
  { name: 'quả dưa hấu', emoji: '🍉', rank: 5, kg: [2, 9] },
  { name: 'quả bí ngô', emoji: '🎃', rank: 5, kg: [2, 12] },
  { name: 'con chó', emoji: '🐕', rank: 6, kg: [5, 15] },
];
const item = (t) => ({ emoji: t.emoji, name: t.name });
/** Một đồ vật có thể nặng đúng `kg` ki-lô-gam. */
const thingWeighing = (kg) => pick(THINGS.filter((t) => t.kg && t.kg[0] <= kg && kg <= t.kg[1]));

/** Tách tổng kg thành các quả cân 1 kg, 2 kg, 5 kg (tối đa `maxCount` quả). */
function weightsFor(total, maxCount) {
  for (let tries = 0; tries < 50; tries++) {
    const out = [];
    let left = total;
    while (left > 0 && out.length < maxCount) {
      const opts = [5, 2, 1].filter((w) => w <= left);
      const w = out.length === maxCount - 1 ? left : pick(opts);
      if (![1, 2, 5].includes(w)) break;
      out.push(w);
      left -= w;
    }
    if (left === 0) return out.sort((a, b) => b - a);
  }
  return null;
}

/* ---------- Dễ ---------- */

function heavierLighter() {
  const [a, b] = sample(THINGS, 2);
  if (a.rank === b.rank) return heavierLighter();
  const leftHeavier = a.rank > b.rank;
  const visual = { kind: 'scale', left: [item(a)], right: [item(b)], tilt: leftHeavier ? -1 : 1 };
  const [heavy, light] = leftHeavier ? [a, b] : [b, a];
  const explain = `Đĩa cân bên nào thấp hơn thì vật bên đó nặng hơn: ${heavy.name} nặng hơn ${light.name}.`;
  if (chance(0.5)) {
    const askHeavy = chance(0.5);
    return q({
      type: 'choice',
      text: `Vật nào ${askHeavy ? 'nặng' : 'nhẹ'} hơn?`,
      visual,
      choices: [cap(a.name), cap(b.name), 'Hai vật nặng bằng nhau'],
      answer: cap(askHeavy ? heavy.name : light.name),
      explain,
    });
  }
  const sayHeavy = chance(0.5);
  const [x, y] = chance(0.5) ? [a, b] : [b, a];
  const truth = sayHeavy ? x === heavy : x === light;
  return q({
    type: 'truefalse',
    text: `${cap(x.name)} ${sayHeavy ? 'nặng' : 'nhẹ'} hơn ${y.name}.`,
    visual,
    choices: TF_CHOICES,
    answer: truth ? 'Đúng' : 'Sai',
    explain,
  });
}

function readDial() {
  const value = randInt(1, 9);
  const t = thingWeighing(value);
  return q({
    type: 'input',
    text: `${cap(t.name)} cân nặng mấy ki-lô-gam?`,
    visual: { kind: 'dial', value, max: 10, emoji: t.emoji },
    answer: value,
    unit: 'kg',
    explain: `Kim cân chỉ vào số ${value}, nên ${t.name} cân nặng ${value} kg.`,
  });
}

function countJugs() {
  const count = randInt(2, 10);
  const what = pick(['can', 'xô', 'thùng', 'bình']);
  return q({
    type: 'input',
    text: `Rót hết nước trong ${what} vào các ca 1 lít thì được như hình. ${cap(what)} chứa bao nhiêu lít nước?`,
    visual: { kind: 'jugs', count },
    answer: count,
    unit: 'l',
    explain: `Có ${count} ca 1 lít, nên ${what} chứa ${count} l nước.`,
  });
}

/** Cân thăng bằng: vật ở đĩa trái, các quả cân ở đĩa phải. */
function balanceWeights(level) {
  const total = level === 1 ? randInt(2, 8) : randInt(6, 15);
  const t = thingWeighing(total);
  const ws = weightsFor(total, level === 1 ? 2 : 3);
  if (!ws) return balanceWeights(level);
  return q({
    type: 'input',
    text: `Cân thăng bằng. ${cap(t.name)} cân nặng bao nhiêu ki-lô-gam?`,
    visual: { kind: 'scale', left: [item(t)], right: ws.map((kg) => ({ kg })), tilt: 0 },
    answer: total,
    unit: 'kg',
    explain: ws.length > 1 ? `${ws.join(' + ')} = ${total} (kg). Cân thăng bằng nên ${t.name} nặng ${total} kg.` : `Cân thăng bằng nên ${t.name} nặng ${total} kg.`,
  });
}

/* ---------- Vừa ---------- */

function calcUnits() {
  const unit = pick(['kg', 'l']);
  if (chance(0.5)) {
    const a = randInt(5, 70);
    const b = randInt(2, 100 - a);
    return q({ type: 'input', text: 'Tính:', big: `${a} ${unit} + ${b} ${unit} = ? ${unit}`, answer: a + b, unit, explain: `${a} + ${b} = ${a + b}, nên ${a} ${unit} + ${b} ${unit} = ${a + b} ${unit}.` });
  }
  const a = randInt(10, 100);
  const b = randInt(2, a - 1);
  return q({ type: 'input', text: 'Tính:', big: `${a} ${unit} ${MINUS} ${b} ${unit} = ? ${unit}`, answer: a - b, unit, explain: `${a} ${MINUS} ${b} = ${a - b}, nên ${a} ${unit} ${MINUS} ${b} ${unit} = ${a - b} ${unit}.` });
}

/* ---------- Khó ---------- */

const WORD = [
  // [mẫu, phép tính, đơn vị, tên đầy đủ của đơn vị]
  (a, b) => [`Bao gạo cân nặng ${a} kg, bao ngô nhẹ hơn bao gạo ${b} kg. Hỏi bao ngô cân nặng bao nhiêu ki-lô-gam?`, MINUS, 'kg'],
  (a, b) => [`Con ngỗng cân nặng ${a} kg, con chó nặng hơn con ngỗng ${b} kg. Hỏi con chó cân nặng bao nhiêu ki-lô-gam?`, '+', 'kg'],
  (a, b) => [`Mẹ mua ${a} kg gạo nếp và ${b} kg gạo tẻ. Hỏi mẹ mua tất cả bao nhiêu ki-lô-gam gạo?`, '+', 'kg'],
  (a, b) => [`Cửa hàng có ${a} kg đường, đã bán ${b} kg đường. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam đường?`, MINUS, 'kg'],
  (a, b) => [`Thùng thứ nhất có ${a} l nước mắm, thùng thứ hai có ${b} l nước mắm. Hỏi cả hai thùng có bao nhiêu lít nước mắm?`, '+', 'l'],
  (a, b) => [`Bể có ${a} l nước. Người ta lấy ra ${b} l nước để tưới cây. Hỏi bể còn lại bao nhiêu lít nước?`, MINUS, 'l'],
  (a, b) => [`Can to đựng ${a} l dầu, can bé đựng ít hơn can to ${b} l dầu. Hỏi can bé đựng bao nhiêu lít dầu?`, MINUS, 'l'],
  (a, b) => [`Buổi sáng cửa hàng bán được ${a} l sữa, buổi chiều bán được nhiều hơn buổi sáng ${b} l sữa. Hỏi buổi chiều bán được bao nhiêu lít sữa?`, '+', 'l'],
];

function wordProblem() {
  const make = pick(WORD);
  const [, op] = make(0, 0);
  let a, b;
  if (op === '+') {
    a = randInt(8, 60);
    b = randInt(3, 100 - a);
  } else {
    a = randInt(15, 100);
    b = randInt(3, a - 5);
  }
  const [text, , unit] = make(a, b);
  const ans = op === '+' ? a + b : a - b;
  return q({
    type: 'input',
    text,
    answer: ans,
    unit,
    explain: `Bài giải: ${a} ${op} ${b} = ${ans} (${unit}). Đáp số: ${ans} ${unit}.`,
  });
}

function compareUnits() {
  const unit = pick(['kg', 'l']);
  let left, lv;
  if (chance(0.5)) {
    const a = randInt(3, 50), b = randInt(2, 40);
    left = `${a} ${unit} + ${b} ${unit}`; lv = a + b;
  } else {
    const a = randInt(20, 99), b = randInt(2, a - 5);
    left = `${a} ${unit} ${MINUS} ${b} ${unit}`; lv = a - b;
  }
  const rv = chance(0.3) ? lv : Math.max(1, Math.min(100, lv + pick([-10, -2, -1, 1, 2, 10])));
  const s = compareSign(lv, rv);
  return q({
    type: 'compare',
    text: 'Chọn dấu >, <, = thích hợp:',
    big: `${left} □ ${rv} ${unit}`,
    choices: COMPARE_CHOICES,
    answer: s,
    explain: `${left} = ${lv} ${unit}, mà ${lv} ${unit} ${s} ${rv} ${unit}.`,
  });
}

/** Cân thăng bằng, đĩa trái có vật + quả cân, đĩa phải có quả cân. */
function balanceBothSides() {
  const x = randInt(2, 9);
  const t = thingWeighing(x);
  const k = pick([1, 2]);
  const right = weightsFor(x + k, 3);
  if (!right || right.includes(k)) return balanceBothSides();
  const total = x + k;
  return q({
    type: 'input',
    text: `Cân thăng bằng. ${cap(t.name)} cân nặng bao nhiêu ki-lô-gam?`,
    visual: { kind: 'scale', left: [item(t), { kg: k }], right: right.map((kg) => ({ kg })), tilt: 0 },
    answer: x,
    unit: 'kg',
    explain: `Đĩa phải nặng ${right.length > 1 ? `${right.join(' + ')} = ` : ''}${total} kg. ${cap(t.name)} nặng ${total} ${MINUS} ${k} = ${x} (kg).`,
  });
}

function whoHeavier() {
  const [A, B] = twoNames();
  const a = randInt(20, 35);
  let b = randInt(20, 35);
  if (a === b) b += 1;
  const heavy = a > b ? A : B;
  return q({
    type: 'choice',
    text: `${A} cân nặng ${a} kg, ${B} cân nặng ${b} kg. Bạn nào nặng hơn?`,
    choices: [A, B, 'Hai bạn nặng bằng nhau'],
    answer: heavy,
    explain: `${Math.max(a, b)} kg > ${Math.min(a, b)} kg, nên ${heavy} nặng hơn.`,
  });
}

const LEVELS = {
  1: [[2, heavierLighter], readDial, countJugs, () => balanceWeights(1)],
  2: [[2, calcUnits], () => balanceWeights(2), readDial, whoHeavier],
  3: [[2, wordProblem], compareUnits, [1.5, balanceBothSides]],
};

export default {
  id: 'do-luong',
  order: 5,
  semester: 1,
  max: 100,
  name: 'Ki-lô-gam, lít',
  icon: '⚖️',
  color: '#4d7c0f',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
