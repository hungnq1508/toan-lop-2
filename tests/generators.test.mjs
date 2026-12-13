/**
 * Kiểm thử các module sinh câu hỏi (chạy: npm test  hoặc  node --test tests/).
 * Với mỗi chủ đề × mức độ sinh nhiều câu và kiểm tra:
 *  - cấu trúc hợp lệ, đáp án nằm trong các lựa chọn, lựa chọn không trùng;
 *  - mọi số xuất hiện nằm trong giới hạn của chủ đề: học kì 1 trong 0..100, học kì 2 trong 0..1000
 *    (số năm trên tờ lịch chỉ nằm trong mô tả hình, được bỏ qua);
 *  - tính lại độc lập các biểu thức (+, −, ×, :, có đơn vị đo), so sánh, đúng/sai, đặt tính, lời văn;
 *  - tính lại đáp án từ mô tả hình: giờ từ góc kim, thứ từ tờ lịch, tổng cân nặng, tổng tiền, đếm khối…
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TOPICS, SEMESTERS, topicsOfSemester, LEGACY_TOPIC_IDS, inputLength } from '../js/topics.js';
import { useBank as useGeo } from '../js/generators/geometry.js';
import { useBank as useStat } from '../js/generators/statistics.js';
import { generateQuestions, isCorrect, grade } from '../js/quiz-engine.js';
import { numberToWords, wrongReadings } from '../js/generators/utils.js';
import { clockAngles, dialAngle } from '../js/visuals-kntt.js';
import { renderVisual } from '../js/visuals.js';

useGeo(JSON.parse(fs.readFileSync(new URL('../data/questions/geometry.json', import.meta.url))));
useStat(JSON.parse(fs.readFileSync(new URL('../data/questions/statistics.json', import.meta.url))));

const N = 1500; // số câu mỗi chủ đề × mức độ

/* ------------------------------------------------------------------
 * Bộ tính biểu thức độc lập: số (kèm đơn vị đo tuỳ chọn) nối bằng + − × :
 * Đơn vị độ dài quy về cm để so sánh "1 m □ 90 cm".
 * ---------------------------------------------------------------- */
const FACTOR = { cm: 1, dm: 10, m: 100, km: 100000, kg: 1, l: 1, đồng: 1 };
const FAMILY = { cm: 'len', dm: 'len', m: 'len', km: 'len', kg: 'kg', l: 'l', đồng: 'vnd', '': '' };

/** Tách một vế thành [{n | '?', unit}, op, {…}, …]; null nếu không phải biểu thức số. */
function tokenize(side) {
  const parts = side.trim().split(/\s+/);
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (/^[+−×:]$/.test(p)) {
      if (out.length % 2 === 0) return null;
      out.push(p);
      continue;
    }
    if (!/^(\d+|\?)$/.test(p) || out.length % 2 === 1) return null;
    let unit = '';
    if (parts[i + 1] && FACTOR[parts[i + 1]] !== undefined) unit = parts[++i];
    out.push({ n: p === '?' ? '?' : Number(p), unit });
  }
  return out.length % 2 === 1 ? out : null;
}

/** Giá trị một vế (đã quy đổi), hoặc NaN nếu kết quả trung gian ngoài [0, max] / chia không hết. */
function evalSide(tokens, x, max) {
  const num = (t) => (t.n === '?' ? x : t.n);
  const units = new Set(tokens.filter((t, i) => i % 2 === 0).map((t) => t.unit));
  assert.ok(units.size === 1, `Một vế dùng lẫn đơn vị: ${JSON.stringify(tokens)}`);
  const ops = new Set(tokens.filter((_, i) => i % 2 === 1));
  assert.ok(!(['+', '−'].some((o) => ops.has(o)) && ['×', ':'].some((o) => ops.has(o))), 'Không trộn cộng trừ với nhân chia trong một vế');
  let v = num(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const n = num(tokens[i + 1]);
    const op = tokens[i];
    if (op === '+') v += n;
    else if (op === '−') v -= n;
    else if (op === '×') v *= n;
    else {
      if (n === 0 || v % n !== 0) return NaN;
      v /= n;
    }
    if (v < 0 || v > max) return NaN;
  }
  return v * (FACTOR[tokens[0].unit] || 1);
}
const familyOf = (tokens) => FAMILY[tokens[0].unit];

function verifyBig(qn, max) {
  const big = qn.big;
  if (!big) return;
  if (qn.type === 'compare') {
    const [l, r] = big.split('□').map(tokenize);
    if (!l || !r) return;
    assert.equal(familyOf(l), familyOf(r), `So sánh khác loại đơn vị: ${big}`);
    const a = evalSide(l, 0, max), b = evalSide(r, 0, max);
    assert.ok(!Number.isNaN(a) && !Number.isNaN(b), `Biểu thức ngoài phạm vi: ${big}`);
    assert.equal(qn.answer, a > b ? '>' : a < b ? '<' : '=', `So sánh sai: ${big}`);
    return;
  }
  const sides = big.split('=');
  if (sides.length !== 2) return;
  const [l, r] = sides.map(tokenize);
  if (!l || !r) return;
  assert.equal(familyOf(l), familyOf(r), `Hai vế khác loại đơn vị: ${big}`);
  if (qn.type === 'truefalse') {
    const a = evalSide(l, 0, max), b = evalSide(r, 0, max);
    assert.ok(!Number.isNaN(a) && !Number.isNaN(b), `Biểu thức ngoài phạm vi: ${big}`);
    assert.equal(qn.answer, a === b ? 'Đúng' : 'Sai', `Đúng/sai sai: ${big}`);
    return;
  }
  if (!big.includes('?')) return;
  // Tìm giá trị duy nhất của ? làm đẳng thức đúng (xử lý cả dạng tách số)
  const sols = [];
  for (let x = 0; x <= max; x++) {
    const a = evalSide(l, x, max), b = evalSide(r, x, max);
    if (!Number.isNaN(a) && a === b) sols.push(x);
  }
  assert.equal(sols.length, 1, `Không có nghiệm duy nhất: ${big} → ${sols}`);
  assert.equal(qn.answer, String(sols[0]), `Đáp án sai: ${big}`);
}

/* ------------------------- Kiểm tra theo hình ------------------------- */
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SOLID = { tru: 'khối trụ', cau: 'khối cầu', 'lap-phuong': 'khối lập phương', hop: 'khối hộp chữ nhật' };
const kgSum = (items) => items.reduce((s, it) => s + (it.kg || 0), 0);

/** Đọc giờ từ góc hai kim (không dùng h, m trực tiếp). */
function timeFromHands(v) {
  const { hour, minute } = clockAngles(v.h, v.m);
  const m = Math.round(minute / 6) % 60;
  let h = Math.floor((hour + 0.001) / 30) % 12;
  if (h === 0) h = 12;
  return { h, m };
}

function verifyVisual(qn, topic) {
  const v = qn.visual;
  if (!v) return;
  const t = qn.text;
  switch (v.kind) {
    case 'column': {
      const expect = v.op === '+' ? v.a + v.b : v.a - v.b;
      assert.equal(qn.answer, String(expect), `Đặt tính sai ${v.a} ${v.op} ${v.b}`);
      break;
    }
    case 'objects':
      if (/chia đều|mỗi/.test(t)) {
        const per = /vào (\d+) /.exec(t) || /cho (\d+) /.exec(t);
        const each = /mỗi \S+ (\d+) /.exec(t);
        if (per) assert.equal(+qn.answer * +per[1], v.count, `Chia đều sai: ${t}`);
        else if (each) assert.equal(+qn.answer * +each[1], v.count, `Chia nhóm sai: ${t}`);
      } else assert.equal(qn.answer, String(v.count));
      break;
    case 'numberline':
      assert.equal(qn.answer, String(v.start + v.hide[0] * v.step));
      assert.ok(v.start + (v.count - 1) * v.step <= topic.max, `Tia số vượt ${topic.max}`);
      break;
    case 'polyline':
      if (v.unit === 'cm') {
        const total = v.lengths.reduce((s, x) => s + x, 0);
        const ans = parseInt(qn.answer, 10);
        if (v.hide) assert.equal(ans, v.lengths[v.hide[0]]);
        else assert.equal(ans, total);
      }
      break;
    case 'pictograph':
    case 'tally':
      for (const r of v.rows) assert.ok(r.count >= 0 && r.count <= 20);
      break;
    case 'scale': {
      if (v.tilt === 0) {
        const unknownLeft = v.left.filter((it) => !it.kg).length;
        const unknownRight = v.right.filter((it) => !it.kg).length;
        assert.equal(unknownLeft + unknownRight, 1, 'Cân thăng bằng cần đúng 1 vật chưa biết');
        const [same, other] = unknownLeft ? [v.left, v.right] : [v.right, v.left];
        assert.equal(+qn.answer, kgSum(other) - kgSum(same), `Cân thăng bằng sai: ${t}`);
      } else {
        assert.ok(v.left.every((it) => !it.kg) && v.right.every((it) => !it.kg));
        const [heavy, light] = v.tilt < 0 ? [v.left[0], v.right[0]] : [v.right[0], v.left[0]];
        if (qn.type === 'choice') assert.equal(qn.answer, cap(/nặng hơn\?/.test(t) ? heavy.name : light.name), `Nặng/nhẹ sai: ${t}`);
        else {
          const m = /^(.+) (nặng|nhẹ) hơn (.+)\.$/.exec(t);
          assert.ok(m, `Không đọc được câu: ${t}`);
          const x = m[1].toLowerCase();
          const truth = m[2] === 'nặng' ? x === heavy.name : x === light.name;
          assert.equal(qn.answer, truth ? 'Đúng' : 'Sai', `Đúng/sai nặng nhẹ: ${t}`);
        }
      }
      break;
    }
    case 'dial':
      assert.equal(+qn.answer, Math.round((dialAngle(v.value, v.max) / 360) * v.max), `Cân đồng hồ: ${t}`);
      assert.ok(v.value <= v.max);
      break;
    case 'jugs':
      assert.equal(+qn.answer, v.count);
      break;
    case 'clock': {
      const { h, m } = timeFromHands(v);
      const later = /Thêm (\d+) giờ nữa/.exec(t);
      if (later) assert.equal(+qn.answer, h + +later[1], `Thêm giờ sai: ${t}`);
      else if (qn.type === 'input') assert.equal(+qn.answer, h, `Đọc giờ sai: ${t}`);
      else assert.equal(qn.answer, m ? `${h} giờ ${m} phút` : `${h} giờ`, `Đọc giờ sai: ${t}`);
      break;
    }
    case 'calendar': {
      const days = new Date(v.year, v.month, 0).getDate();
      const month = /tháng (\d+)|Tháng (\d+)/.exec(t);
      assert.ok(month && +(month[1] || month[2]) === v.month, `Tháng trong câu khác tờ lịch: ${t}`);
      let m;
      if ((m = /Ngày (\d+) tháng \d+ là thứ mấy/.exec(t))) {
        assert.equal(qn.answer, WD[new Date(v.year, v.month - 1, +m[1]).getDay()], `Thứ sai: ${t}`);
      } else if (/có bao nhiêu ngày/.test(t)) {
        assert.equal(+qn.answer, days);
      } else if ((m = /có mấy (Chủ nhật|ngày thứ (\S+))\?/.exec(t))) {
        const wd = m[1] === 'Chủ nhật' ? 0 : WD.indexOf(`Thứ ${m[2]}`);
        assert.ok(wd >= 0, t);
        let n = 0;
        for (let d = 1; d <= days; d++) if (new Date(v.year, v.month - 1, d).getDay() === wd) n++;
        assert.equal(+qn.answer, n, `Đếm thứ sai: ${t}`);
      } else if ((m = /Ngày (\d+) tháng \d+ là (.+?)\. (.+) tuần sau là ngày nào/.exec(t))) {
        const d = +m[1];
        assert.equal(cap(m[2]), WD[new Date(v.year, v.month - 1, d).getDay()], `Thứ trong câu sai: ${t}`);
        assert.equal(m[3], cap(m[2]));
        assert.equal(+qn.answer, d + 7);
        assert.ok(d + 7 <= days);
      } else assert.fail(`Câu hỏi lịch chưa được kiểm tra: ${t}`);
      break;
    }
    case 'solids': {
      const count = (k) => v.items.filter((it) => it.k === k).length;
      let m;
      if ((m = /^Hình nào là (.+)\?$/.exec(t))) {
        const idx = +qn.answer.replace('Hình ', '') - 1;
        assert.equal(SOLID[v.items[idx].k], m[1]);
        assert.equal(v.items.filter((it) => SOLID[it.k] === m[1]).length, 1, 'Phải có đúng một hình đúng');
      } else if (/là khối gì/.test(t)) {
        assert.equal(qn.answer.toLowerCase(), SOLID[v.items[0].k]);
      } else if (/tất cả bao nhiêu khối trụ và khối cầu/.test(t)) {
        assert.equal(+qn.answer, count('tru') + count('cau'));
      } else if ((m = /có bao nhiêu (khối trụ|khối cầu)\?/.exec(t))) {
        assert.equal(+qn.answer, count(m[1] === 'khối trụ' ? 'tru' : 'cau'));
      } else if ((m = /số khối trụ (nhiều|ít) hơn số khối cầu/.exec(t))) {
        const truth = m[1] === 'nhiều' ? count('tru') > count('cau') : count('tru') < count('cau');
        assert.equal(qn.answer, truth ? 'Đúng' : 'Sai');
      } else assert.fail(`Câu hỏi khối chưa được kiểm tra: ${t}`);
      break;
    }
    case 'blocks':
      assert.equal(+qn.answer, v.h * 100 + v.t * 10 + v.u);
      break;
    case 'money': {
      let m;
      for (const n of v.notes) assert.ok([100, 200, 500, 1000].includes(n), `Mệnh giá lạ ${n}`);
      if (/Có tất cả bao nhiêu tiền/.test(t)) assert.equal(+qn.answer, v.notes.reduce((s, n) => s + n, 0));
      else if (/tờ tiền mấy đồng/.test(t)) assert.equal(qn.answer, `${v.notes[0]} đồng`);
      else if ((m = /Đổi 1 tờ (\d+) đồng được mấy tờ (\d+) đồng/.exec(t))) {
        assert.equal(+m[1], v.notes[0]);
        assert.equal(+qn.answer * +m[2], +m[1]);
      } else assert.fail(`Câu hỏi tiền chưa được kiểm tra: ${t}`);
      break;
    }
    case 'groups':
      assert.equal(+qn.answer, v.groups * v.each);
      assert.ok(t.includes(`có ${v.each} `) && t.includes(`${v.groups} `), `Lời khác hình: ${t}`);
      break;
    case 'ruler':
      assert.ok(v.length <= v.cm);
      if (/xăng-ti-mét/.test(t)) assert.equal(+qn.answer, v.length);
      else if (/đề-xi-mét/.test(t)) assert.equal(+qn.answer * 10, v.length);
      else assert.fail(`Câu hỏi thước chưa được kiểm tra: ${t}`);
      break;
    case 'bank':
    case 'marbles':
      break;
    default:
      assert.fail(`Loại hình chưa được kiểm tra: ${v.kind}`);
  }
}

/** Lời văn: kiểm tra phép tính trong lời giải khớp đáp án. */
function verifyExplainEquation(qn) {
  const m = qn.explain.match(/Bài giải: (\d+) ([+−×:]) (\d+) = (\d+)/);
  if (!m) return;
  const [, a, op, b, r] = m;
  const v = op === '+' ? +a + +b : op === '−' ? +a - +b : op === '×' ? +a * +b : +a / +b;
  assert.equal(String(v), r, `Lời giải sai: ${qn.explain}`);
  if (qn.type === 'input') assert.equal(qn.answer, r);
}

/** Mọi số trong mô tả hình (trừ năm của tờ lịch, mã màu, độ nghiêng cân) cũng nằm trong giới hạn. */
function visualNumbers(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => visualNumbers(x, out));
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) if (!['year', 'c', 'tilt'].includes(k)) visualNumbers(x, out);
  } else if (typeof v === 'number') out.push(v);
  return out;
}

function checkQuestion(qn, topic, ctx) {
  const max = topic.max;
  assert.ok(['choice', 'input', 'compare', 'truefalse'].includes(qn.type), `type lạ ${ctx}`);
  assert.equal(typeof qn.text, 'string');
  assert.ok(qn.text.length > 3, `text rỗng ${ctx}`);
  assert.equal(typeof qn.answer, 'string');
  assert.ok(qn.explain && qn.explain.length > 2, `thiếu giải thích ${ctx}: ${qn.text}`);
  assert.ok(!/undefined|NaN|null|\[object/.test(qn.text + (qn.big || '') + qn.explain + qn.answer + (qn.unit || '')), `có undefined/NaN: ${qn.text} | ${qn.explain}`);
  if (qn.type === 'input') {
    assert.match(qn.answer, /^\d{1,4}$/, `Đáp án điền số phải là số: ${qn.text}`);
    assert.ok(qn.answer.length <= inputLength({ ...qn, topic: topic.id }), `Bàn phím không gõ đủ đáp án: ${qn.text}`);
  } else {
    assert.ok(Array.isArray(qn.choices) && qn.choices.length >= 2, `thiếu lựa chọn: ${qn.text}`);
    assert.equal(new Set(qn.choices).size, qn.choices.length, `lựa chọn trùng: ${qn.choices}`);
    assert.ok(qn.choices.includes(qn.answer), `đáp án không có trong lựa chọn: ${qn.text} ${qn.answer} [${qn.choices}]`);
    if (qn.type === 'choice') assert.ok(qn.choices.length >= 3, `trắc nghiệm cần 3–4 lựa chọn: ${qn.text} [${qn.choices}]`);
    assert.ok(qn.choices.length <= 4);
  }
  // Mọi số nằm trong giới hạn của chủ đề (bỏ qua "2A" tên lớp)
  const all = [qn.text, qn.big || '', qn.answer, ...(qn.choices || [])].join(' ').replace(/\d+[A-Z]/g, '');
  for (const n of all.match(/\d+/g) || []) {
    assert.ok(+n >= 0 && +n <= max, `Số ngoài phạm vi 0..${max} (${n}): ${qn.text} ${qn.big || ''}`);
  }
  for (const n of visualNumbers(qn.visual || {})) {
    assert.ok(n >= 0 && n <= max, `Số trong hình ngoài phạm vi 0..${max} (${n}): ${qn.text}`);
  }
  verifyBig(qn, max);
  verifyVisual(qn, topic);
  verifyExplainEquation(qn);
  // Hình vẽ được (không lỗi, không rỗng)
  if (qn.visual && qn.visual.kind !== 'bank') assert.ok(renderVisual(qn.visual).length > 40, `Không vẽ được hình ${qn.visual.kind}`);
}

for (const topic of TOPICS) {
  for (const level of [1, 2, 3]) {
    test(`${topic.name} – mức ${level}`, () => {
      const keys = new Set();
      for (let i = 0; i < N; i++) {
        const qn = topic.generate(level);
        checkQuestion(qn, topic, `${topic.id}/${level}`);
        keys.add(qn.text + (qn.big || '') + JSON.stringify(qn.visual || ''));
      }
      assert.ok(keys.size >= 15, `Quá ít câu khác nhau (${keys.size}) ở ${topic.id}/${level}`);
    });
  }
}

test('Đủ 14 chủ đề: học kì 1 có 8, học kì 2 có 6, thứ tự theo sách', () => {
  assert.equal(TOPICS.length, 14);
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, 14);
  assert.deepEqual(TOPICS.map((t) => t.order), Array.from({ length: 14 }, (_, i) => i + 1));
  assert.equal(topicsOfSemester(1).length, 8);
  assert.equal(topicsOfSemester(2).length, 6);
  assert.deepEqual(SEMESTERS.map((s) => s.id), [1, 2]);
  // Học kì 1 đứng trước học kì 2; học kì 1 giữ giới hạn 100
  const firstHk2 = TOPICS.findIndex((t) => t.semester === 2);
  assert.ok(TOPICS.slice(firstHk2).every((t) => t.semester === 2));
  for (const t of topicsOfSemester(1)) assert.equal(t.max, 100, t.id);
  for (const t of TOPICS) assert.ok(t.max === 100 || t.max === 1000, t.id);
  for (const id of LEGACY_TOPIC_IDS) assert.ok(TOPICS.some((t) => t.id === id), `Mất id cũ ${id}`);
  assert.equal(new Set(TOPICS.map((t) => t.color)).size, 14, 'Màu chủ đề trùng nhau');
});

/* ------------------------- Đọc số 0..1000 ------------------------- */
/** Bộ đọc ngược độc lập: chữ → số. */
function wordsToNumber(s) {
  const D = { không: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9 };
  const w = s.split(' ');
  if (s === 'một nghìn') return 1000;
  let n = 0;
  let i = 0;
  if (w[1] === 'trăm') {
    n += D[w[0]] * 100;
    i = 2;
    if (i === w.length) return n;
    if (w[i] === 'linh') return n + D[w[i + 1]];
  }
  if (w[i] === 'mười') return n + 10 + (w[i + 1] ? D[w[i + 1]] : 0);
  if (w[i + 1] === 'mươi') return n + D[w[i]] * 10 + (w[i + 2] ? D[w[i + 2]] : 0);
  return n + D[w[i]];
}

test('Đọc số tiếng Việt từ 0 đến 1000', () => {
  const seen = new Set();
  for (let n = 0; n <= 1000; n++) {
    const w = numberToWords(n);
    assert.equal(wordsToNumber(w), n, `${n} → “${w}”`);
    assert.ok(!seen.has(w), `Hai số cùng cách đọc: ${w}`);
    seen.add(w);
    // "mốt" chỉ sau "mươi", "lăm" chỉ sau "mười"/"mươi", "linh" khi hàng chục là 0
    assert.ok(!/(^| )(mười|linh) mốt/.test(w) && !/linh lăm/.test(w) && !/(^|trăm )lăm/.test(w), w);
    if (n >= 1) {
      const wr = wrongReadings(n);
      assert.ok(wr.length >= 3, `Ít cách đọc nhiễu: ${n}`);
      assert.ok(!wr.includes(w), `Cách đọc nhiễu trùng đáp án: ${n}`);
    }
  }
  const spot = {
    5: 'năm', 10: 'mười', 11: 'mười một', 15: 'mười lăm', 21: 'hai mươi mốt', 35: 'ba mươi lăm', 70: 'bảy mươi',
    94: 'chín mươi bốn', 100: 'một trăm', 101: 'một trăm linh một', 105: 'một trăm linh năm', 110: 'một trăm mười',
    115: 'một trăm mười lăm', 121: 'một trăm hai mươi mốt', 204: 'hai trăm linh bốn', 555: 'năm trăm năm mươi lăm',
    999: 'chín trăm chín mươi chín', 1000: 'một nghìn',
  };
  for (const [n, w] of Object.entries(spot)) assert.equal(numberToWords(+n), w);
});

test('Bàn phím: 3 chữ số cho học kì 1, 4 chữ số cho học kì 2', () => {
  assert.equal(inputLength({ topic: 'cong-tru-100', answer: '100' }), 3);
  assert.equal(inputLength({ topic: 'so-den-1000', answer: '5' }), 4);
  assert.equal(inputLength({ topic: 'do-dai-tien', answer: '1000' }), 4);
  assert.equal(inputLength({ topic: 'khong-co', answer: '12' }), 3);
});

test('Tạo đề 10/20 câu, Tổng hợp, không trùng', () => {
  for (const count of [10, 20]) {
    for (const level of [1, 2, 3]) {
      const one = generateQuestions(['cong-tru-20'], count, level);
      assert.equal(one.length, count);
      const mixed = generateQuestions(TOPICS.map((t) => t.id), count, level);
      assert.equal(mixed.length, count);
      const topicsUsed = new Set(mixed.map((q) => q.topic));
      assert.ok(topicsUsed.size >= Math.min(TOPICS.length, count), 'Tổng hợp phải trộn nhiều chủ đề');
      const keys = new Set(mixed.map((q) => q.text + (q.big || '') + JSON.stringify(q.visual || '')));
      assert.ok(keys.size >= count - 1, 'Đề có câu trùng');
      // Ôn học kì 1: chỉ chủ đề học kì 1
      const hk1 = topicsOfSemester(1).map((t) => t.id);
      const review = generateQuestions(hk1, count, level);
      assert.ok(review.every((q) => hk1.includes(q.topic)));
    }
  }
});

test('Chấm điểm', () => {
  const qs = [{ answer: '15' }, { answer: '>' }, { answer: 'Đúng' }, { answer: '7' }];
  const r = grade(qs, ['15', '>', 'Sai', null]);
  assert.equal(r.correct, 2);
  assert.equal(r.scorePct, 50);
  assert.equal(r.score10, 5);
  assert.ok(isCorrect({ answer: '7' }, '07'));
  assert.ok(!isCorrect({ answer: '7' }, ''));
  assert.ok(isCorrect({ answer: '1000' }, '1000'));
});
