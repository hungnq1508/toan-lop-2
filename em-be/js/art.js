/**
 * Trang "Hành trình của em" – hình minh hoạ tự vẽ bằng SVG (không cần mạng, không vướng bản quyền).
 * Phong cách hoạt hình dễ thương, KHÔNG vẽ giống thật.
 *   baby(stage, opts)  6 dáng em bé trong vòng tròn "bụng mẹ" (mục 4.3 tài liệu yêu cầu)
 *   road(...)          con đường 40 tuần
 *   lengthArt(...)     thước kẻ (≤ 20 cm) hoặc thanh so sánh
 *   giftBox()          hộp quà
 */

let uid = 0;
const SKIN = '#fdd9bf';
const SKIN_LINE = '#e9a47f';
const INK = '#5b3a29';
const CHEEK = '#fb7185';

const limb = (d, w) =>
  `<path d="${d}" fill="none" stroke="${SKIN_LINE}" stroke-width="${w + 4}" stroke-linecap="round"/>` +
  `<path d="${d}" fill="none" stroke="${SKIN}" stroke-width="${w}" stroke-linecap="round"/>`;

const blob = (shape) => shape.replace('/>', ` fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>`);

/** Mặt (luôn đứng thẳng): mắt nhắm cười, má hồng, miệng. */
function face(x, y, r, { suck = false } = {}) {
  const e = r * 0.36;
  const ey = y - r * 0.08;
  const w = r * 0.22;
  const eye = (cx) => `<path d="M${cx - w} ${ey} q${w} ${w * 0.9} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="${Math.max(2, r * 0.09)}" stroke-linecap="round"/>`;
  const mouth = suck
    ? `<ellipse cx="${x}" cy="${y + r * 0.42}" rx="${r * 0.1}" ry="${r * 0.08}" fill="${INK}"/>`
    : `<path d="M${x - r * 0.16} ${y + r * 0.36} q${r * 0.16} ${r * 0.18} ${r * 0.32} 0" fill="none" stroke="${INK}" stroke-width="${Math.max(2, r * 0.08)}" stroke-linecap="round"/>`;
  return (
    eye(x - e) +
    eye(x + e) +
    `<circle cx="${x - r * 0.58}" cy="${y + r * 0.22}" r="${r * 0.17}" fill="${CHEEK}" opacity=".45"/>` +
    `<circle cx="${x + r * 0.58}" cy="${y + r * 0.22}" r="${r * 0.17}" fill="${CHEEK}" opacity=".45"/>` +
    mouth
  );
}

/** Một lọn tóc xoăn nhỏ trên đỉnh đầu. */
const hair = (x, y) =>
  `<path d="M${x - 2} ${y + 3} c-2 -8 4 -13 10 -10 c4 2 3 8 -2 8 c-3 0 -4 -3 -2 -5" fill="none" stroke="#8b5a3c" stroke-width="3.5" stroke-linecap="round"/>`;

const sparkle = (x, y, s, color = '#fbbf24') =>
  `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${color}"/>`;

/** Mũ sinh nhật + bóng bay (cho mốc sinh nhật con). */
function partyHat(x, y) {
  return (
    `<path d="M${x - 16} ${y + 4} L${x + 14} ${y} L${x - 4} ${y - 34} Z" fill="#a78bfa" stroke="#7c3aed" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M${x - 11} ${y - 6} L${x + 9} ${y - 9} M${x - 7} ${y - 17} L${x + 5} ${y - 19}" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>` +
    `<circle cx="${x - 4}" cy="${y - 36}" r="6" fill="#f472b6"/>`
  );
}
function balloon(x, y, hx, hy, color = '#f87171') {
  return (
    `<path d="M${x} ${y + 17} Q${(x + hx) / 2 + 10} ${(y + hy) / 2} ${hx} ${hy}" fill="none" stroke="#94a3b8" stroke-width="1.5"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="13" ry="16" fill="${color}"/>` +
    `<ellipse cx="${x - 4}" cy="${y - 6}" rx="3" ry="5" fill="#fff" opacity=".6"/>` +
    `<path d="M${x - 3} ${y + 18} L${x + 3} ${y + 18} L${x} ${y + 14}Z" fill="${color}"/>`
  );
}

/** Em bé dáng 3–6, toạ độ quanh (0,0). */
function babyBody(stage, { hat = false } = {}) {
  if (stage === 3) {
    // Em bé tí hon: đầu to, tay chân ngắn
    return (
      limb('M18 40 q10 6 16 -2', 9) +
      blob('<ellipse cx="12" cy="24" rx="22" ry="24"/>') +
      limb('M-2 18 q-10 2 -14 -6', 8) +
      blob('<circle cx="-4" cy="-18" r="32"/>') +
      blob('<circle cx="24" cy="-16" r="6"/>') +
      face(-6, -16, 32)
    );
  }
  if (stage === 4) {
    // Có tay chân rõ, đang vẫy tay
    return (
      limb('M12 44 Q26 58 38 46', 12) +
      `<ellipse cx="41" cy="44" rx="8" ry="6" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>` +
      blob('<ellipse cx="8" cy="18" rx="26" ry="31"/>') +
      limb('M-12 6 Q-34 2 -40 -18', 10) +
      `<circle cx="-41" cy="-21" r="8" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>` +
      blob('<circle cx="-4" cy="-28" r="28"/>') +
      blob('<circle cx="22" cy="-26" r="6"/>') +
      face(-6, -27, 28)
    );
  }
  if (stage === 5) {
    // Cuộn tròn mút tay, có tóc
    const head = { x: -6, y: -26, r: 27 };
    return (
      limb('M0 46 Q30 62 40 36', 13) +
      `<circle cx="41" cy="32" r="9" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>` +
      blob('<ellipse cx="10" cy="18" rx="29" ry="32"/>') +
      blob(`<circle cx="${head.x}" cy="${head.y}" r="${head.r}"/>`) +
      blob('<circle cx="20" cy="-24" r="6"/>') +
      hair(head.x, head.y - head.r + 2) +
      face(head.x, head.y, head.r, { suck: !hat }) +
      (hat
        ? limb('M-8 8 Q-30 4 -40 -14', 10) + `<circle cx="-41" cy="-17" r="8" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>`
        : limb('M-6 6 Q-24 6 -14 -8', 10) + `<circle cx="-12" cy="-10" r="7.5" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>`) +
      (hat ? partyHat(head.x, head.y - head.r + 4) + balloon(-56, -60, -42, -20) : '')
    );
  }
  // stage 6: đầu quay xuống dưới, mặt vẫn vẽ đứng thẳng cho dễ thương
  return (
    limb('M-12 -40 Q-2 -66 24 -52', 13) +
    `<circle cx="27" cy="-53" r="9" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>` +
    blob('<ellipse cx="4" cy="-12" rx="30" ry="33"/>') +
    limb('M-16 6 Q-30 22 -14 28', 10) +
    limb('M22 4 Q34 22 18 30', 10) +
    blob('<circle cx="0" cy="36" r="28"/>') +
    face(0, 34, 28)
  );
}

/**
 * Em bé trong vòng tròn bụng mẹ.
 * @param {number} stage 1–6
 * @param {{scale?:number, hat?:boolean, label?:string}} opts scale 0..1 = vị trí của tuần trong dáng (em to dần)
 */
export function baby(stage, { scale = 1, hat = false, label = 'Hình em bé' } = {}) {
  const id = `womb${++uid}`;
  const s = 0.78 + 0.22 * Math.max(0, Math.min(1, scale));
  let inner;
  if (stage === 1) {
    const r = 10 + 10 * s;
    inner =
      `<circle cx="100" cy="100" r="${r * 2.2}" fill="#fef3c7" opacity=".7" class="glow"/>` +
      `<circle cx="100" cy="100" r="${r}" fill="#fcd34d"/>` +
      `<circle cx="96" cy="96" r="${r * 0.35}" fill="#fff7d6"/>` +
      sparkle(60, 62, 9) + sparkle(142, 72, 7, '#f9a8d4') + sparkle(136, 140, 10) + sparkle(58, 132, 6, '#f9a8d4');
  } else if (stage === 2) {
    const k = 0.8 + 0.3 * s;
    inner =
      `<g transform="translate(100 104) scale(${k})">` +
      `<ellipse cx="6" cy="10" rx="34" ry="26" fill="#fdba74" stroke="#f59e0b" stroke-width="2.5" transform="rotate(-18)"/>` +
      `<circle cx="-18" cy="-16" r="22" fill="#fdba74" stroke="#f59e0b" stroke-width="2.5"/>` +
      `<path class="beat" d="M8 10 c-6 -8 -18 -2 -10 8 l10 9 l10 -9 c8 -10 -4 -16 -10 -8z" fill="#f43f5e"/>` +
      face(-18, -16, 22) +
      `</g>` +
      sparkle(52, 58, 7) + sparkle(150, 66, 8, '#f9a8d4') + sparkle(146, 146, 6);
  } else {
    inner = `<g transform="translate(100 102) scale(${s})">${babyBody(stage, { hat })}</g>`;
  }
  return (
    `<svg viewBox="0 0 200 200" class="art-baby" role="img" aria-label="${label}">` +
    `<defs><radialGradient id="${id}" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#fff7f9"/><stop offset="1" stop-color="#fbcfe8"/></radialGradient></defs>` +
    `<circle cx="100" cy="100" r="95" fill="url(#${id})" stroke="#f9a8d4" stroke-width="4"/>` +
    inner +
    `</svg>`
  );
}

/**
 * Con đường 40 tuần: 3 đoạn màu theo giai đoạn, em bé ở tuần hiện tại, bóng bay ở sinh nhật con, cờ ở ngày dự sinh.
 * @param {number} week  tuần thai hiện tại (có thể lẻ, ví dụ 11.4)
 * @param {number|null} bdayWeek tuần thai ở ngày sinh nhật con
 */
export function road(week, bdayWeek = null) {
  const x = (w) => 34 + ((Math.max(2, Math.min(40, w)) - 2) / 38) * 532;
  const seg = (a, b, c) => `<rect x="${x(a)}" y="58" width="${x(b) - x(a)}" height="26" fill="${c}"/>`;
  let s = `<svg viewBox="0 0 600 112" class="art-road" role="img" aria-label="Con đường 40 tuần, em đang ở tuần ${Math.floor(week)}">`;
  s += `<clipPath id="roadclip"><rect x="${x(2)}" y="58" width="${x(40) - x(2)}" height="26" rx="13"/></clipPath>`;
  s += `<g clip-path="url(#roadclip)">${seg(2, 14, '#6ee7b7')}${seg(14, 28, '#fcd34d')}${seg(28, 40, '#f9a8d4')}</g>`;
  s += `<line x1="${x(2) + 14}" y1="71" x2="${x(40) - 14}" y2="71" stroke="#fff" stroke-width="3" stroke-dasharray="10 10"/>`;
  s += `<text x="${x(2)}" y="108" class="road-num" text-anchor="middle">🌱</text>`;
  s += `<text x="${x(40)}" y="50" class="road-emo" text-anchor="middle">🏁</text>`;
  s += `<text x="${x(20)}" y="108" class="road-num" text-anchor="middle">Nửa đường</text>`;
  if (bdayWeek != null) s += `<text x="${x(bdayWeek)}" y="50" class="road-emo" text-anchor="middle">🎈</text><text x="${x(bdayWeek)}" y="108" class="road-num" text-anchor="middle">🎂</text>`;
  s += `<g class="road-me" transform="translate(${x(week)} 71)"><circle r="21" fill="#fff" stroke="#f472b6" stroke-width="4"/><text y="9" text-anchor="middle" class="road-baby">👶</text></g>`;
  return s + '</svg>';
}

/**
 * Hình chiều dài: thước kẻ chia vạch cm (em dài ≤ 20 cm) hoặc thanh so sánh với thước kẻ 20 cm.
 * @param {{mm?:number, cm?:number}} len
 */
export function lengthArt(len) {
  const mm = len.mm != null ? len.mm : len.cm * 10;
  if (mm <= 200) {
    const n = Math.max(2, Math.min(20, Math.ceil(mm / 10) + 1)); // số cm trên thước
    const k = 500 / n; // px mỗi cm (chừa chỗ cho chữ "cm" ở cuối thước)
    const x0 = 30;
    const w = (mm / 10) * k;
    let s = `<svg viewBox="0 0 600 150" class="art-ruler" role="img" aria-label="Em dài khoảng ${len.mm != null ? `${len.mm} mi-li-mét` : `${len.cm} xăng-ti-mét`}">`;
    if (mm < 10) s += `<circle cx="${x0 + w / 2}" cy="44" r="${Math.max(3, w / 2)}" fill="#f472b6"/><text x="${x0 + w + 16}" y="52" class="ruler-tip">← {em} đây</text>`;
    else s += `<rect x="${x0}" y="30" width="${w}" height="30" rx="15" fill="#f9a8d4" stroke="#ec4899" stroke-width="2"/><text x="${x0 + w / 2}" y="54" text-anchor="middle" class="ruler-emo">👶</text>`;
    s += `<rect x="6" y="70" width="588" height="74" rx="10" fill="#fde68a" stroke="#d97706" stroke-width="2"/>`;
    const step = n <= 3 ? 1 : n <= 10 ? 2 : 5; // vạch mm khi thước ngắn
    for (let i = 0; i <= n * 10; i++) {
      const x = x0 + (i / 10) * k;
      const big = i % 10 === 0;
      const mid = i % 5 === 0;
      if (!big && !mid && step > 1) continue;
      if (!big && n > 10) continue;
      s += `<line x1="${x}" y1="70" x2="${x}" y2="${70 + (big ? 28 : mid ? 20 : 12)}" stroke="#78350f" stroke-width="${big ? 3 : 1.5}"/>`;
      if (big) s += `<text x="${x}" y="128" text-anchor="middle" class="ruler-num">${i / 10}</text>`;
    }
    s += `<text x="584" y="128" text-anchor="end" class="ruler-unit">cm</text>`;
    return s + '</svg>';
  }
  // Dài hơn 20 cm: so với thước kẻ 20 cm
  const max = 60;
  const k = 440 / max;
  const cm = mm / 10;
  const bar = (y, v, fill, stroke, label, emo) =>
    `<text x="10" y="${y + 24}" class="cmp-label">${label}</text>` +
    `<rect x="130" y="${y}" width="${v * k}" height="34" rx="17" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
    `<text x="${130 + v * k - 20}" y="${y + 26}" text-anchor="middle" class="ruler-emo">${emo}</text>` +
    `<text x="${130 + v * k + 12}" y="${y + 25}" class="cmp-val">${v} cm</text>`;
  return (
    `<svg viewBox="0 0 640 110" class="art-ruler" role="img" aria-label="Em dài khoảng ${cm} xăng-ti-mét, thước kẻ dài 20 xăng-ti-mét">` +
    bar(8, cm, '#f9a8d4', '#ec4899', '{Em}', '👶') +
    bar(62, 20, '#fde68a', '#d97706', 'Thước kẻ', '📏') +
    '</svg>'
  );
}

/** Hộp quà (mở được). */
export function giftBox() {
  return (
    `<svg viewBox="0 0 160 160" class="art-gift" aria-hidden="true">` +
    `<g class="gift-lid"><rect x="18" y="44" width="124" height="30" rx="8" fill="#f472b6" stroke="#db2777" stroke-width="3"/>` +
    `<rect x="70" y="44" width="20" height="30" fill="#fde047"/>` +
    `<path d="M80 44 C60 14 34 22 46 40 C52 46 70 44 80 44 C90 44 108 46 114 40 C126 22 100 14 80 44Z" fill="#fde047" stroke="#eab308" stroke-width="3"/></g>` +
    `<rect x="28" y="74" width="104" height="70" rx="8" fill="#f9a8d4" stroke="#db2777" stroke-width="3"/>` +
    `<rect x="70" y="74" width="20" height="70" fill="#fde047"/>` +
    sparkle(16, 24, 8) + sparkle(146, 30, 7, '#a78bfa') + sparkle(150, 120, 6) +
    `</svg>`
  );
}
