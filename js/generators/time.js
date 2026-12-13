/**
 * Chủ đề học kì 1 – Ngày, giờ, phút, tháng; xem đồng hồ, xem lịch (KNTT Bài 29–32)
 * Dễ: đọc giờ đúng; 1 ngày = 24 giờ, 1 giờ = 60 phút
 * Vừa: giờ rưỡi (30 phút), 15 phút; 15 giờ = 3 giờ chiều
 * Khó: xem tờ lịch (thứ, ngày, số ngày trong tháng); thêm giờ
 */
import { randInt, pick, chance, pickForm, q, textChoices, TF_CHOICES } from './utils.js';
import { WEEKDAYS } from '../visuals-kntt.js';

/** "Thứ Hai" → "thứ Hai" khi đứng giữa câu (Chủ nhật giữ nguyên). */
const inSentence = (wd) => wd.replace(/^Thứ /, 'thứ ');
const fmtTime = (h, m) => (m ? `${h} giờ ${m} phút` : `${h} giờ`);
const next12 = (h) => (h % 12) + 1;
const prev12 = (h) => ((h + 10) % 12) + 1;

/* ---------- Dễ ---------- */

function readHour() {
  const h = randInt(1, 12);
  const visual = { kind: 'clock', h, m: 0 };
  const explain = `Kim phút chỉ số 12, kim giờ chỉ số ${h}: đồng hồ chỉ ${h} giờ.`;
  if (chance(0.5)) {
    return q({ type: 'input', text: 'Đồng hồ chỉ mấy giờ?', visual, answer: h, unit: 'giờ', explain });
  }
  const wrongs = [fmtTime(next12(h), 0), fmtTime(prev12(h), 0)];
  if (h !== 12) wrongs.unshift(`12 giờ ${h * 5} phút`); // nhầm kim giờ với kim phút
  wrongs.push(fmtTime((h + 5) % 12 + 1, 0));
  return q({ type: 'choice', text: 'Đồng hồ chỉ mấy giờ?', visual, choices: textChoices(fmtTime(h, 0), wrongs), answer: fmtTime(h, 0), explain });
}

const FACTS = [
  ['Một ngày có bao nhiêu giờ?', 24, 'giờ', '1 ngày = 24 giờ, tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.'],
  ['1 giờ bằng bao nhiêu phút?', 60, 'phút', '1 giờ = 60 phút. Kim phút chạy hết một vòng là 60 phút.'],
  ['Một tuần lễ có mấy ngày?', 7, 'ngày', 'Một tuần lễ có 7 ngày: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật.'],
  ['Một năm có mấy tháng?', 12, 'tháng', 'Một năm có 12 tháng.'],
];

function timeFact() {
  const [text, ans, unit, explain] = pick(FACTS);
  if (chance(0.4)) {
    // Đúng/sai: thay số đúng bằng số hay nhầm
    const said = chance(0.5) ? ans : pick({ 24: [12, 20, 60], 60: [10, 24, 100], 7: [5, 6, 8], 12: [10, 24, 30] }[ans]);
    const stmt = text.replace(/(bao nhiêu|mấy) /, `${said} `).replace('?', '.');
    return q({ type: 'truefalse', text: stmt, choices: TF_CHOICES, answer: said === ans ? 'Đúng' : 'Sai', explain });
  }
  return q({ type: 'input', text, answer: ans, unit, explain });
}

/** Thời điểm trong ngày quen thuộc với bé. */
function dailyRoutine() {
  const list = [
    ['Bé thức dậy lúc', [6]],
    ['Bé đi học lúc', [6, 7]],
    ['Bé ăn cơm trưa lúc', [11]],
    ['Bé đi ngủ lúc', [9]],
  ];
  const [what, hours] = pick(list);
  const h = pick(hours);
  return q({
    type: 'input',
    text: `${what} mấy giờ?`,
    visual: { kind: 'clock', h, m: 0 },
    answer: h,
    unit: 'giờ',
    explain: `Kim phút chỉ số 12, kim giờ chỉ số ${h}: ${h} giờ.`,
  });
}

/* ---------- Vừa ---------- */

function readHalfQuarter() {
  const h = randInt(1, 12);
  const m = pick([30, 15, 30]);
  const right = fmtTime(h, m);
  const wrongs = [
    fmtTime(next12(h), m), // kim giờ đã qua số h nên nhầm sang số sau
    fmtTime(h, m === 30 ? 15 : 30),
    m / 5 !== h && h * 5 < 60 ? fmtTime(m / 5, h * 5) : fmtTime(prev12(h), m), // nhầm hai kim
  ];
  const hand = m === 30 ? 'số 6' : 'số 3';
  return q({
    type: 'choice',
    text: 'Đồng hồ chỉ mấy giờ?',
    visual: { kind: 'clock', h, m },
    choices: textChoices(right, wrongs),
    answer: right,
    explain: `Kim giờ chỉ quá số ${h} một chút, kim phút chỉ ${hand}: ${right}${m === 30 ? ` (hay ${h} giờ rưỡi)` : ''}.`,
  });
}

function minuteHand() {
  const h = randInt(1, 12);
  const m = pick([0, 15, 30]);
  const num = m === 0 ? 12 : m / 5;
  return q({
    type: 'input',
    text: `Lúc ${fmtTime(h, m)}, kim phút chỉ vào số mấy?`,
    answer: num,
    explain: m === 0 ? `Giờ đúng thì kim phút chỉ số 12.` : `${m} phút thì kim phút chỉ số ${num}.`,
  });
}

function afternoon() {
  const evening = chance(0.4);
  const small = evening ? randInt(7, 10) : randInt(1, 5);
  const big = small + 12;
  const part = evening ? 'tối' : 'chiều';
  if (chance(0.5)) {
    return q({
      type: 'input',
      text: `${big} giờ còn gọi là mấy giờ ${part}?`,
      answer: small,
      unit: `giờ ${part}`,
      explain: `${big} − 12 = ${small}, nên ${big} giờ là ${small} giờ ${part}.`,
    });
  }
  return q({
    type: 'input',
    text: `${small} giờ ${part} còn gọi là bao nhiêu giờ?`,
    answer: big,
    unit: 'giờ',
    explain: `${small} + 12 = ${big}, nên ${small} giờ ${part} là ${big} giờ.`,
  });
}

/* ---------- Khó: xem lịch ---------- */

function calendarBase() {
  const year = new Date().getFullYear();
  const month = randInt(1, 12);
  const days = new Date(year, month, 0).getDate();
  return { year, month, days };
}

function calWeekday() {
  const { year, month, days } = calendarBase();
  const d = randInt(1, days);
  const wd = new Date(year, month - 1, d).getDay();
  const right = WEEKDAYS[wd];
  const wrongs = [WEEKDAYS[(wd + 1) % 7], WEEKDAYS[(wd + 6) % 7], WEEKDAYS[(wd + 2) % 7]];
  return q({
    type: 'choice',
    text: `Xem tờ lịch. Ngày ${d} tháng ${month} là thứ mấy?`,
    visual: { kind: 'calendar', year, month, mark: d },
    choices: textChoices(right, wrongs),
    answer: right,
    explain: `Ngày ${d} nằm ở cột ${right}.`,
  });
}

function calDays() {
  const { year, month, days } = calendarBase();
  return q({
    type: 'input',
    text: `Xem tờ lịch. Tháng ${month} có bao nhiêu ngày?`,
    visual: { kind: 'calendar', year, month },
    answer: days,
    unit: 'ngày',
    explain: `Ngày cuối cùng của tháng ${month} là ngày ${days}, nên tháng ${month} có ${days} ngày.`,
  });
}

function calCountWeekday() {
  const { year, month, days } = calendarBase();
  const wd = pick([0, 0, 1, 6]);
  let n = 0;
  const list = [];
  for (let d = 1; d <= days; d++) if (new Date(year, month - 1, d).getDay() === wd) { n++; list.push(d); }
  const name = wd === 0 ? 'Chủ nhật' : `ngày ${inSentence(WEEKDAYS[wd])}`;
  return q({
    type: 'input',
    text: `Xem tờ lịch. Tháng ${month} có mấy ${name}?`,
    visual: { kind: 'calendar', year, month },
    answer: n,
    explain: `Đó là các ngày ${list.join(', ')}: có ${n} ${name}.`,
  });
}

function calNextWeek() {
  const { year, month, days } = calendarBase();
  const d = randInt(1, days - 7);
  const wd = WEEKDAYS[new Date(year, month - 1, d).getDay()];
  return q({
    type: 'input',
    text: `Xem tờ lịch. Ngày ${d} tháng ${month} là ${inSentence(wd)}. ${wd} tuần sau là ngày nào?`,
    visual: { kind: 'calendar', year, month, mark: d },
    answer: d + 7,
    explain: `Mỗi tuần có 7 ngày: ${d} + 7 = ${d + 7}.`,
  });
}

function hoursLater() {
  const h = randInt(1, 9);
  const k = randInt(1, 12 - h);
  return q({
    type: 'input',
    text: `Đồng hồ đang chỉ ${h} giờ. Thêm ${k} giờ nữa là mấy giờ?`,
    visual: { kind: 'clock', h, m: 0 },
    answer: h + k,
    unit: 'giờ',
    explain: `${h} + ${k} = ${h + k}, nên ${k} giờ nữa là ${h + k} giờ.`,
  });
}

const LEVELS = {
  1: [[3, readHour], [1.5, timeFact], dailyRoutine],
  2: [[3, readHalfQuarter], [2, afternoon], minuteHand],
  3: [[2, calWeekday], calDays, calCountWeekday, calNextWeek, hoursLater],
};

export default {
  id: 'thoi-gian',
  order: 8,
  semester: 1,
  max: 100,
  name: 'Ngày, giờ, tháng',
  icon: '⏰',
  color: '#0f766e',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
