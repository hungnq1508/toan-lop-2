/**
 * Chủ đề học kì 1 – Toán có lời văn (KNTT Bài 9, 13; hơn kém – Bài 4)
 * Bài toán về phép cộng, phép trừ: thêm, bớt, gộp, nhiều hơn, ít hơn, hơn kém,
 * cùng các câu đố "bẫy" buộc bé đọc kĩ đề và suy nghĩ thêm.
 *
 * Dễ (≤ 20):  thêm, bớt, gộp; chọn phép tính; dữ kiện thừa; bay đi – bay đến; chục
 * Vừa (≤ 100): như trên với số lớn hơn; "nhiều hơn" mà phải trừ (bẫy từ khoá);
 *              tìm số lúc đầu; nếu thêm … thì bằng; bạn Nam giải đúng hay sai
 * Khó:  nhiều hơn/ít hơn/hơn kém; bẫy từ khoá; khoảng cách tuổi không đổi; đếm vị trí
 *       trong hàng; cắt dây – leo cầu thang; cho nhau thì bằng nhau; so sánh bắc cầu;
 *       ai cao nhất/thấp nhất; hai bước "cả hai có bao nhiêu"
 *
 * Lời giải luôn kết thúc bằng "Đáp số: …". Câu bẫy có thêm lời nhắc "Chú ý: …" để khi
 * bé làm sai biết mình đã mắc bẫy ở đâu.
 */
import { randInt, pick, chance, pickForm, q, shuffle, sample, twoNames, textChoices, TF_CHOICES, NAMES, MINUS } from './utils.js';

// Đồ vật: danh từ đầy đủ + loại từ (để viết đáp số gọn).
const THINGS = [
  { noun: 'quả táo', unit: 'quả' },
  { noun: 'bông hoa', unit: 'bông' },
  { noun: 'viên bi', unit: 'viên' },
  { noun: 'quyển vở', unit: 'quyển' },
  { noun: 'cái kẹo', unit: 'cái' },
  { noun: 'chiếc bút chì', unit: 'chiếc' },
  { noun: 'nhãn vở', unit: 'nhãn' },
  { noun: 'con tem', unit: 'con' },
  { noun: 'quả bóng bay', unit: 'quả' },
  { noun: 'ngôi sao giấy', unit: 'ngôi sao' },
  { noun: 'quyển truyện', unit: 'quyển' },
  { noun: 'chiếc lá vàng', unit: 'chiếc' },
  { noun: 'vỏ ốc', unit: 'vỏ ốc' },
  { noun: 'chiếc thuyền giấy', unit: 'chiếc' },
];
const GIVERS = ['Mẹ', 'Bố', 'Bà', 'Ông', 'Cô giáo', 'Chị', 'Anh', 'Bác'];

// Hai loại đồ vật cùng chỗ – dùng cho bẫy "dữ kiện thừa"
const PAIRS = [
  { place: 'Trong rổ', a: 'quả cam', b: 'quả xoài', add: 'Mẹ bỏ thêm vào rổ', take: 'Mẹ lấy ra' },
  { place: 'Trong vườn', a: 'cây bưởi', b: 'cây nhãn', add: 'Bác nông dân trồng thêm', take: 'Bác nông dân bứng đi' },
  { place: 'Trong lọ', a: 'bông hoa hồng', b: 'bông hoa cúc', add: 'Chị cắm thêm', take: 'Chị lấy ra' },
  { place: 'Trong hộp', a: 'viên bi xanh', b: 'viên bi đỏ', add: 'Nam bỏ thêm vào hộp', take: 'Nam lấy ra' },
  { place: 'Trong sân', a: 'con gà', b: 'con vịt', add: 'Bà thả thêm vào sân', take: 'Bà nhốt vào chuồng' },
  { place: 'Trên giá sách', a: 'quyển truyện', b: 'quyển vở', add: 'Lan xếp thêm lên giá', take: 'Lan lấy xuống' },
  { place: 'Trong bể', a: 'con cá vàng', b: 'con cá cờ', add: 'Bố thả thêm', take: 'Bố vớt ra' },
];

/* ---------- Sinh cặp số theo mức độ ---------- */
function addPair(level) {
  for (;;) {
    if (level === 1) {
      const a = randInt(2, 15);
      const b = randInt(1, 9);
      if (a + b <= 20 && (a % 10) + b < 10) return [a, b];
    } else {
      const a = randInt(10, 80);
      const b = randInt(3, 50);
      if (a + b <= 100) return [a, b];
    }
  }
}

function subPair(level) {
  if (level === 1) {
    // ≤ 20, không nhớ: 9 − 4, 17 − 5
    if (chance(0.4)) {
      const a = randInt(4, 10);
      return [a, randInt(1, a - 1)];
    }
    const a = randInt(11, 19);
    return [a, randInt(1, a % 10)];
  }
  const a = randInt(20, 100);
  return [a, randInt(3, a - 5)];
}

const solve = (a, op, b, unit) => {
  const r = op === '+' ? a + b : a - b;
  return `Bài giải: ${a} ${op} ${b} = ${r} (${unit}). Đáp số: ${r} ${unit}.`;
};

/* =====================================================================
 * Mẫu bài toán một bước – mỗi mẫu trả về { text, op, a, b, unit, note? }
 * ===================================================================== */

function tplAddMore(level) {
  const [a, b] = addPair(level);
  const [A] = twoNames();
  const scenes = [
    () => {
      const t = pick(THINGS);
      const g = pick(GIVERS);
      return { text: `${A} có ${a} ${t.noun}. ${g} cho ${A} thêm ${b} ${t.noun}. Hỏi ${A} có tất cả bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({ text: `Tổ Một gấp được ${a} chiếc thuyền giấy, sau đó gấp thêm ${b} chiếc thuyền giấy nữa. Hỏi tổ Một gấp được tất cả bao nhiêu chiếc thuyền giấy?`, unit: 'chiếc thuyền giấy' }),
    () => ({ text: `Buổi sáng ${A} đọc được ${a} trang sách, buổi chiều ${A} đọc thêm ${b} trang nữa. Hỏi cả ngày ${A} đọc được bao nhiêu trang sách?`, unit: 'trang' }),
    () => ({ text: `Đàn vịt có ${a} con đang bơi dưới ao. Có thêm ${b} con vịt nữa xuống ao. Hỏi dưới ao có tất cả bao nhiêu con vịt?`, unit: 'con vịt' }),
  ];
  return { ...pick(scenes)(), op: '+', a, b };
}

function tplCombine(level) {
  const [a, b] = addPair(level);
  const scenes = [
    () => {
      const [A, B] = twoNames();
      const t = pick(THINGS);
      return { text: `${A} có ${a} ${t.noun}, ${B} có ${b} ${t.noun}. Hỏi cả hai bạn có bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({ text: `Lớp 2A có ${a} bạn nam và ${b} bạn nữ. Hỏi lớp 2A có tất cả bao nhiêu bạn?`, unit: 'bạn' }),
    () => ({ text: `Trong vườn có ${a} cây cam và ${b} cây bưởi. Hỏi trong vườn có tất cả bao nhiêu cây?`, unit: 'cây' }),
    () => ({ text: `Thư viện lớp em có ${a} quyển truyện tranh và ${b} quyển truyện cổ tích. Hỏi thư viện có tất cả bao nhiêu quyển truyện?`, unit: 'quyển truyện' }),
    () => ({ text: `Bến xe có ${a} chiếc xe khách và ${b} chiếc xe buýt. Hỏi bến xe có tất cả bao nhiêu chiếc xe?`, unit: 'chiếc xe' }),
  ];
  return { ...pick(scenes)(), op: '+', a, b };
}

function tplTakeAway(level) {
  const [a, b] = subPair(level);
  const scenes = [
    () => {
      const [A, B] = twoNames();
      const t = pick(THINGS);
      return { text: `${A} có ${a} ${t.noun}. ${A} cho ${B} ${b} ${t.noun}. Hỏi ${A} còn lại bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({ text: `Trên cành có ${a} con chim, sau đó ${b} con chim bay đi. Hỏi trên cành còn lại bao nhiêu con chim?`, unit: 'con chim' }),
    () => ({ text: `Đĩa có ${a} cái bánh. Cả nhà đã ăn ${b} cái bánh. Hỏi đĩa còn lại bao nhiêu cái bánh?`, unit: 'cái bánh' }),
    () => ({ text: `Thư viện có ${a} quyển truyện. Các bạn mượn đi ${b} quyển truyện. Hỏi thư viện còn lại bao nhiêu quyển truyện?`, unit: 'quyển truyện' }),
    () => ({ text: `Cửa hàng có ${a} quả bóng, đã bán ${b} quả bóng. Hỏi cửa hàng còn lại bao nhiêu quả bóng?`, unit: 'quả bóng' }),
    () => ({ text: `Một cuốn truyện có ${a} trang. Bé đã đọc được ${b} trang. Hỏi bé còn phải đọc bao nhiêu trang nữa?`, unit: 'trang' }),
  ];
  return { ...pick(scenes)(), op: MINUS, a, b };
}

function tplMoreThan() {
  const [a, b] = addPair(2);
  const scenes = [
    () => {
      const [A, B] = twoNames();
      const t = pick(THINGS);
      return { text: `${A} có ${a} ${t.noun}. ${B} có nhiều hơn ${A} ${b} ${t.noun}. Hỏi ${B} có bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({ text: `Lớp 2A trồng được ${a} cây. Lớp 2B trồng được nhiều hơn lớp 2A ${b} cây. Hỏi lớp 2B trồng được bao nhiêu cây?`, unit: 'cây' }),
    () => ({ text: `Cây bưởi có ${a} quả. Cây cam có nhiều hơn cây bưởi ${b} quả. Hỏi cây cam có bao nhiêu quả?`, unit: 'quả' }),
  ];
  return { ...pick(scenes)(), op: '+', a, b };
}

function tplLessThan() {
  const [a, b] = subPair(2);
  const scenes = [
    () => {
      const [A, B] = twoNames();
      const t = pick(THINGS);
      return { text: `${A} có ${a} ${t.noun}. ${B} có ít hơn ${A} ${b} ${t.noun}. Hỏi ${B} có bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({ text: `Tổ Một trồng được ${a} cây. Tổ Hai trồng được ít hơn tổ Một ${b} cây. Hỏi tổ Hai trồng được bao nhiêu cây?`, unit: 'cây' }),
    () => ({ text: `Đàn gà có ${a} con. Đàn vịt có ít hơn đàn gà ${b} con. Hỏi đàn vịt có bao nhiêu con?`, unit: 'con' }),
  ];
  return { ...pick(scenes)(), op: MINUS, a, b };
}

function tplDifference() {
  const [x, y] = subPair(2); // x > y
  const b = x - y;
  const more = chance(0.5);
  const scenes = [
    () => {
      const [A, B] = twoNames();
      const t = pick(THINGS);
      return more
        ? { text: `${A} có ${x} ${t.noun}, ${B} có ${b} ${t.noun}. Hỏi ${A} có nhiều hơn ${B} bao nhiêu ${t.noun}?`, unit: t.noun }
        : { text: `${A} có ${x} ${t.noun}, ${B} có ${b} ${t.noun}. Hỏi ${B} có ít hơn ${A} bao nhiêu ${t.noun}?`, unit: t.noun };
    },
    () => ({
      text: more
        ? `Lớp 2A có ${x} bạn, lớp 2B có ${b} bạn. Hỏi lớp 2A nhiều hơn lớp 2B bao nhiêu bạn?`
        : `Lớp 2A có ${x} bạn, lớp 2B có ${b} bạn. Hỏi lớp 2B ít hơn lớp 2A bao nhiêu bạn?`,
      unit: 'bạn',
    }),
  ];
  return { ...pick(scenes)(), op: MINUS, a: x, b };
}

/**
 * BẪY TỪ KHOÁ: đề có chữ "nhiều hơn" nhưng phải làm phép trừ (và ngược lại),
 * vì người được hỏi là người có ÍT hơn.
 */
function tplReverseCompare(level) {
  const [A, B] = twoNames();
  const t = pick(THINGS);
  if (chance(0.5)) {
    // A có a, A nhiều hơn B k → B = a − k
    const [a, k] = subPair(level === 3 ? 2 : level);
    return {
      text: `${A} có ${a} ${t.noun}. ${A} có nhiều hơn ${B} ${k} ${t.noun}. Hỏi ${B} có bao nhiêu ${t.noun}?`,
      op: MINUS, a, b: k, unit: t.noun,
      note: `Chú ý: ${A} nhiều hơn ${B}, tức là ${B} ít hơn ${A} ${k} ${t.unit}, nên phải làm phép trừ.`,
    };
  }
  // A có a, A ít hơn B k → B = a + k
  const [a, k] = addPair(level === 3 ? 2 : level);
  return {
    text: `${A} có ${a} ${t.noun}. ${A} có ít hơn ${B} ${k} ${t.noun}. Hỏi ${B} có bao nhiêu ${t.noun}?`,
    op: '+', a, b: k, unit: t.noun,
    note: `Chú ý: ${A} ít hơn ${B}, tức là ${B} nhiều hơn ${A} ${k} ${t.unit}, nên phải làm phép cộng.`,
  };
}

/** BẪY DỮ KIỆN THỪA: đề cho thêm số của loại đồ vật khác, câu hỏi chỉ hỏi một loại. */
function tplExtraInfo(level) {
  const p = pick(PAIRS);
  const extra = level === 1 ? randInt(2, 9) : randInt(5, 40);
  if (chance(0.5)) {
    const [a, c] = addPair(level);
    return {
      text: `${p.place} có ${a} ${p.a} và ${extra} ${p.b}. ${p.add} ${c} ${p.a}. Hỏi ${p.place.toLowerCase()} có tất cả bao nhiêu ${p.a}?`,
      op: '+', a, b: c, unit: p.a,
      note: `Chú ý: câu hỏi chỉ hỏi số ${p.a}, không cần cộng ${extra} ${p.b}.`,
    };
  }
  const [a, c] = subPair(level);
  return {
    text: `${p.place} có ${a} ${p.a} và ${extra} ${p.b}. ${p.take} ${c} ${p.a}. Hỏi ${p.place.toLowerCase()} còn lại bao nhiêu ${p.a}?`,
    op: MINUS, a, b: c, unit: p.a,
    note: `Chú ý: câu hỏi chỉ hỏi số ${p.a}, số ${p.b} không thay đổi và không cần dùng.`,
  };
}

/** BẪY "LÚC ĐẦU": đề nói "cho đi / bán đi" nhưng phải làm phép cộng, nói "thêm" nhưng phải trừ. */
function tplOriginal(level) {
  const [A, B] = twoNames();
  const t = pick(THINGS);
  if (chance(0.6)) {
    const [r, b] = addPair(level); // lúc đầu = còn lại + đã cho
    const scenes = [
      () => ({ text: `${A} cho ${B} ${b} ${t.noun}, ${A} còn lại ${r} ${t.noun}. Hỏi lúc đầu ${A} có bao nhiêu ${t.noun}?`, unit: t.noun }),
      () => ({ text: `Đến bến, có ${b} người xuống xe buýt. Trên xe còn lại ${r} người. Hỏi lúc đầu trên xe có bao nhiêu người?`, unit: 'người' }),
      () => ({ text: `Cửa hàng đã bán ${b} quả dưa, còn lại ${r} quả dưa. Hỏi lúc đầu cửa hàng có bao nhiêu quả dưa?`, unit: 'quả dưa' }),
    ];
    return {
      ...pick(scenes)(), op: '+', a: r, b,
      note: 'Chú ý: tìm số lúc đầu thì lấy số còn lại cộng với số đã bớt đi.',
    };
  }
  const [s, b] = subPair(level); // lúc đầu = tất cả − số thêm
  const g = pick(GIVERS);
  const scenes = [
    () => ({ text: `${g} cho ${A} thêm ${b} ${t.noun} thì ${A} có tất cả ${s} ${t.noun}. Hỏi lúc đầu ${A} có bao nhiêu ${t.noun}?`, unit: t.noun }),
    () => ({ text: `Có thêm ${b} bạn ra sân tập thể dục thì trên sân có tất cả ${s} bạn. Hỏi lúc đầu trên sân có bao nhiêu bạn?`, unit: 'bạn' }),
  ];
  return {
    ...pick(scenes)(), op: MINUS, a: s, b,
    note: 'Chú ý: đề có chữ "thêm" nhưng hỏi số lúc đầu, nên lấy số lúc sau trừ đi số thêm vào.',
  };
}

/** BẪY "NẾU THÊM … THÌ BẰNG": phải làm phép trừ. */
function tplIfMore() {
  const [A, B] = twoNames();
  const t = pick(THINGS);
  const [m, k] = subPair(2);
  return {
    text: `${B} có ${m} ${t.noun}. Nếu ${A} có thêm ${k} ${t.noun} thì ${A} có bằng ${B}. Hỏi ${A} có bao nhiêu ${t.noun}?`,
    op: MINUS, a: m, b: k, unit: t.noun,
    note: `Chú ý: ${A} còn thiếu ${k} ${t.unit} mới bằng ${B}, tức là ${A} ít hơn ${B} ${k} ${t.unit}.`,
  };
}

/* ---------- Chuyển mẫu một bước → câu hỏi ---------- */

function toQuestion(p) {
  const ans = p.op === '+' ? p.a + p.b : p.a - p.b;
  return q({
    type: 'input',
    text: p.text,
    answer: ans,
    explain: `${p.note ? p.note + ' ' : ''}${solve(p.a, p.op, p.b, p.unit)}`,
  });
}

/** Dạng trắc nghiệm: chọn phép tính đúng. */
function chooseOperation(p) {
  const ans = p.op === '+' ? p.a + p.b : p.a - p.b;
  const right = `${p.a} ${p.op} ${p.b} = ${ans}`;
  const wrongs = [];
  // Ưu tiên nhầm phép tính (cộng ↔ trừ) – đúng cái bẫy của đề, sau đó là tính sai lệch 1 hoặc 10
  if (p.op === '+' && p.a > p.b) wrongs.push(`${p.a} ${MINUS} ${p.b} = ${p.a - p.b}`);
  if (p.op !== '+' && p.a + p.b <= 100) wrongs.push(`${p.a} + ${p.b} = ${p.a + p.b}`);
  const near = [ans + 1, ans - 1, ans + 10, ans - 10].filter((v) => v >= 0 && v <= 100);
  for (const v of shuffle(near)) wrongs.push(`${p.a} ${p.op} ${p.b} = ${v}`);
  return q({
    type: 'choice',
    text: `${p.text} Chọn phép tính đúng:`,
    choices: textChoices(right, wrongs, 3),
    answer: right,
    explain: `${p.note ? p.note + ' ' : ''}Phép tính đúng: ${right} (${p.unit}). Đáp số: ${ans} ${p.unit}.`,
  });
}

/** Bạn Nam mắc bẫy (làm ngược phép tính) hoặc giải đúng – bé nhận xét Đúng/Sai. */
function namSolves(make) {
  const p = make();
  const ans = p.op === '+' ? p.a + p.b : p.a - p.b;
  const wrongOp = p.op === '+' ? MINUS : '+';
  const wrongAns = wrongOp === '+' ? p.a + p.b : p.a - p.b;
  const useWrong = chance(0.5) && wrongAns >= 0 && wrongAns <= 100;
  const shown = useWrong ? `${p.a} ${wrongOp} ${p.b} = ${wrongAns}` : `${p.a} ${p.op} ${p.b} = ${ans}`;
  return q({
    type: 'truefalse',
    text: `${p.text} Bạn Nam giải: ${shown} (${p.unit}). Bạn Nam giải đúng hay sai?`,
    choices: TF_CHOICES,
    answer: useWrong ? 'Sai' : 'Đúng',
    explain: `${p.note ? p.note + ' ' : ''}${solve(p.a, p.op, p.b, p.unit)}`,
  });
}

/* =====================================================================
 * Câu đố nhiều bước / tư duy – tự tạo câu hỏi
 * ===================================================================== */

/** Bay đi rồi bay đến, xuống xe rồi lên xe: cộng, trừ liên tiếp. */
function comeAndGo(level) {
  const top = level === 1 ? 20 : 100;
  for (;;) {
    const a = level === 1 ? randInt(6, 20) : randInt(20, 90);
    const b = level === 1 ? randInt(1, 6) : randInt(3, 25);
    const c = chance(0.25) ? b : level === 1 ? randInt(1, 6) : randInt(3, 25); // bay đi bao nhiêu, bay đến bấy nhiêu
    const r = a - b + c;
    if (a - b < 1 || r > top) continue;
    const scenes = [
      [`Trên cành có ${a} con chim. Có ${b} con bay đi, sau đó ${c} con khác bay đến đậu trên cành. Hỏi trên cành có bao nhiêu con chim?`, 'con chim'],
      [`Xe buýt chở ${a} hành khách. Đến bến, ${b} người xuống xe và ${c} người lên xe. Hỏi trên xe có bao nhiêu hành khách?`, 'hành khách'],
      [`Bể có ${a} con cá. Bố vớt ra ${b} con cá rồi thả vào ${c} con cá khác. Hỏi bể có bao nhiêu con cá?`, 'con cá'],
    ];
    const [text, unit] = pick(scenes);
    const same = b === c ? ` Bớt đi ${b} rồi thêm ${c} thì số ${unit} không đổi.` : '';
    return q({
      type: 'input',
      text,
      answer: r,
      explain: `Tính lần lượt: ${a} − ${b} + ${c} = ${r} (${unit}).${same} Đáp số: ${r} ${unit}.`,
    });
  }
}

/** "Chục": 1 chục = 10. */
function tens(level) {
  const n = level === 1 ? 1 : randInt(2, 9);
  const total = n * 10;
  const [thing, unit] = pick([['quả trứng', 'quả trứng'], ['cái bút chì', 'cái bút chì'], ['quả cam', 'quả cam'], ['cái bát', 'cái bát']]);
  if (chance(0.5)) {
    const k = randInt(1, 9);
    return q({
      type: 'input',
      text: `Mẹ mua ${n} chục ${thing}, mẹ đã dùng hết ${k} ${thing}. Hỏi mẹ còn lại bao nhiêu ${thing}?`,
      answer: total - k,
      explain: `Chú ý: 1 chục là 10, nên ${n} chục là ${total}. Bài giải: ${total} − ${k} = ${total - k} (${unit}). Đáp số: ${total - k} ${unit}.`,
    });
  }
  const k = randInt(1, 9);
  return q({
    type: 'input',
    text: `Bác Ba có ${n} chục ${thing} và thêm ${k} ${thing} lẻ. Hỏi bác Ba có tất cả bao nhiêu ${thing}?`,
    answer: total + k,
    explain: `Chú ý: 1 chục là 10, nên ${n} chục là ${total}. Bài giải: ${total} + ${k} = ${total + k} (${unit}). Đáp số: ${total + k} ${unit}.`,
  });
}

/** Khoảng cách tuổi không đổi theo thời gian. */
function ageGap() {
  const [kid, older] = pick([['em', 'anh'], ['em', 'chị'], ['con', 'mẹ'], ['con', 'bố'], ['cháu', 'bà']]);
  const young = randInt(5, 10);
  const gap = older === 'anh' || older === 'chị' ? randInt(2, 8) : older === 'bà' ? randInt(50, 60) : randInt(22, 35);
  const years = randInt(2, 9);
  const old = young + gap;
  if (chance(0.5)) {
    return q({
      type: 'input',
      text: `Năm nay ${kid} ${young} tuổi, ${older} hơn ${kid} ${gap} tuổi. Hỏi ${years} năm nữa ${older} hơn ${kid} bao nhiêu tuổi?`,
      answer: gap,
      explain: `Chú ý: mỗi năm cả hai người đều thêm 1 tuổi, nên ${older} luôn hơn ${kid} ${gap} tuổi. Đáp số: ${gap} tuổi.`,
    });
  }
  return q({
    type: 'input',
    text: `Năm nay ${older} ${old} tuổi, ${kid} ${young} tuổi. Hỏi ${years} năm nữa ${older} hơn ${kid} bao nhiêu tuổi?`,
    answer: gap,
    explain: `Chú ý: hai người cùng thêm ${years} tuổi nên số tuổi hơn kém không đổi. Bài giải: ${old} − ${young} = ${gap} (tuổi). Đáp số: ${gap} tuổi.`,
  });
}

/** Đếm vị trí trong hàng: bạn đứng giữa được đếm hai lần. */
function rowPosition() {
  const name = pick(NAMES);
  const x = randInt(2, 9);
  const y = randInt(2, 9);
  if (chance(0.6)) {
    const n = x + y - 1;
    return q({
      type: 'input',
      text: `Các bạn xếp thành một hàng dọc. ${name} đứng thứ ${x} tính từ đầu hàng và đứng thứ ${y} tính từ cuối hàng. Hỏi hàng có bao nhiêu bạn?`,
      answer: n,
      explain: `Chú ý: ${name} được đếm hai lần (cả khi đếm từ đầu và từ cuối), nên phải bớt đi 1. Bài giải: ${x} + ${y} − 1 = ${n} (bạn). Đáp số: ${n} bạn.`,
    });
  }
  const n = x + y;
  return q({
    type: 'input',
    text: `Các bạn xếp thành một hàng dọc. ${name} đứng thứ ${x} tính từ đầu hàng. Đứng sau ${name} còn ${y} bạn nữa. Hỏi hàng có bao nhiêu bạn?`,
    answer: n,
    explain: `Chú ý: lần này ${name} chỉ được đếm một lần. Từ đầu hàng đến ${name} có ${x} bạn (tính cả ${name}), sau ${name} có ${y} bạn. Bài giải: ${x} + ${y} = ${n} (bạn). Đáp số: ${n} bạn.`,
  });
}

/** Cắt, cưa, leo cầu thang: số lần ít hơn số đoạn / số tầng 1. */
function cutsAndFloors() {
  const n = randInt(3, 10);
  const scenes = [
    [`Bố cưa một khúc gỗ thành ${n} đoạn. Hỏi bố phải cưa mấy lần?`, 'lần', `Cưa 1 lần được 2 đoạn, cưa 2 lần được 3 đoạn… Số lần cưa ít hơn số đoạn 1.`],
    [`Mẹ cắt một sợi dây thành ${n} đoạn. Hỏi mẹ phải cắt mấy lần?`, 'lần', `Cắt 1 lần được 2 đoạn, cắt 2 lần được 3 đoạn… Số lần cắt ít hơn số đoạn 1.`],
    [`Toà nhà có ${n} tầng. Từ tầng 1 lên tầng ${n}, bé phải leo qua mấy đoạn cầu thang?`, 'đoạn cầu thang', `Từ tầng 1 lên tầng 2 là 1 đoạn cầu thang, lên tầng 3 là 2 đoạn… Ta đứng sẵn ở tầng 1 nên số đoạn ít hơn số tầng 1.`],
  ];
  const [text, unit, why] = pick(scenes);
  return q({
    type: 'input',
    text,
    answer: n - 1,
    explain: `Chú ý: ${why} Bài giải: ${n} − 1 = ${n - 1} (${unit}). Đáp số: ${n - 1} ${unit}.`,
  });
}

/** Cho nhau thì bằng nhau: số hơn kém gấp đôi số cho. */
function giveToEqual() {
  const [A, B] = twoNames();
  const t = pick(THINGS);
  const k = randInt(2, 9);
  return q({
    type: 'input',
    text: `${A} có nhiều ${t.noun} hơn ${B}. Nếu ${A} cho ${B} ${k} ${t.noun} thì số ${t.noun} của hai bạn bằng nhau. Hỏi ${A} có nhiều hơn ${B} bao nhiêu ${t.noun}?`,
    answer: 2 * k,
    explain: `Chú ý: khi ${A} cho đi ${k} ${t.unit} thì ${A} bớt ${k}, còn ${B} lại được thêm ${k}. Vậy lúc đầu ${A} hơn ${B}: ${k} + ${k} = ${2 * k} (${t.unit}). Đáp số: ${2 * k} ${t.noun}.`,
  });
}

/** So sánh bắc cầu với số: An hơn Bình, Bình hơn Chi → An hơn Chi bao nhiêu? */
function chainCompare() {
  const [A, B, C] = sample(NAMES, 3);
  const x = randInt(2, 15);
  const y = randInt(2, 15);
  const kind = pick(['bi', 'cao', 'mixed']);
  if (kind === 'bi') {
    return q({
      type: 'input',
      text: `${A} có nhiều hơn ${B} ${x} viên bi. ${B} có nhiều hơn ${C} ${y} viên bi. Hỏi ${A} có nhiều hơn ${C} bao nhiêu viên bi?`,
      answer: x + y,
      explain: `${A} hơn ${B} ${x} viên, ${B} lại hơn ${C} ${y} viên, nên ${A} hơn ${C}: ${x} + ${y} = ${x + y} (viên bi). Đáp số: ${x + y} viên bi.`,
    });
  }
  if (kind === 'cao') {
    return q({
      type: 'input',
      text: `${A} cao hơn ${B} ${x} cm. ${B} cao hơn ${C} ${y} cm. Hỏi ${A} cao hơn ${C} bao nhiêu xăng-ti-mét?`,
      answer: x + y,
      explain: `${A} cao hơn ${B} ${x} cm, ${B} lại cao hơn ${C} ${y} cm, nên ${A} cao hơn ${C}: ${x} + ${y} = ${x + y} (cm). Đáp số: ${x + y} cm.`,
    });
  }
  // Cả A và C đều nhiều hơn B → A hơn C = x − y
  const [big, small] = x === y ? [x + 3, y] : [Math.max(x, y), Math.min(x, y)];
  return q({
    type: 'input',
    text: `${A} có nhiều hơn ${B} ${big} viên bi. ${C} có nhiều hơn ${B} ${small} viên bi. Hỏi ${A} có nhiều hơn ${C} bao nhiêu viên bi?`,
    answer: big - small,
    explain: `Chú ý: cả ${A} và ${C} đều so với ${B}. ${A} hơn ${B} ${big} viên, ${C} hơn ${B} ${small} viên, nên ${A} hơn ${C}: ${big} − ${small} = ${big - small} (viên bi). Đáp số: ${big - small} viên bi.`,
  });
}

/** Ai cao nhất / thấp nhất / nặng nhất…: suy luận thứ tự từ hai câu so sánh. */
function orderLogic() {
  const names = sample(NAMES, 3); // names[0] > names[1] > names[2] theo tính chất
  const [more, less, most, least] = pick([
    ['cao hơn', 'thấp hơn', 'cao nhất', 'thấp nhất'],
    ['nặng hơn', 'nhẹ hơn', 'nặng nhất', 'nhẹ nhất'],
    ['chạy nhanh hơn', 'chạy chậm hơn', 'chạy nhanh nhất', 'chạy chậm nhất'],
    ['nhiều tuổi hơn', 'ít tuổi hơn', 'nhiều tuổi nhất', 'ít tuổi nhất'],
  ]);
  // Hai câu: so sánh (0,1) và (1,2), mỗi câu ngẫu nhiên viết theo chiều "hơn" hoặc "kém"
  const say = (hi, lo) => (chance(0.5) ? `${names[hi]} ${more} ${names[lo]}.` : `${names[lo]} ${less} ${names[hi]}.`);
  const facts = shuffle([say(0, 1), say(1, 2)]).join(' ');
  const askTop = chance(0.5);
  const answer = askTop ? names[0] : names[2];
  return q({
    type: 'choice',
    text: `${facts} Hỏi bạn nào ${askTop ? most : least}?`,
    choices: shuffle([...names]),
    answer,
    explain: `Xếp theo thứ tự: ${names[0]} ${more} ${names[1]}, ${names[1]} ${more} ${names[2]}. Vậy ${answer} ${askTop ? most : least}.`,
  });
}

/** Hai bước: tìm số của bạn thứ hai rồi tính cả hai. */
function twoStepBoth() {
  const [A, B] = twoNames();
  const t = pick(THINGS);
  for (;;) {
    const a = randInt(5, 40);
    const k = randInt(2, 15);
    const more = chance(0.5);
    const b = more ? a + k : a - k;
    if (b < 2 || a + b > 100) continue;
    const total = a + b;
    return q({
      type: 'input',
      text: `${A} có ${a} ${t.noun}. ${B} có ${more ? 'nhiều' : 'ít'} hơn ${A} ${k} ${t.noun}. Hỏi cả hai bạn có bao nhiêu ${t.noun}?`,
      answer: total,
      explain: `Chú ý: câu hỏi hỏi cả hai bạn, nên phải làm hai bước. Số ${t.noun} của ${B}: ${a} ${more ? '+' : '−'} ${k} = ${b}. Cả hai bạn: ${a} + ${b} = ${total} (${t.unit}). Đáp số: ${total} ${t.noun}.`,
    });
  }
}

const LEVELS = {
  1: [
    () => toQuestion(tplAddMore(1)),
    () => toQuestion(tplCombine(1)),
    () => toQuestion(tplTakeAway(1)),
    () => chooseOperation(pick([tplAddMore, tplTakeAway, tplCombine])(1)),
    // Câu đố, bẫy vừa sức
    () => toQuestion(tplExtraInfo(1)),
    () => comeAndGo(1),
    [0.5, () => tens(1)],
  ],
  2: [
    () => toQuestion(tplAddMore(2)),
    () => toQuestion(tplCombine(2)),
    () => toQuestion(tplTakeAway(2)),
    () => chooseOperation(pick([tplAddMore, tplTakeAway, tplCombine])(2)),
    // Câu đố, bẫy
    [1.5, () => toQuestion(tplReverseCompare(2))],
    () => toQuestion(tplExtraInfo(2)),
    [1.5, () => toQuestion(tplOriginal(2))],
    () => comeAndGo(2),
    () => tens(2),
    () => namSolves(() => pick([tplReverseCompare, tplOriginal])(2)),
  ],
  3: [
    () => toQuestion(tplMoreThan()),
    () => toQuestion(tplLessThan()),
    () => toQuestion(tplDifference()),
    () => chooseOperation(pick([tplMoreThan, tplLessThan, tplDifference, tplReverseCompare])(3)),
    // Câu đố, bẫy
    [1.5, () => toQuestion(tplReverseCompare(3))],
    () => toQuestion(tplIfMore()),
    () => toQuestion(tplOriginal(2)),
    () => namSolves(() => pick([tplReverseCompare, tplOriginal, tplIfMore])(2)),
    ageGap,
    rowPosition,
    cutsAndFloors,
    giveToEqual,
    chainCompare,
    orderLogic,
    twoStepBoth,
  ],
};

export default {
  id: 'loi-van',
  order: 4,
  semester: 1,
  max: 100,
  name: 'Toán có lời văn',
  icon: '📖',
  color: '#db2777',
  generate(level) {
    return pickForm(LEVELS[level])();
  },
};
