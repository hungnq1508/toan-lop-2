/**
 * Trang "Ôn Tiếng Anh lớp 2" – âm thanh tổng hợp bằng Web Audio API (không cần file).
 * iOS chỉ cho phát âm thanh sau một lần chạm → gọi unlock() trong sự kiện chạm.
 */

let ctx = null;
let master = null;
let enabled = true;

export const setEnabled = (on) => (enabled = on);

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

/** Mở khoá, hoặc chạy lại sau khi iPad khoá màn hình (trạng thái 'suspended' / 'interrupted'). */
export function unlock() {
  const c = ensure();
  if (c && c.state !== 'running') c.resume().catch(() => {});
}

function tone(freq, start, dur, { type = 'sine', vol = 0.5 } = {}) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Tiếng chuông: nốt chính và hoạ âm ngân dần. */
function bell(freq, start, dur, vol = 0.6) {
  tone(freq, start, dur, { vol });
  tone(freq * 2.4, start, dur * 0.5, { vol: vol * 0.35 });
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.08, { type: 'triangle', vol: 0.3 }),
  // Mục còn 10 giây: một tiếng "tích" nhẹ
  itemWarn: () => tone(1200, 0, 0.07, { type: 'triangle', vol: 0.4 }),
  // Hết giờ một mục: "ting"
  itemEnd: () => bell(1319, 0, 0.9),
  // Bài còn 1 phút: hai tiếng nhẹ
  examWarn: () => [0, 0.3].forEach((t) => tone(880, t, 0.25, { vol: 0.5 })),
  // Hết giờ cả bài: chuông dài, trầm hơn, ba nhịp
  examEnd: () => [0, 0.75, 1.5].forEach((t) => {
    bell(784, t, 0.7, 0.8);
    bell(523, t + 0.3, t === 1.5 ? 1.6 : 0.7, 0.8);
  }),
};

export function play(name) {
  if (!enabled || !ensure()) return;
  unlock();
  SOUNDS[name]();
}
