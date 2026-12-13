/**
 * Kiểm thử riêng chủ đề "Toán có lời văn": đọc lại đề và TỰ GIẢI độc lập từng dạng câu đố
 * (không dùng số trong lời giải của bộ sinh câu), rồi so với đáp án.
 * Ngoài ra: mọi phép tính trong lời giải phải đúng, "Đáp số" khớp đáp án, đủ các dạng bẫy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { getTopic } from '../js/topics.js';

const topic = getTopic('loi-van');
const N = 4000;

/** Tính biểu thức chỉ gồm số, +, − (trái sang phải). */
function evalChain(s) {
  const t = s.split(' ');
  let v = +t[0];
  for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + +t[i + 1] : v - +t[i + 1];
  return v;
}

/**
 * Tự giải đề theo mẫu câu. Trả về { kind, answer } hoặc null nếu là dạng thường
 * (dạng thường đã được kiểm tra bằng lời giải "Bài giải: a ± b = r" ở generators.test.mjs).
 */
function solveIndependently(text) {
  let m;
  // Bẫy từ khoá: "A có a … A có nhiều/ít hơn B k … Hỏi B có bao nhiêu"
  if ((m = /^(\S+) có (\d+) .+?\. \1 có (nhiều|ít) hơn (\S+) (\d+) .+?\. Hỏi \4 có bao nhiêu/.exec(text))) {
    return { kind: 'tu-khoa', answer: m[3] === 'nhiều' ? +m[2] - +m[5] : +m[2] + +m[5] };
  }
  // Nếu A có thêm k thì bằng B (B có m)
  if ((m = /^(\S+) có (\d+) .+?\. Nếu (\S+) có thêm (\d+) .+ thì \3 có bằng \1\./.exec(text))) {
    return { kind: 'neu-them', answer: +m[2] - +m[4] };
  }
  // Lúc đầu: cho/xuống/bán b, còn lại r
  if ((m = /(?:cho \S+|có|đã bán) (\d+) .*?(?:còn lại|Trên xe còn lại) (\d+) .*Hỏi lúc đầu/.exec(text)) && /còn lại/.test(text)) {
    return { kind: 'luc-dau', answer: +m[1] + +m[2] };
  }
  // Lúc đầu: thêm b thì có tất cả s
  if ((m = /thêm (\d+) .+ thì .*có tất cả (\d+) .*Hỏi lúc đầu/.exec(text))) {
    return { kind: 'luc-dau', answer: +m[2] - +m[1] };
  }
  // Dữ kiện thừa: "<nơi> có a X và e Y. <ai> <thêm|lấy> c X. Hỏi … X?"
  if ((m = /có (\d+) (.+?) và (\d+) (.+?)\. (.+?) (\d+) \2\. Hỏi .* (có tất cả|còn lại) bao nhiêu \2\?$/.exec(text))) {
    return { kind: 'thua', answer: m[7] === 'có tất cả' ? +m[1] + +m[6] : +m[1] - +m[6] };
  }
  // Bay đi rồi bay đến / xuống rồi lên / vớt ra rồi thả vào
  if ((m = /có (\d+) con chim\. Có (\d+) con bay đi, sau đó (\d+) con/.exec(text))
    || (m = /chở (\d+) hành khách\. Đến bến, (\d+) người xuống xe và (\d+) người lên xe/.exec(text))
    || (m = /Bể có (\d+) con cá\. Bố vớt ra (\d+) con cá rồi thả vào (\d+) con/.exec(text))) {
    return { kind: 'di-den', answer: +m[1] - +m[2] + +m[3] };
  }
  // Chục
  if ((m = /mua (\d+) chục .+ dùng hết (\d+) /.exec(text))) return { kind: 'chuc', answer: +m[1] * 10 - +m[2] };
  if ((m = /có (\d+) chục .+ thêm (\d+) /.exec(text))) return { kind: 'chuc', answer: +m[1] * 10 + +m[2] };
  // Tuổi
  if ((m = /Năm nay \S+ (\d+) tuổi, \S+ hơn \S+ (\d+) tuổi\. Hỏi \d+ năm nữa/.exec(text))) return { kind: 'tuoi', answer: +m[2] };
  if ((m = /Năm nay \S+ (\d+) tuổi, \S+ (\d+) tuổi\. Hỏi \d+ năm nữa/.exec(text))) return { kind: 'tuoi', answer: +m[1] - +m[2] };
  // Vị trí trong hàng
  if ((m = /đứng thứ (\d+) tính từ đầu hàng và đứng thứ (\d+) tính từ cuối hàng/.exec(text))) return { kind: 'hang', answer: +m[1] + +m[2] - 1 };
  if ((m = /đứng thứ (\d+) tính từ đầu hàng\. Đứng sau \S+ còn (\d+) bạn/.exec(text))) return { kind: 'hang', answer: +m[1] + +m[2] };
  // Cắt, cưa, cầu thang
  if ((m = /thành (\d+) đoạn\. Hỏi .* mấy lần/.exec(text)) || (m = /có (\d+) tầng\. Từ tầng 1 lên tầng \1/.exec(text))) {
    return { kind: 'cat', answer: +m[1] - 1 };
  }
  // Cho nhau thì bằng nhau
  if ((m = /Nếu \S+ cho \S+ (\d+) .+ thì số .+ bằng nhau/.exec(text))) return { kind: 'cho-bang', answer: 2 * +m[1] };
  // Bắc cầu
  if ((m = /^(\S+) (?:có nhiều hơn|cao hơn) (\S+) (\d+) .+?\. \2 (?:có nhiều hơn|cao hơn) (\S+) (\d+) .+ Hỏi \1 .+ hơn \4/.exec(text))) {
    return { kind: 'bac-cau', answer: +m[3] + +m[5] };
  }
  if ((m = /^(\S+) có nhiều hơn (\S+) (\d+) viên bi\. (\S+) có nhiều hơn \2 (\d+) viên bi\. Hỏi \1 có nhiều hơn \4/.exec(text))) {
    return { kind: 'bac-cau', answer: +m[3] - +m[5] };
  }
  // Hai bước "cả hai"
  if ((m = /^(\S+) có (\d+) .+?\. (\S+) có (nhiều|ít) hơn \1 (\d+) .+ Hỏi cả hai bạn/.exec(text))) {
    const b = m[4] === 'nhiều' ? +m[2] + +m[5] : +m[2] - +m[5];
    return { kind: 'hai-buoc', answer: +m[2] + b };
  }
  return null;
}

/** Xếp thứ tự từ hai câu so sánh, trả về tên đúng. */
function solveOrder(text) {
  const m = /^(.+)\. (.+)\. Hỏi bạn nào (.+)\?$/.exec(text);
  if (!m) return null;
  const rank = new Map(); // tên → điểm (lớn hơn = "nhiều" hơn)
  const edges = [];
  for (const sent of [m[1], m[2]]) {
    const s = /^(\S+) (.+) (hơn) (\S+)$/.exec(sent);
    if (!s) return null;
    const positive = /^(cao|nặng|chạy nhanh|nhiều tuổi)$/.test(s[2]);
    edges.push(positive ? [s[1], s[4]] : [s[4], s[1]]); // [lớn, bé]
  }
  const names = new Set(edges.flat());
  for (const n of names) rank.set(n, 0);
  for (let i = 0; i < 3; i++) for (const [hi, lo] of edges) rank.set(hi, Math.max(rank.get(hi), rank.get(lo) + 1));
  const sorted = [...names].sort((a, b) => rank.get(b) - rank.get(a));
  const top = /(cao|nặng|nhanh|nhiều tuổi) nhất$/.test(m[3]);
  return top ? sorted[0] : sorted[sorted.length - 1];
}

test('Toán có lời văn: tự giải lại các câu đố, khớp đáp án', () => {
  const kinds = { 1: new Set(), 2: new Set(), 3: new Set() };
  for (const level of [1, 2, 3]) {
    for (let i = 0; i < N; i++) {
      const qn = topic.generate(level);
      const ctx = `[${level}] ${qn.text} → ${qn.answer}`;
      // Mọi phép tính cộng, trừ xuất hiện trong lời giải đều đúng
      for (const [, expr, r] of qn.explain.matchAll(/(\d+(?: [+−] \d+)+) = (\d+)/g)) {
        assert.equal(evalChain(expr), +r, `Phép tính sai trong lời giải: ${expr} = ${r} | ${ctx}`);
      }
      // Lời giải kết thúc bằng "Đáp số" (câu điền số: khớp đáp án)
      if (qn.type === 'input') {
        const ds = /Đáp số: (\d+)/.exec(qn.explain);
        assert.ok(ds, `Thiếu "Đáp số": ${ctx}`);
        assert.equal(ds[1], qn.answer, `Đáp số khác đáp án: ${ctx}`);
        const solved = solveIndependently(qn.text);
        if (solved) {
          kinds[level].add(solved.kind);
          assert.equal(qn.answer, String(solved.answer), `Đáp án câu đố (${solved.kind}) sai: ${ctx}`);
        }
      }
      if (qn.type === 'choice' && /Hỏi bạn nào/.test(qn.text)) {
        kinds[level].add('thu-tu');
        assert.equal(qn.answer, solveOrder(qn.text), `Suy luận thứ tự sai: ${ctx}`);
      }
      if (qn.type === 'truefalse' && /Bạn Nam giải: (\d+) ([+−]) (\d+) = (\d+)/.test(qn.text)) {
        kinds[level].add('nam-giai');
        const [, a, op, b, r] = /Bạn Nam giải: (\d+) ([+−]) (\d+) = (\d+)/.exec(qn.text);
        const problem = qn.text.slice(0, qn.text.indexOf(' Bạn Nam giải'));
        const solved = solveIndependently(problem);
        assert.ok(solved, `Không tự giải được đề của bạn Nam: ${ctx}`);
        const right = (op === '+' ? +a + +b : +a - +b) === solved.answer && +r === solved.answer;
        assert.equal(qn.answer, right ? 'Đúng' : 'Sai', `Nhận xét bài bạn Nam sai: ${ctx}`);
      }
    }
  }
  // Đủ các dạng câu đố ở từng mức
  for (const k of ['thua', 'di-den', 'chuc']) assert.ok(kinds[1].has(k), `Mức Dễ thiếu dạng ${k}`);
  for (const k of ['tu-khoa', 'thua', 'luc-dau', 'di-den', 'chuc', 'nam-giai']) assert.ok(kinds[2].has(k), `Mức Vừa thiếu dạng ${k}`);
  for (const k of ['tu-khoa', 'neu-them', 'luc-dau', 'tuoi', 'hang', 'cat', 'cho-bang', 'bac-cau', 'hai-buoc', 'thu-tu', 'nam-giai']) {
    assert.ok(kinds[3].has(k), `Mức Khó thiếu dạng ${k}`);
  }
});

test('Toán có lời văn: câu bẫy có lời nhắc "Chú ý" và phép tính nhiễu đúng cái bẫy', () => {
  let seen = 0;
  for (let i = 0; i < 3000; i++) {
    const qn = topic.generate(3);
    const solved = qn.type === 'input' ? solveIndependently(qn.text) : null;
    if (solved && ['tu-khoa', 'neu-them', 'luc-dau', 'tuoi', 'hang', 'cat', 'cho-bang', 'hai-buoc'].includes(solved.kind)) {
      assert.match(qn.explain, /Chú ý:/, `Câu bẫy thiếu lời nhắc: ${qn.text}`);
      seen++;
    }
    // Chọn phép tính cho câu bẫy từ khoá: phải có lựa chọn làm ngược phép tính (đúng cái bẫy)
    if (qn.type === 'choice' && /Chọn phép tính đúng/.test(qn.text) && / có (nhiều|ít) hơn .+\. Hỏi/.test(qn.text)) {
      const [, a, op, b] = /^(\d+) ([+−]) (\d+)/.exec(qn.answer);
      const flipped = op === '+' ? `${a} − ${b} = ${+a - +b}` : `${a} + ${b} = ${+a + +b}`;
      if (op === '+' ? +a > +b : +a + +b <= 100) assert.ok(qn.choices.includes(flipped), `Thiếu lựa chọn bẫy ${flipped}: ${qn.text}`);
    }
  }
  assert.ok(seen > 300);
});
