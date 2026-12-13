/**
 * Chủ đề học kì 2 – Phép cộng, phép trừ trong phạm vi 1000 (KNTT Bài 59–63)
 * Dễ: nhẩm số tròn trăm, tròn chục; cộng, trừ không nhớ
 * Vừa: cộng, trừ có nhớ (một lần), đặt tính
 * Khó: tìm số còn thiếu; toán có lời văn; so sánh
 */
import { randInt, pick, chance, pickForm, q, numberChoices, compareSign, COMPARE_CHOICES, TF_CHOICES, MINUS } from './utils.js';

const MAX = 1000;
const d = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];

function calc(a, op, b, ans, traps = [], text = 'Tính:') {
  const asChoice = chance(0.4);
  return q({
    type: asChoice ? 'choice' : 'input',
    text,
    big: `${a} ${op} ${b} = ?`,
    ...(asChoice ? { choices: numberChoices(ans, traps, { max: MAX }) } : {}),
    answer: ans,
    explain: `${a} ${op} ${b} = ${ans}`,
  });
}

function column(a, op, b, ans, carry) {
  const opWord = op === '+' ? 'cộng' : 'trừ';
  return q({
    type: 'input',
    text: 'Đặt tính rồi tính:',
    speak: `Đặt tính rồi tính: ${a} ${opWord} ${b}.`,
    visual: { kind: 'column', a, b, op },
    answer: ans,
    explain: `${a} ${op} ${b} = ${ans}. Viết các chữ số cùng hàng thẳng cột, tính từ phải sang trái: đơn vị, chục, trăm${carry ? ' (nhớ 1 sang hàng bên trái)' : ''}.`,
  });
}

/* --- Cặp số theo điều kiện (số có ba chữ số) --- */

/** Số lần nhớ khi cộng a + b. */
function carries(a, b) {
  const [ah, at, au] = d(a), [bh, bt, bu] = d(b);
  let c = 0, n = 0;
  for (const [x, y] of [[au, bu], [at, bt], [ah, bh]]) {
    const s = x + y + c;
    c = s >= 10 ? 1 : 0;
    n += c;
  }
  return n;
}

function addPair(nCarry) {
  for (;;) {
    const a = randInt(100, 899);
    const b = chance(0.25) ? randInt(10, 99) : randInt(100, 899);
    if (a + b < MAX && carries(a, b) === nCarry) return [a, b];
  }
}

function subPair(nBorrow) {
  // a − b = r  ⇔  r + b = a: số lần nhớ của phép trừ bằng số lần nhớ của phép cộng r + b
  for (;;) {
    const [r, b] = addPair(nBorrow);
    if (r > 0) return [r + b, b];
  }
}

/* ---------- Dễ ---------- */

function roundNumbers() {
  if (chance(0.5)) {
    if (chance(0.5)) {
      const a = randInt(1, 8) * 100;
      const b = randInt(1, (MAX - a) / 100) * 100;
      return calc(a, '+', b, a + b, [], 'Tính nhẩm:');
    }
    const a = randInt(2, 10) * 100;
    const b = randInt(1, a / 100 - 1) * 100;
    return calc(a, MINUS, b, a - b, [], 'Tính nhẩm:');
  }
  // tròn trăm với tròn chục / số có một chữ số: 300 + 50, 450 − 50
  const h = randInt(1, 9) * 100;
  const t = randInt(1, 9) * 10;
  if (chance(0.5)) return calc(h, '+', t, h + t, [], 'Tính nhẩm:');
  return calc(h + t, MINUS, t, h, [], 'Tính nhẩm:');
}

function addNoCarry() {
  const [a, b] = addPair(0);
  return calc(a, '+', b, a + b);
}

function subNoBorrow() {
  const [a, b] = subPair(0);
  return calc(a, MINUS, b, a - b);
}

function columnNoCarry() {
  if (chance(0.5)) {
    const [a, b] = addPair(0);
    return column(a, '+', b, a + b, false);
  }
  const [a, b] = subPair(0);
  return column(a, MINUS, b, a - b, false);
}

/* ---------- Vừa ---------- */

function addCarry() {
  const [a, b] = addPair(1);
  const s = a + b;
  return calc(a, '+', b, s, [s - 10, s - 100, s + 10]);
}

function subBorrow() {
  const [a, b] = subPair(1);
  const r = a - b;
  return calc(a, MINUS, b, r, [r + 10, r + 100, r - 10]);
}

function columnCarry() {
  if (chance(0.5)) {
    const [a, b] = addPair(1);
    return column(a, '+', b, a + b, true);
  }
  const [a, b] = subPair(1);
  return column(a, MINUS, b, a - b, true);
}

/* ---------- Khó ---------- */

function missingNumber() {
  const [a, b] = addPair(pick([0, 1]));
  const s = a + b;
  const form = pick(['a+?', '?+b', 's-?', '?-b']);
  const map = {
    'a+?': [`${a} + ? = ${s}`, b, `${s} ${MINUS} ${a} = ${b}`],
    '?+b': [`? + ${b} = ${s}`, a, `${s} ${MINUS} ${b} = ${a}`],
    's-?': [`${s} ${MINUS} ? = ${a}`, b, `${s} ${MINUS} ${a} = ${b}`],
    '?-b': [`? ${MINUS} ${b} = ${a}`, s, `${a} + ${b} = ${s}`],
  };
  const [big, ans, how] = map[form];
  return q({ type: 'input', text: 'Tìm số thích hợp:', big, answer: ans, explain: `${how}, nên ${big.replace('?', ans)}` });
}

const WORDS = [
  (a, b) => [`Trường Tiểu học có ${a} học sinh nam và ${b} học sinh nữ. Hỏi trường có tất cả bao nhiêu học sinh?`, '+', 'học sinh'],
  (a, b) => [`Một cửa hàng có ${a} kg gạo, đã bán ${b} kg gạo. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?`, MINUS, 'kg'],
  (a, b) => [`Thư viện có ${a} quyển truyện, mua thêm ${b} quyển truyện. Hỏi thư viện có tất cả bao nhiêu quyển truyện?`, '+', 'quyển truyện'],
  (a, b) => [`Đoàn tàu chở ${a} hành khách. Đến ga, ${b} hành khách xuống tàu. Hỏi trên tàu còn lại bao nhiêu hành khách?`, MINUS, 'hành khách'],
  (a, b) => [`Khối lớp Hai trồng được ${a} cây, khối lớp Ba trồng được nhiều hơn khối lớp Hai ${b} cây. Hỏi khối lớp Ba trồng được bao nhiêu cây?`, '+', 'cây'],
  (a, b) => [`Bác An nuôi ${a} con gà, bác Ba nuôi ít hơn bác An ${b} con gà. Hỏi bác Ba nuôi bao nhiêu con gà?`, MINUS, 'con gà'],
];

function wordProblem() {
  const make = pick(WORDS);
  const [, op] = make(0, 0);
  const [a, b] = op === '+' ? addPair(pick([0, 1])) : subPair(pick([0, 1]));
  const [text, , unit] = make(a, b);
  const ans = op === '+' ? a + b : a - b;
  return q({ type: 'input', text, answer: ans, explain: `Bài giải: ${a} ${op} ${b} = ${ans} (${unit}). Đáp số: ${ans} ${unit}.` });
}

function compareExpression() {
  let left, lv;
  if (chance(0.5)) {
    const [a, b] = addPair(pick([0, 1]));
    left = `${a} + ${b}`; lv = a + b;
  } else {
    const [a, b] = subPair(pick([0, 1]));
    left = `${a} ${MINUS} ${b}`; lv = a - b;
  }
  const rv = chance(0.3) ? lv : Math.max(0, Math.min(MAX, lv + pick([-100, -10, -1, 1, 10, 100])));
  const s = compareSign(lv, rv);
  return q({
    type: 'compare',
    text: 'Chọn dấu >, <, = thích hợp:',
    big: `${left} □ ${rv}`,
    choices: COMPARE_CHOICES,
    answer: s,
    explain: `${left} = ${lv}, mà ${lv} ${s} ${rv}`,
  });
}

function trueFalseCarry() {
  const isAdd = chance(0.5);
  const [a, b] = isAdd ? addPair(1) : subPair(1);
  const right = isAdd ? a + b : a - b;
  const wrong = isAdd ? right - 10 : right + 10;
  const shown = chance(0.5) || wrong < 0 || wrong > MAX ? right : wrong;
  const expr = `${a} ${isAdd ? '+' : MINUS} ${b}`;
  return q({
    type: 'truefalse',
    text: 'Bạn Nam tính như sau. Đúng hay sai?',
    big: `${expr} = ${shown}`,
    choices: TF_CHOICES,
    answer: shown === right ? 'Đúng' : 'Sai',
    explain: `${expr} = ${right}${shown !== right ? '. Bạn Nam quên nhớ 1 rồi.' : ''}`,
  });
}

const LEVELS = {
  1: [[1.5, roundNumbers], [1.5, addNoCarry], [1.5, subNoBorrow], columnNoCarry],
  2: [[1.5, addCarry], [1.5, subBorrow], [1.5, columnCarry]],
  3: [[1.5, missingNumber], [1.5, wordProblem], compareExpression, trueFalseCarry],
};

export default {
  id: 'cong-tru-1000',
  order: 13,
  semester: 2,
  max: MAX,
  name: 'Cộng, trừ trong phạm vi 1000',
  icon: '🚀',
  color: '#dc2626',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
