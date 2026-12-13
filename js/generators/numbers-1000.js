/**
 * Chủ đề học kì 2 – Các số trong phạm vi 1000 (KNTT Bài 48–54)
 * Dễ: trăm – chục – đơn vị; số tròn trăm, tròn chục
 * Vừa: đọc, viết, so sánh số có ba chữ số; số liền trước, liền sau
 * Khó: viết số thành tổng; sắp xếp; tia số; số lớn nhất/bé nhất
 */
import {
  randInt, pick, chance, shuffle, sample, pickForm, q, textChoices,
  numberToWords, wrongReadings, compareSign, COMPARE_CHOICES, TF_CHOICES,
} from './utils.js';

const MAX = 1000;
const digits = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const htu = (h, t, u) => `${h} trăm, ${t} chục và ${u} đơn vị`;

/* ---------- Dễ ---------- */

function blocksNumber() {
  const h = randInt(1, 5);
  const round = chance(0.4);
  const t = round ? 0 : randInt(0, 9);
  const u = round ? 0 : randInt(0, 9);
  const n = h * 100 + t * 10 + u;
  return q({
    type: 'input',
    text: 'Mỗi tấm vuông là 1 trăm, mỗi thanh là 1 chục, mỗi khối nhỏ là 1 đơn vị. Hình dưới đây biểu diễn số nào?',
    speak: 'Mỗi tấm vuông là một trăm, mỗi thanh là một chục, mỗi khối nhỏ là một đơn vị. Hình biểu diễn số nào?',
    visual: { kind: 'blocks', h, t, u },
    answer: n,
    explain: `${h} trăm, ${t} chục và ${u} đơn vị là ${n}.`,
  });
}

function htuToNumber(easy) {
  const h = randInt(1, 9);
  const t = easy && chance(0.4) ? 0 : randInt(0, 9);
  const u = easy && chance(0.4) ? 0 : randInt(0, 9);
  const n = h * 100 + t * 10 + u;
  return q({
    type: 'input',
    text: `Số gồm ${htu(h, t, u)} là số nào?`,
    answer: n,
    explain: `${htu(h, t, u)} là ${n}.`,
  });
}

function roundHundreds() {
  const h = randInt(1, 10);
  const n = h * 100;
  if (chance(0.5)) {
    const right = numberToWords(n);
    return q({
      type: 'choice',
      text: 'Số dưới đây đọc là:',
      speak: 'Số này đọc là gì?',
      big: String(n),
      choices: textChoices(right, wrongReadings(n)),
      answer: right,
      explain: `${n} đọc là “${right}”.`,
    });
  }
  return q({
    type: 'input',
    text: `${h === 10 ? '10 trăm' : `${h} trăm`} là số nào?`,
    answer: n,
    explain: h === 10 ? '10 trăm bằng 1 nghìn, viết là 1000.' : `${h} trăm viết là ${n}.`,
  });
}

function numberLine(steps) {
  const step = pick(steps);
  const count = 6;
  const maxStart = MAX - step * (count - 1);
  const start = step === 1 ? randInt(100, maxStart) : randInt(step === 100 ? 0 : 10, Math.floor(maxStart / step)) * step;
  const hide = randInt(1, count - 1);
  const ans = start + hide * step;
  return q({
    type: 'input',
    text: 'Số nào còn thiếu trên tia số?',
    visual: { kind: 'numberline', start, step, count, hide: [hide] },
    answer: ans,
    explain: `Các số cách đều nhau ${step} đơn vị, nên số còn thiếu là ${ans}.`,
  });
}

/* ---------- Vừa ---------- */

function readNumber() {
  const n = randInt(101, 999);
  const right = numberToWords(n);
  return q({
    type: 'choice',
    text: 'Số dưới đây đọc là:',
    speak: 'Số này đọc là gì?',
    big: String(n),
    choices: textChoices(right, wrongReadings(n)),
    answer: right,
    explain: `${n} đọc là “${right}”.`,
  });
}

function writeNumber() {
  const n = chance(0.3) ? randInt(1, 9) * 100 + randInt(1, 9) : randInt(101, 999);
  const w = numberToWords(n);
  return q({ type: 'input', text: `Số “${w}” viết là:`, answer: n, explain: `“${w}” viết là ${n}.` });
}

function compareNumbers() {
  const a = randInt(100, 999);
  let b;
  const [h, t, u] = digits(a);
  const r = Math.random();
  if (r < 0.15) b = a;
  else if (r < 0.45) b = h * 100 + randInt(0, 99); // cùng chữ số hàng trăm
  else if (r < 0.65) b = u * 100 + t * 10 + h; // đảo chữ số
  else b = randInt(100, 999);
  if (b < 100) b = randInt(100, 999);
  const s = compareSign(a, b);
  return q({
    type: 'compare',
    text: 'Chọn dấu >, <, = thích hợp:',
    big: `${a} □ ${b}`,
    speak: `So sánh ${a} và ${b}.`,
    choices: COMPARE_CHOICES,
    answer: s,
    explain: a === b ? `${a} = ${b}` : `So sánh lần lượt từ hàng trăm: ${a} ${s} ${b}.`,
  });
}

function splitHTU() {
  const h = randInt(1, 9);
  let t = randInt(0, 9);
  let u = randInt(0, 9);
  if (t === u) u = (u + 3) % 10;
  if (t === h) t = (t + 1) % 10;
  const n = h * 100 + t * 10 + u;
  const right = htu(h, t, u);
  const wrongs = [htu(h, u, t), htu(t || h, h, u), htu(h, t, (u + 1) % 10), htu(Math.min(9, h + 1), t, u)];
  return q({
    type: 'choice',
    text: `Số ${n} gồm:`,
    choices: textChoices(right, wrongs),
    answer: right,
    explain: `Số ${n} gồm ${right}.`,
  });
}

function neighbor() {
  const after = chance(0.5);
  const n = after ? randInt(100, 999) : randInt(101, 1000);
  // ưu tiên số "qua chục, qua trăm" dễ nhầm
  const tricky = chance(0.4) ? (after ? randInt(1, 9) * 100 + pick([9, 99]) : randInt(1, 9) * 100 + pick([0, 10])) : n;
  const m = Math.max(after ? 100 : 101, Math.min(after ? 999 : 1000, tricky));
  const ans = after ? m + 1 : m - 1;
  const word = after ? 'liền sau' : 'liền trước';
  return q({ type: 'input', text: `Số ${word} của ${m} là số nào?`, answer: ans, explain: `Số ${word} của ${m} là ${ans}.` });
}

/* ---------- Khó ---------- */

function expanded() {
  const h = randInt(1, 9);
  const t = chance(0.2) ? 0 : randInt(1, 9);
  const u = chance(0.2) ? 0 : randInt(1, 9);
  const n = h * 100 + t * 10 + u;
  const terms = [h * 100, t * 10, u].filter((x) => x > 0);
  const sum = terms.join(' + ');
  if (terms.length > 1 && chance(0.5)) {
    return q({ type: 'input', text: 'Tính:', big: `${sum} = ?`, answer: n, explain: `${h} trăm, ${t} chục và ${u} đơn vị: ${sum} = ${n}.` });
  }
  const wrongs = [
    [h * 100, u * 10, t].filter((x) => x > 0).join(' + '),
    [h, t, u].filter((x) => x > 0).join(' + '),
    [h * 100, t, u].filter((x) => x > 0).join(' + '),
    [h * 10, t * 10, u].filter((x) => x > 0).join(' + '),
  ];
  return q({
    type: 'choice',
    text: `Viết số ${n} thành tổng các trăm, chục, đơn vị:`,
    choices: textChoices(sum, wrongs.filter((w) => w !== sum)),
    answer: sum,
    explain: `${n} gồm ${h} trăm, ${t} chục và ${u} đơn vị: ${n} = ${sum}.`,
  });
}

function sortNumbers() {
  const asc = chance(0.5);
  const h = randInt(1, 8);
  const pool = new Set();
  while (pool.size < 4) pool.add(chance(0.6) ? (h + randInt(0, 1)) * 100 + randInt(0, 99) : randInt(100, 999));
  const nums = [...pool];
  const sorted = [...nums].sort((a, b) => (asc ? a - b : b - a));
  const fmt = (arr) => arr.join(', ');
  const right = fmt(sorted);
  const wrongs = [fmt([...sorted].reverse())];
  for (let i = 0; i < 10 && wrongs.length < 5; i++) wrongs.push(fmt(shuffle(sorted)));
  return q({
    type: 'choice',
    text: `Các số ${fmt(shuffle(nums))} xếp theo thứ tự từ ${asc ? 'bé đến lớn' : 'lớn đến bé'} là:`,
    choices: textChoices(right, wrongs),
    answer: right,
    explain: `Từ ${asc ? 'bé đến lớn' : 'lớn đến bé'}: ${right}.`,
  });
}

function maxMin() {
  const findMax = chance(0.5);
  const [a, b, c] = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
  // các số tạo từ cùng ba chữ số → dễ nhầm
  const pool = new Set([a * 100 + b * 10 + c, a * 100 + c * 10 + b, b * 100 + a * 10 + c, c * 100 + b * 10 + a, b * 100 + c * 10 + a]);
  const nums = sample([...pool], 4);
  const ans = findMax ? Math.max(...nums) : Math.min(...nums);
  return q({
    type: 'choice',
    text: `Số ${findMax ? 'lớn nhất' : 'bé nhất'} trong các số sau là:`,
    choices: nums.map(String),
    answer: ans,
    explain: `So sánh từ hàng trăm: số ${findMax ? 'lớn nhất' : 'bé nhất'} là ${ans}.`,
  });
}

function specialNumbers() {
  if (chance(0.5)) {
    const ds = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
    const desc = [...ds].sort((x, y) => y - x);
    const big = desc[0] * 100 + desc[1] * 10 + desc[2];
    const small = desc[2] * 100 + desc[1] * 10 + desc[0];
    const wantBig = chance(0.5);
    return q({
      type: 'input',
      text: `Từ ba chữ số ${ds.join(', ')}, số ${wantBig ? 'lớn nhất' : 'bé nhất'} có ba chữ số khác nhau viết được là số nào?`,
      answer: wantBig ? big : small,
      explain: wantBig
        ? `Chữ số lớn nhất đặt ở hàng trăm, rồi đến hàng chục: ${big}.`
        : `Chữ số bé nhất đặt ở hàng trăm, rồi đến hàng chục: ${small}.`,
    });
  }
  const [text, ans] = pick([
    ['Số lớn nhất có ba chữ số là số nào?', 999],
    ['Số bé nhất có ba chữ số là số nào?', 100],
    ['Số tròn trăm lớn nhất có ba chữ số là số nào?', 900],
    ['Số tròn chục lớn nhất có ba chữ số là số nào?', 990],
    ['Số liền sau của số lớn nhất có ba chữ số là số nào?', 1000],
  ]);
  return q({ type: 'input', text, answer: ans, explain: `Đáp án là ${ans}.` });
}

function trueFalseStructure() {
  const h = randInt(1, 9);
  const t = randInt(0, 9);
  const u = randInt(0, 9);
  const n = h * 100 + t * 10 + u;
  const isTrue = chance(0.5);
  let [sh, st, su] = [h, t, u];
  if (!isTrue) {
    if (t !== u) [st, su] = [u, t];
    else sh = h === 9 ? 8 : h + 1;
  }
  return q({
    type: 'truefalse',
    text: `Số ${n} gồm ${htu(sh, st, su)}.`,
    choices: TF_CHOICES,
    answer: isTrue ? 'Đúng' : 'Sai',
    explain: `Số ${n} gồm ${htu(h, t, u)}.`,
  });
}

const LEVELS = {
  1: [[1.5, blocksNumber], [1.5, () => htuToNumber(true)], roundHundreds, () => numberLine([100, 10])],
  2: [[1.5, readNumber], writeNumber, [1.5, compareNumbers], splitHTU, neighbor],
  3: [expanded, sortNumbers, () => numberLine([1, 10, 100]), maxMin, specialNumbers, trueFalseStructure],
};

export default {
  id: 'so-den-1000',
  order: 11,
  semester: 2,
  max: MAX,
  name: 'Số đến 1000',
  icon: '💯',
  color: '#1e40af',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
