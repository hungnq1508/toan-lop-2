/**
 * Chủ đề học kì 2 – Đề-xi-mét, mét, ki-lô-mét; tiền Việt Nam (KNTT Bài 55–58)
 * Mệnh giá tiền trong đề: 100, 200, 500, 1000 đồng (Bài 56). Tờ tiền vẽ đơn giản hoá.
 * Dễ: 1 dm = 10 cm, 1 m = 10 dm = 100 cm, 1 km = 1000 m; chọn đơn vị; đo bằng thước; nhận biết tờ tiền
 * Vừa: đổi đơn vị; cộng, trừ số đo; đếm tiền
 * Khó: so sánh số đo khác đơn vị; toán có lời văn về độ dài, tiền; đổi tiền
 */
import { randInt, pick, chance, pickForm, q, compareSign, COMPARE_CHOICES, MINUS } from './utils.js';

const NOTES = [100, 200, 500, 1000];
const UNITS = ['cm', 'dm', 'm', 'km'];

/* ---------- Dễ ---------- */

const FACTS = [
  ['1 dm', 10, 'cm'],
  ['1 m', 10, 'dm'],
  ['1 m', 100, 'cm'],
  ['1 km', 1000, 'm'],
];

function unitFact() {
  const [left, ans, unit] = pick(FACTS);
  return q({ type: 'input', text: 'Điền số thích hợp:', big: `${left} = ? ${unit}`, answer: ans, unit, explain: `${left} = ${ans} ${unit}.` });
}

const ESTIMATES = [
  ['Cái bút chì dài khoảng 15 …', 'cm'],
  ['Quyển sách Toán dài khoảng 26 …', 'cm'],
  ['Con kiến dài khoảng 1 …', 'cm'],
  ['Gang tay của em dài khoảng 1 …', 'dm'],
  ['Cái thước kẻ dài 2 …', 'dm'],
  ['Em cao khoảng 12 …', 'dm'],
  ['Cái bảng lớp dài khoảng 3 …', 'm'],
  ['Cột cờ ở sân trường cao khoảng 10 …', 'm'],
  ['Chiếc ô tô con dài khoảng 4 …', 'm'],
  ['Chiếc giường dài khoảng 2 …', 'm'],
  ['Quãng đường từ Hà Nội đến Hải Phòng dài khoảng 100 …', 'km'],
  ['Quãng đường từ nhà bà nội đến thành phố dài khoảng 20 …', 'km'],
  ['Một bạn chạy bền được 1 …', 'km'],
];

function chooseUnit() {
  const [s, ans] = pick(ESTIMATES);
  return q({
    type: 'choice',
    text: `Chọn đơn vị thích hợp: ${s}`,
    speak: `Chọn đơn vị thích hợp: ${s.replace('…', 'mấy')}`,
    choices: UNITS,
    answer: ans,
    explain: `${s.replace('…', ans)}.`,
  });
}

function rulerCm() {
  const cm = chance(0.5) ? 20 : 15;
  const length = randInt(3, cm);
  const emoji = pick(['✏️', '🖍️', '📎', '🥢', '']);
  const what = emoji === '' ? 'Băng giấy' : { '✏️': 'Bút chì', '🖍️': 'Bút sáp', '📎': 'Chuỗi kẹp giấy', '🥢': 'Chiếc đũa' }[emoji];
  return q({
    type: 'input',
    text: `${what} dài bao nhiêu xăng-ti-mét?`,
    visual: { kind: 'ruler', cm, length, emoji },
    answer: length,
    unit: 'cm',
    explain: `Một đầu đặt ở vạch 0, đầu kia ở vạch ${length}: dài ${length} cm.`,
  });
}

function rulerDm() {
  const length = pick([10, 20, 30]);
  return q({
    type: 'input',
    text: 'Băng giấy dài mấy đề-xi-mét?',
    visual: { kind: 'ruler', cm: 30, length },
    answer: length / 10,
    unit: 'dm',
    explain: `Băng giấy dài ${length} cm. 10 cm = 1 dm, nên băng giấy dài ${length / 10} dm.`,
  });
}

function recognizeNote() {
  const v = pick(NOTES);
  return q({
    type: 'choice',
    text: 'Đây là tờ tiền mấy đồng?',
    visual: { kind: 'money', notes: [v] },
    choices: NOTES.map((n) => `${n} đồng`),
    answer: `${v} đồng`,
    explain: `Số in trên tờ tiền là ${v}: tờ ${v} đồng.`,
  });
}

/* ---------- Vừa ---------- */

function convert() {
  const forms = [
    () => { const a = randInt(2, 9); return [`${a} dm`, a * 10, 'cm']; },
    () => { const a = randInt(2, 9); return [`${a * 10} cm`, a, 'dm']; },
    () => { const a = randInt(2, 9); return [`${a} m`, a * 10, 'dm']; },
    () => { const a = randInt(2, 9); return [`${a} m`, a * 100, 'cm']; },
    () => { const a = randInt(2, 9); return [`${a * 10} dm`, a, 'm']; },
    () => { const a = randInt(2, 9); return [`${a * 100} cm`, a, 'm']; },
  ];
  const [left, ans, unit] = pick(forms)();
  return q({ type: 'input', text: 'Điền số thích hợp:', big: `${left} = ? ${unit}`, answer: ans, unit, explain: `${left} = ${ans} ${unit} (1 dm = 10 cm, 1 m = 10 dm = 100 cm).` });
}

function calcLength() {
  const unit = pick(['dm', 'm', 'km', 'cm']);
  const hi = unit === 'km' ? 900 : unit === 'm' ? 1000 : 100;
  if (chance(0.5)) {
    const a = randInt(10, Math.floor(hi * 0.7));
    const b = randInt(5, hi - a);
    return q({ type: 'input', text: 'Tính:', big: `${a} ${unit} + ${b} ${unit} = ? ${unit}`, answer: a + b, unit, explain: `${a} + ${b} = ${a + b}, nên ${a} ${unit} + ${b} ${unit} = ${a + b} ${unit}.` });
  }
  const a = randInt(20, hi);
  const b = randInt(5, a - 5);
  return q({ type: 'input', text: 'Tính:', big: `${a} ${unit} ${MINUS} ${b} ${unit} = ? ${unit}`, answer: a - b, unit, explain: `${a} ${MINUS} ${b} = ${a - b}, nên ${a} ${unit} ${MINUS} ${b} ${unit} = ${a - b} ${unit}.` });
}

function countMoney() {
  for (;;) {
    const notes = Array.from({ length: randInt(2, 4) }, () => pick([100, 200, 500, 100, 200]));
    if (chance(0.15)) notes[0] = 1000;
    const total = notes.reduce((s, v) => s + v, 0);
    if (total > 1000) continue;
    notes.sort((a, b) => b - a);
    return q({
      type: 'input',
      text: 'Có tất cả bao nhiêu tiền?',
      visual: { kind: 'money', notes },
      answer: total,
      unit: 'đồng',
      explain: `${notes.join(' + ')} = ${total} (đồng).`,
    });
  }
}

/* ---------- Khó ---------- */

const TO_CM = { cm: 1, dm: 10, m: 100, km: 100000 };

function compareMixed() {
  const forms = [
    () => [randInt(1, 9), 'dm', pick([-2, -1, 0, 0, 1, 2]), 'cm'],
    () => [randInt(1, 9), 'm', pick([-1, 0, 0, 1]), 'dm'],
    () => [randInt(1, 9), 'm', pick([-10, -1, 0, 0, 1, 10]), 'cm'],
    () => [1, 'km', pick([-100, -10, 0, 0]), 'm'], // không vượt 1000
  ];
  const [a, ua, delta, ub] = pick(forms)();
  const base = (a * TO_CM[ua]) / TO_CM[ub];
  const b = base + delta;
  const [l, r] = chance(0.5) ? [[a, ua], [b, ub]] : [[b, ub], [a, ua]];
  const lv = l[0] * TO_CM[l[1]], rv = r[0] * TO_CM[r[1]];
  const s = compareSign(lv, rv);
  return q({
    type: 'compare',
    text: 'Chọn dấu >, <, = thích hợp:',
    big: `${l[0]} ${l[1]} □ ${r[0]} ${r[1]}`,
    choices: COMPARE_CHOICES,
    answer: s,
    explain: `${a} ${ua} = ${base} ${ub}, nên ${l[0]} ${l[1]} ${s} ${r[0]} ${r[1]}.`,
  });
}

const LENGTH_WORDS = [
  (a, b) => [`Sợi dây dài ${a} dm. Mẹ cắt đi ${b} dm. Hỏi sợi dây còn lại dài bao nhiêu đề-xi-mét?`, MINUS, 'dm'],
  (a, b) => [`Cây cau cao ${a} dm, cây dừa cao hơn cây cau ${b} dm. Hỏi cây dừa cao bao nhiêu đề-xi-mét?`, '+', 'dm'],
  (a, b) => [`Tấm vải xanh dài ${a} m, tấm vải đỏ dài ${b} m. Hỏi cả hai tấm vải dài bao nhiêu mét?`, '+', 'm'],
  (a, b) => [`Con đường dài ${a} m, các bạn đã đi được ${b} m. Hỏi các bạn còn phải đi bao nhiêu mét nữa?`, MINUS, 'm'],
  (a, b) => [`Quãng đường từ nhà Nam đến bến xe dài ${a} km, từ bến xe về quê dài ${b} km. Hỏi quãng đường từ nhà Nam về quê dài bao nhiêu ki-lô-mét?`, '+', 'km'],
  (a, b) => [`Một xe ô tô phải đi ${a} km, xe đã đi được ${b} km. Hỏi xe còn phải đi bao nhiêu ki-lô-mét nữa?`, MINUS, 'km'],
];

const MONEY_WORDS = [
  (a, b) => [`Bút chì giá ${a} đồng, thước kẻ giá ${b} đồng. Hỏi mua cả hai thứ hết bao nhiêu tiền?`, '+'],
  (a, b) => [`Mai có ${a} đồng, Mai mua một quyển vở hết ${b} đồng. Hỏi Mai còn lại bao nhiêu tiền?`, MINUS],
  (a, b) => [`Mẹ cho An ${a} đồng, bà cho An ${b} đồng. Hỏi An có tất cả bao nhiêu tiền?`, '+'],
  (a, b) => [`Một gói bánh giá ${a} đồng, một gói kẹo rẻ hơn gói bánh ${b} đồng. Hỏi gói kẹo giá bao nhiêu tiền?`, MINUS],
];

function wordProblem() {
  if (chance(0.5)) {
    const make = pick(LENGTH_WORDS);
    const [, op, unit] = make(0, 0);
    const hi = unit === 'm' ? 900 : unit === 'km' ? 500 : 100;
    let a, b;
    if (op === '+') { a = randInt(10, Math.floor(hi * 0.6)); b = randInt(5, hi - a); }
    else { a = randInt(30, hi); b = randInt(5, a - 10); }
    const [text] = make(a, b);
    const ans = op === '+' ? a + b : a - b;
    return q({ type: 'input', text, answer: ans, unit, explain: `Bài giải: ${a} ${op} ${b} = ${ans} (${unit}). Đáp số: ${ans} ${unit}.` });
  }
  const make = pick(MONEY_WORDS);
  const [, op] = make(0, 0);
  let a, b;
  if (op === '+') { a = randInt(1, 8) * 100; b = randInt(1, 10 - a / 100) * 100; }
  else { a = randInt(3, 10) * 100; b = randInt(1, a / 100 - 1) * 100; }
  const [text] = make(a, b);
  const ans = op === '+' ? a + b : a - b;
  return q({ type: 'input', text, answer: ans, unit: 'đồng', explain: `Bài giải: ${a} ${op} ${b} = ${ans} (đồng). Đáp số: ${ans} đồng.` });
}

function exchange() {
  const [big, small] = pick([[1000, 500], [1000, 200], [1000, 100], [500, 100], [200, 100]]);
  const n = big / small;
  return q({
    type: 'input',
    text: `Đổi 1 tờ ${big} đồng được mấy tờ ${small} đồng?`,
    visual: { kind: 'money', notes: [big] },
    answer: n,
    unit: 'tờ',
    explain: `${Array(n).fill(small).join(' + ')} = ${big}, nên đổi được ${n} tờ ${small} đồng.`,
  });
}

const LEVELS = {
  1: [[1.5, unitFact], [1.5, chooseUnit], rulerCm, rulerDm, recognizeNote],
  2: [[2, convert], [1.5, calcLength], [1.5, countMoney]],
  3: [[1.5, compareMixed], [2, wordProblem], exchange],
};

export default {
  id: 'do-dai-tien',
  order: 12,
  semester: 2,
  max: 1000,
  name: 'Độ dài, tiền Việt Nam',
  icon: '📏',
  color: '#b45309',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};

