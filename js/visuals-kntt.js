/**
 * Hình minh hoạ cho các chủ đề bộ sách Kết nối tri thức (đo lường, thời gian,
 * nhân chia, khối, số đến 1000, độ dài – tiền). Mô tả nhỏ gọn → chuỗi HTML/SVG.
 *
 *   scale    { left[], right[], tilt }        cân đĩa; phần tử { emoji } hoặc { kg } (quả cân);
 *                                             tilt −1: đĩa trái thấp (nặng hơn), 0: thăng bằng, 1: đĩa phải thấp
 *   dial     { value, max, emoji }            cân đồng hồ (kg)
 *   jugs     { count }                        các ca 1 lít
 *   clock    { h, m }                         đồng hồ kim
 *   calendar { year, month, mark? }           tờ lịch tháng (mark: ngày được khoanh)
 *   solids   { items[{k, c}], labels? }        khối: k 'tru' | 'cau' | 'lap-phuong' | 'hop'
 *   blocks   { h, t, u }                      khối trăm – thanh chục – khối đơn vị
 *   money    { notes[] }                      tờ tiền (mệnh giá, vẽ đơn giản hoá)
 *   groups   { emoji, groups, each }          các nhóm bằng nhau (phép nhân)
 *   ruler    { cm, length, emoji? }           thước kẻ chia vạch xăng-ti-mét + vật cần đo
 *
 * Các hàm tính góc (clockAngles, dialAngle) được xuất riêng để kiểm thử tính lại đáp án.
 */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rad = (deg) => (deg * Math.PI) / 180;
const r1 = (n) => Math.round(n * 10) / 10;

/** Góc (độ, tính từ số 12 theo chiều kim đồng hồ) của kim giờ và kim phút. */
export function clockAngles(h, m) {
  return { hour: ((h % 12) * 30 + m * 0.5) % 360, minute: (m * 6) % 360 };
}

/** Góc kim cân đồng hồ (độ, tính từ vạch 0 ở trên cùng theo chiều kim đồng hồ). */
export function dialAngle(value, max) {
  return (value / max) * 360;
}

/** Điểm trên đường tròn tâm (cx, cy) bán kính r theo góc tính từ trên cùng. */
function polar(cx, cy, r, deg) {
  return [r1(cx + r * Math.sin(rad(deg))), r1(cy - r * Math.cos(rad(deg)))];
}

/* ---------------- Cân đĩa ---------------- */
function weightSvg(x, y, kg) {
  // quả cân hình thang, đáy tại y
  return `<g class="kg-weight"><path d="M${x - 24} ${y} L${x - 16} ${y - 40} L${x + 16} ${y - 40} L${x + 24} ${y} Z"/><rect x="${x - 7}" y="${y - 50}" width="14" height="12" rx="4"/><text x="${x}" y="${y - 12}">${kg}kg</text></g>`;
}

function panItems(items, cx, y) {
  const w = items.map((it) => (it.kg ? 54 : 64));
  const total = w.reduce((s, v) => s + v, 0);
  let x = cx - total / 2;
  return items
    .map((it, i) => {
      const mid = x + w[i] / 2;
      x += w[i];
      return it.kg ? weightSvg(mid, y, it.kg) : `<text x="${mid}" y="${y - 6}" class="scale-emoji">${it.emoji}</text>`;
    })
    .join('');
}

function scale({ left, right, tilt = 0 }) {
  const W = 640, H = 330, px = 320, py = 90, half = 210;
  const deg = tilt * 8;
  const end = (sx) => [r1(px + sx * half * Math.cos(rad(deg))), r1(py + sx * half * Math.sin(rad(deg)))];
  const [lx, ly] = end(-1);
  const [rx, ry] = end(1);
  const pan = (x, y, items) => {
    const panY = y + 150;
    return `<line x1="${x}" y1="${y}" x2="${x - 70}" y2="${panY}" class="scale-str"/><line x1="${x}" y1="${y}" x2="${x + 70}" y2="${panY}" class="scale-str"/>
      ${panItems(items, x, panY)}
      <path d="M${x - 88} ${panY} Q ${x} ${panY + 34} ${x + 88} ${panY}" class="scale-pan"/>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" class="scale" role="img" aria-label="Cân đĩa">
    <path d="M${px - 70} ${H - 6} L${px + 70} ${H - 6} L${px + 16} ${py + 6} L${px - 16} ${py + 6} Z" class="scale-stand"/>
    <line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" class="scale-beam"/>
    <circle cx="${px}" cy="${py}" r="12" class="scale-pivot"/>
    ${pan(lx, ly, left)}${pan(rx, ry, right)}
  </svg>`;
}

/* ---------------- Cân đồng hồ ---------------- */
function dial({ value, max, emoji }) {
  const cx = 150, cy = 190, R = 105;
  let s = `<svg viewBox="0 0 300 310" class="dial" role="img" aria-label="Cân đồng hồ">`;
  s += `<rect x="40" y="46" width="220" height="16" rx="8" class="dial-plate"/><rect x="138" y="60" width="24" height="26" class="dial-neck"/>`;
  s += `<text x="150" y="40" class="dial-item">${emoji}</text>`;
  s += `<rect x="${cx - R - 14}" y="${cy - R - 14}" width="${2 * R + 28}" height="${2 * R + 28}" rx="36" class="dial-body"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="dial-face"/>`;
  const step = max <= 10 ? 1 : 2;
  for (let v = 0; v < max; v += 0.5) {
    const a = dialAngle(v, max);
    const major = Number.isInteger(v);
    const [x1, y1] = polar(cx, cy, R - 4, a);
    const [x2, y2] = polar(cx, cy, R - (major ? 20 : 12), a);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dial-tick${major ? ' major' : ''}"/>`;
    if (major && v % step === 0) {
      const [tx, ty] = polar(cx, cy, R - 38, a);
      s += `<text x="${tx}" y="${ty + 9}" class="dial-num">${v}</text>`;
    }
  }
  s += `<text x="${cx}" y="${cy + 46}" class="dial-unit">kg</text>`;
  const [nx, ny] = polar(cx, cy, R - 16, dialAngle(value, max));
  s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" class="dial-needle"/><circle cx="${cx}" cy="${cy}" r="9" class="dial-hub"/>`;
  return s + '</svg>';
}

/* ---------------- Ca 1 lít ---------------- */
function jugs({ count }) {
  const perRow = Math.min(count, 5);
  const rows = Math.ceil(count / 5);
  const W = perRow * 110 + 10, H = rows * 130 + 10;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="jugs" role="img" aria-label="${count} ca 1 lít">`;
  for (let i = 0; i < count; i++) {
    const x = 15 + (i % 5) * 110, y = 10 + Math.floor(i / 5) * 130;
    s += `<g transform="translate(${x} ${y})"><path d="M10 10 L80 10 L74 112 L16 112 Z" class="jug-glass"/>
      <path d="M13 34 L77 34 L74 112 L16 112 Z" class="jug-water"/>
      <path d="M80 30 C 104 30, 104 80, 78 84" class="jug-handle"/>
      <text x="45" y="84" class="jug-lbl">1 l</text></g>`;
  }
  return s + '</svg>';
}

/* ---------------- Đồng hồ ---------------- */
function clock({ h, m }) {
  const cx = 130, cy = 130, R = 118;
  const { hour, minute } = clockAngles(h, m);
  let s = `<svg viewBox="0 0 260 260" class="clock" role="img" aria-label="Đồng hồ">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="clock-rim"/><circle cx="${cx}" cy="${cy}" r="${R - 10}" class="clock-face"/>`;
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    const [x1, y1] = polar(cx, cy, R - 14, i * 6);
    const [x2, y2] = polar(cx, cy, R - (major ? 28 : 20), i * 6);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="clock-tick${major ? ' major' : ''}"/>`;
  }
  for (let n = 1; n <= 12; n++) {
    const [x, y] = polar(cx, cy, R - 46, n * 30);
    s += `<text x="${x}" y="${y + 9}" class="clock-num">${n}</text>`;
  }
  const [hx, hy] = polar(cx, cy, 58, hour);
  const [mx, my] = polar(cx, cy, 90, minute);
  s += `<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" class="clock-hour"/>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" class="clock-minute"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="9" class="clock-hub"/>`;
  return s + '</svg>';
}

/* ---------------- Tờ lịch ---------------- */
export const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']; // theo Date.getDay()

function calendar({ year, month, mark }) {
  const days = new Date(year, month, 0).getDate();
  const first = (new Date(year, month - 1, 1).getDay() + 6) % 7; // cột 0 = Thứ Hai
  const head = [1, 2, 3, 4, 5, 6, 0].map((d) => `<th class="${d === 0 ? 'sun' : ''}">${WEEKDAYS[d]}</th>`).join('');
  const cells = [];
  for (let i = 0; i < first; i++) cells.push('<td></td>');
  for (let d = 1; d <= days; d++) {
    const col = (first + d - 1) % 7;
    cells.push(`<td class="${col === 6 ? 'sun' : ''}${d === mark ? ' mark' : ''}">${d}</td>`);
  }
  while (cells.length % 7) cells.push('<td></td>');
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
  return `<div class="cal" role="img" aria-label="Tờ lịch tháng ${month}"><div class="cal-title">Tháng ${month} năm ${year}</div>
    <table><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

/* ---------------- Khối trụ, khối cầu… ---------------- */
const SOLID_COLORS = ['#f97316', '#3b82f6', '#22c55e', '#e11d48', '#a855f7', '#eab308'];

function solidSvg(k, color) {
  switch (k) {
    case 'tru':
      return `<path d="M26 32 L26 98 A34 12 0 0 0 94 98 L94 32 Z" fill="${color}" class="sd"/>
        <ellipse cx="60" cy="32" rx="34" ry="12" fill="#fff" fill-opacity=".55" class="sd"/>`;
    case 'cau':
      return `<circle cx="60" cy="64" r="42" fill="${color}" class="sd"/>
        <ellipse cx="60" cy="64" rx="42" ry="12" class="sd-guide"/>
        <ellipse cx="44" cy="46" rx="11" ry="7" fill="#fff" opacity=".6"/>`;
    case 'lap-phuong':
      return `<path d="M22 46 L80 46 L80 104 L22 104 Z" fill="${color}" class="sd"/>
        <path d="M22 46 L42 26 L100 26 L80 46 Z" fill="#fff" fill-opacity=".55" class="sd"/>
        <path d="M80 46 L100 26 L100 84 L80 104 Z" fill="#000" fill-opacity=".15" class="sd"/>`;
    default: // hop – khối hộp chữ nhật
      return `<path d="M10 58 L84 58 L84 102 L10 102 Z" fill="${color}" class="sd"/>
        <path d="M10 58 L30 38 L110 38 L84 58 Z" fill="#fff" fill-opacity=".55" class="sd"/>
        <path d="M84 58 L110 38 L110 82 L84 102 Z" fill="#000" fill-opacity=".15" class="sd"/>`;
  }
}

function solids({ items, labels = false }) {
  const perRow = items.length <= 5 ? items.length : Math.ceil(items.length / 2);
  const rows = Math.ceil(items.length / perRow);
  const cw = 130, ch = labels ? 150 : 125;
  let s = `<svg viewBox="0 0 ${perRow * cw} ${rows * ch}" class="solids" role="img" aria-label="Các khối">`;
  items.forEach((it, i) => {
    const x = (i % perRow) * cw + 5, y = Math.floor(i / perRow) * ch;
    s += `<g transform="translate(${x} ${y})">${solidSvg(it.k, SOLID_COLORS[(it.c || 0) % SOLID_COLORS.length])}`;
    if (labels) s += `<text x="60" y="140" class="sd-lbl">Hình ${i + 1}</text>`;
    s += '</g>';
  });
  return s + '</svg>';
}

/* ---------------- Khối trăm, thanh chục, khối đơn vị ---------------- */
function blocks({ h, t, u }) {
  const S = 9; // cạnh một ô đơn vị
  const parts = [];
  let x = 8;
  for (let i = 0; i < h; i++) {
    let g = `<rect x="${x}" y="8" width="${S * 10}" height="${S * 10}" class="bk bk-h"/>`;
    for (let k = 1; k < 10; k++) {
      g += `<line x1="${x + k * S}" y1="8" x2="${x + k * S}" y2="${8 + S * 10}" class="bk-grid"/><line x1="${x}" y1="${8 + k * S}" x2="${x + S * 10}" y2="${8 + k * S}" class="bk-grid"/>`;
    }
    parts.push(g);
    x += S * 10 + 10;
  }
  if (h && (t || u)) x += 8;
  for (let i = 0; i < t; i++) {
    let g = `<rect x="${x}" y="8" width="${S}" height="${S * 10}" class="bk bk-t"/>`;
    for (let k = 1; k < 10; k++) g += `<line x1="${x}" y1="${8 + k * S}" x2="${x + S}" y2="${8 + k * S}" class="bk-grid"/>`;
    parts.push(g);
    x += S + 5;
  }
  if (t && u) x += 10;
  for (let i = 0; i < u; i++) {
    const col = Math.floor(i / 5), row = i % 5;
    parts.push(`<rect x="${x + col * (S + 5)}" y="${8 + S * 10 - (row + 1) * (S + 5) + 5}" width="${S}" height="${S}" class="bk bk-u"/>`);
  }
  if (u) x += Math.ceil(u / 5) * (S + 5);
  return `<svg viewBox="0 0 ${Math.max(x + 8, 60)} ${S * 10 + 16}" class="blocks" role="img" aria-label="Các khối trăm, chục, đơn vị">${parts.join('')}</svg>`;
}

/* ---------------- Tờ tiền (vẽ đơn giản hoá, không theo mẫu thật) ---------------- */
const NOTE_COLORS = { 100: ['#fde68a', '#92400e'], 200: ['#fed7aa', '#9a3412'], 500: ['#fbcfe8', '#9d174d'], 1000: ['#bbf7d0', '#166534'] };

function money({ notes }) {
  const perRow = Math.min(notes.length, 3);
  const rows = Math.ceil(notes.length / perRow);
  let s = `<svg viewBox="0 0 ${perRow * 240 + 10} ${rows * 130 + 10}" class="money" role="img" aria-label="Các tờ tiền">`;
  notes.forEach((v, i) => {
    const [bg, ink] = NOTE_COLORS[v] || ['#e2e8f0', '#334155'];
    const x = 10 + (i % perRow) * 240, y = 10 + Math.floor(i / perRow) * 130;
    s += `<g transform="translate(${x} ${y})"><rect width="225" height="112" rx="12" fill="${bg}" stroke="${ink}" stroke-width="4"/>
      <rect x="10" y="10" width="205" height="92" rx="8" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="6 5"/>
      <circle cx="52" cy="56" r="26" fill="${ink}" fill-opacity=".15" stroke="${ink}" stroke-width="2"/>
      <text x="150" y="62" fill="${ink}" class="note-val">${v}</text>
      <text x="150" y="88" fill="${ink}" class="note-unit">ĐỒNG</text></g>`;
  });
  return s + '</svg>';
}

/* ---------------- Nhóm bằng nhau ---------------- */
function groups({ emoji, groups: g, each }) {
  return `<div class="grp-plates" role="img" aria-label="${g} nhóm, mỗi nhóm ${each}">${Array.from({ length: g }, () => `<div class="grp-plate">${Array.from({ length: each }, () => `<span class="obj">${emoji}</span>`).join('')}</div>`).join('')}</div>`;
}

/* ---------------- Thước kẻ ---------------- */
function ruler({ cm, length, emoji }) {
  const k = 26, x0 = 24, W = x0 * 2 + cm * k;
  let s = `<svg viewBox="0 0 ${W} 170" class="ruler" role="img" aria-label="Thước kẻ">`;
  // vật cần đo: băng giấy / bút chì nằm sát thước, đầu bên trái ở vạch 0
  if (emoji) s += `<text x="${x0 + (length * k) / 2}" y="50" class="ruler-emoji">${emoji}</text>`;
  s += `<rect x="${x0}" y="60" width="${length * k}" height="28" rx="6" class="ruler-obj"/>`;
  s += `<rect x="4" y="96" width="${W - 8}" height="68" rx="8" class="ruler-body"/>`;
  for (let i = 0; i <= cm; i++) {
    const x = x0 + i * k;
    const big = i % 10 === 0, mid = i % 5 === 0;
    s += `<line x1="${x}" y1="96" x2="${x}" y2="${96 + (big ? 30 : mid ? 24 : 16)}" class="ruler-tick"/>`;
    if (cm <= 20 || mid) s += `<text x="${x}" y="152" class="ruler-num${big ? ' big' : ''}">${i}</text>`;
  }
  return s + '</svg>';
}

export const KNTT_RENDERERS = { scale, dial, jugs, clock, calendar, solids, blocks, money, groups, ruler };
export { esc };
