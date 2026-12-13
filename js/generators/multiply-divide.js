/**
 * Chủ đề học kì 2 – Phép nhân, phép chia (KNTT Bài 37–45)
 * Quy ước như sách: 2 × 3 là "2 được lấy 3 lần" (2 + 2 + 2); phép chia viết dấu ":".
 * Dễ: tổng các số hạng bằng nhau → phép nhân; các nhóm bằng nhau; bảng nhân 2, 5
 * Vừa: bảng chia 2, 5; thừa số – tích, số bị chia – số chia – thương; chia đều
 * Khó: toán có lời văn; so sánh (2 × 5 … 9); tìm số còn thiếu; đúng/sai
 */
import { randInt, pick, chance, pickForm, q, shuffle, numberChoices, textChoices, compareSign, COMPARE_CHOICES, TF_CHOICES } from './utils.js';

const MUL = '×';
const DIV = ':';
const TABLES = [2, 5];
const MAX = 1000;

/** Câu tính dạng nhập số hoặc trắc nghiệm. */
function calc(big, ans, traps, explain) {
  const asChoice = chance(0.35);
  return q({
    type: asChoice ? 'choice' : 'input',
    text: 'Tính:',
    big: `${big} = ?`,
    ...(asChoice ? { choices: numberChoices(ans, traps, { max: MAX }) } : {}),
    answer: ans,
    explain,
  });
}

/* ---------- Dễ ---------- */

function sumToProduct() {
  const a = randInt(2, 5);
  const k = randInt(2, 5);
  const sum = Array(k).fill(a).join(' + ');
  const right = `${a} ${MUL} ${k}`;
  const wrongs = [`${a} + ${k}`, `${a} ${MUL} ${k + 1}`];
  if (a !== k) wrongs.push(`${a} ${MUL} ${a}`, `${k} ${MUL} ${k}`);
  wrongs.push(`${a} ${MUL} ${k - 1}`);
  return q({
    type: 'choice',
    text: 'Viết tổng sau thành phép nhân:',
    big: sum,
    speak: `Viết tổng ${sum.replace(/\+/g, 'cộng')} thành phép nhân.`,
    choices: textChoices(right, wrongs),
    answer: right,
    explain: `${a} được lấy ${k} lần: ${sum} = ${right} = ${a * k}.`,
  });
}

/** Đồ vật và vật đựng hợp với nhau (đĩa táo, lọ hoa, hộp kẹo…). */
const GROUP_THINGS = [
  { noun: 'quả táo', emoji: '🍎', in: ['đĩa', 'rổ', 'túi'] },
  { noun: 'quả cam', emoji: '🍊', in: ['đĩa', 'rổ', 'túi'] },
  { noun: 'quả dâu tây', emoji: '🍓', in: ['đĩa', 'hộp'] },
  { noun: 'cái kẹo', emoji: '🍬', in: ['đĩa', 'hộp', 'túi'] },
  { noun: 'quả bóng', emoji: '⚽', in: ['hộp', 'rổ', 'túi'] },
  { noun: 'bông hoa', emoji: '🌸', in: ['lọ', 'bó'] },
  { noun: 'con cá', emoji: '🐟', in: ['bể', 'chậu'] },
];
const pickThing = () => {
  const obj = pick(GROUP_THINGS);
  return [obj, pick(obj.in)];
};

function equalGroups() {
  const each = pick([2, 5, randInt(2, 5)]);
  const g = randInt(2, 5);
  const [obj, c] = pickThing();
  return q({
    type: 'input',
    text: `Mỗi ${c} có ${each} ${obj.noun}. Hỏi ${g} ${c} có tất cả bao nhiêu ${obj.noun}?`,
    visual: { kind: 'groups', emoji: obj.emoji, groups: g, each },
    answer: each * g,
    explain: `${each} được lấy ${g} lần: ${each} ${MUL} ${g} = ${each * g}.`,
  });
}

function tableMul() {
  const a = pick(TABLES);
  const b = randInt(1, 10);
  const p = a * b;
  return calc(`${a} ${MUL} ${b}`, p, [p + a, p - a, a + b], `${a} ${MUL} ${b} = ${p} (bảng nhân ${a}).`);
}

/* ---------- Vừa ---------- */

function tableDiv() {
  const a = pick(TABLES);
  const b = randInt(1, 10);
  const p = a * b;
  return calc(`${p} ${DIV} ${a}`, b, [b + 1, b - 1, p - a], `${p} ${DIV} ${a} = ${b}, vì ${a} ${MUL} ${b} = ${p}.`);
}

function termNames() {
  if (chance(0.5)) {
    let a, b;
    do {
      a = pick(TABLES);
      b = randInt(2, 10);
    } while (a === b || a * b === a || a * b === b);
    const [x, y] = chance(0.5) ? [a, b] : [b, a];
    const p = x * y;
    const role = pick([0, 1, 2]);
    const value = [x, y, p][role];
    return q({
      type: 'choice',
      text: `Trong phép nhân ${x} ${MUL} ${y} = ${p}, số ${value} gọi là gì?`,
      choices: shuffle(['Thừa số', 'Tích', 'Thương', 'Số bị chia']),
      answer: role === 2 ? 'Tích' : 'Thừa số',
      explain: `${x} ${MUL} ${y} = ${p}: ${x} và ${y} là thừa số, ${p} là tích.`,
    });
  }
  let a, b;
  do {
    a = pick(TABLES);
    b = randInt(2, 10);
  } while (a === b);
  const p = a * b;
  const role = pick([0, 1, 2]);
  const value = [p, a, b][role];
  const names = ['Số bị chia', 'Số chia', 'Thương'];
  return q({
    type: 'choice',
    text: `Trong phép chia ${p} ${DIV} ${a} = ${b}, số ${value} gọi là gì?`,
    choices: shuffle([...names, 'Tích']),
    answer: names[role],
    explain: `${p} ${DIV} ${a} = ${b}: ${p} là số bị chia, ${a} là số chia, ${b} là thương.`,
  });
}

function shareEqually() {
  const [obj, c] = pickThing();
  const divisor = pick(TABLES);
  const quotient = randInt(2, divisor === 2 ? 9 : 6);
  const total = divisor * quotient;
  if (chance(0.5)) {
    return q({
      type: 'input',
      text: `Có ${total} ${obj.noun} chia đều vào ${divisor} ${c}. Hỏi mỗi ${c} có mấy ${obj.noun}?`,
      visual: { kind: 'objects', emoji: obj.emoji, count: total },
      answer: quotient,
      explain: `${total} ${DIV} ${divisor} = ${quotient}.`,
    });
  }
  return q({
    type: 'input',
    text: `Có ${total} ${obj.noun}, xếp vào các ${c}, mỗi ${c} ${divisor} ${obj.noun}. Hỏi xếp được mấy ${c}?`,
    visual: { kind: 'objects', emoji: obj.emoji, count: total },
    answer: quotient,
    explain: `${total} ${DIV} ${divisor} = ${quotient}.`,
  });
}

function mulToDiv() {
  const a = pick(TABLES);
  const b = randInt(2, 10);
  const p = a * b;
  const [x, y] = chance(0.5) ? [a, b] : [b, a];
  return q({
    type: 'input',
    text: `Biết ${x} ${MUL} ${y} = ${p}. Tính:`,
    big: `${p} ${DIV} ${x} = ?`,
    answer: y,
    explain: `Từ ${x} ${MUL} ${y} = ${p} ta có ${p} ${DIV} ${x} = ${y}.`,
  });
}

/* ---------- Khó ---------- */

const MUL_WORDS = [
  (a, k) => a === 2 && [`Mỗi con gà có 2 chân. Hỏi ${k} con gà có bao nhiêu chân?`, 'chân'],
  (a, k) => a === 5 && [`Mỗi bàn tay có 5 ngón tay. Hỏi ${k} bàn tay có bao nhiêu ngón tay?`, 'ngón tay'],
  (a, k) => a === 2 && [`Mỗi đôi đũa có 2 chiếc đũa. Hỏi ${k} đôi đũa có bao nhiêu chiếc đũa?`, 'chiếc đũa'],
  (a, k) => a === 5 && [`Mỗi bông hoa có 5 cánh hoa. Hỏi ${k} bông hoa có bao nhiêu cánh hoa?`, 'cánh hoa'],
  (a, k) => [`Mỗi hộp có ${a} cái bánh. Hỏi ${k} hộp như thế có bao nhiêu cái bánh?`, 'cái bánh'],
  (a, k) => [`Mỗi bạn được chia ${a} quyển vở. Hỏi ${k} bạn được chia bao nhiêu quyển vở?`, 'quyển vở'],
  (a, k) => [`Mỗi chiếc thuyền chở ${a} người. Hỏi ${k} chiếc thuyền như thế chở được bao nhiêu người?`, 'người'],
];

const DIV_WORDS = [
  (t, d) => [`Có ${t} học sinh chia đều thành ${d} nhóm. Hỏi mỗi nhóm có mấy học sinh?`, 'học sinh'],
  (t, d) => [`Có ${t} quả cam xếp đều vào ${d} đĩa. Hỏi mỗi đĩa có mấy quả cam?`, 'quả cam'],
  (t, d) => [`Có ${t} bông hoa cắm vào các lọ, mỗi lọ ${d} bông. Hỏi cắm được mấy lọ hoa?`, 'lọ'],
  (t, d) => [`Có ${t} cái kẹo chia đều cho ${d} bạn. Hỏi mỗi bạn được mấy cái kẹo?`, 'cái kẹo'],
  (t, d) => [`Có ${t} chiếc bánh xếp vào các hộp, mỗi hộp ${d} chiếc. Hỏi xếp được mấy hộp?`, 'hộp'],
];

function wordProblem() {
  if (chance(0.55)) {
    const a = pick(TABLES);
    const k = randInt(2, 10);
    let made;
    do made = pick(MUL_WORDS)(a, k);
    while (!made);
    const [text, unit] = made;
    return q({ type: 'input', text, answer: a * k, explain: `Bài giải: ${a} ${MUL} ${k} = ${a * k} (${unit}). Đáp số: ${a * k} ${unit}.` });
  }
  const d = pick(TABLES);
  const ans = randInt(2, 10);
  const t = d * ans;
  const [text, unit] = pick(DIV_WORDS)(t, d);
  return q({ type: 'input', text, answer: ans, explain: `Bài giải: ${t} ${DIV} ${d} = ${ans} (${unit}). Đáp số: ${ans} ${unit}.` });
}

function randomTerm() {
  const a = pick(TABLES);
  const b = randInt(1, 10);
  if (chance(0.6)) return chance(0.5) ? [`${a} ${MUL} ${b}`, a * b] : [`${b} ${MUL} ${a}`, a * b];
  return [`${a * b} ${DIV} ${a}`, b];
}

function compareExpr() {
  const [left, lv] = randomTerm();
  let right, rv;
  if (chance(0.4)) [right, rv] = randomTerm();
  else {
    rv = Math.max(0, lv + pick([-1, 0, 0, 1, 2, -2, 5, -5]));
    right = String(rv);
  }
  const s = compareSign(lv, rv);
  return q({
    type: 'compare',
    text: 'Chọn dấu >, <, = thích hợp:',
    big: `${left} □ ${right}`,
    choices: COMPARE_CHOICES,
    answer: s,
    explain: `${left} = ${lv}; ${right.includes(' ') ? `${right} = ${rv}; ` : ''}${lv} ${s} ${rv}`,
  });
}

function missingFactor() {
  const a = pick(TABLES);
  const b = randInt(1, 10);
  const p = a * b;
  const big = chance(0.5) ? `${a} ${MUL} ? = ${p}` : `? ${MUL} ${a} = ${p}`;
  return q({ type: 'input', text: 'Tìm số thích hợp:', big, answer: b, explain: `${big.replace('?', b)}. Nhẩm bảng nhân ${a}: ${p} ${DIV} ${a} = ${b}.` });
}

function trueFalseFact() {
  const [expr, v] = randomTerm();
  const shown = chance(0.5) ? v : Math.max(0, v + pick([1, -1, 2, -2, 5, -5].filter((d) => v + d >= 0 && d !== 0)));
  return q({
    type: 'truefalse',
    text: 'Phép tính sau đúng hay sai?',
    big: `${expr} = ${shown}`,
    choices: TF_CHOICES,
    answer: shown === v ? 'Đúng' : 'Sai',
    explain: `${expr} = ${v}`,
  });
}

const LEVELS = {
  1: [sumToProduct, [1.5, equalGroups], [2, tableMul]],
  2: [[2, tableDiv], termNames, shareEqually, mulToDiv, tableMul],
  3: [[2, wordProblem], compareExpr, missingFactor, trueFalseFact],
};

export default {
  id: 'nhan-chia',
  order: 9,
  semester: 2,
  max: MAX,
  name: 'Phép nhân, phép chia',
  icon: '✖️',
  color: '#c026d3',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
