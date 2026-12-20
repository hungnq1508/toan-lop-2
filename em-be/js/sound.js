/**
 * Trang "Hành trình của em" – âm thanh tổng hợp bằng Web Audio API (không cần file, 0 KB).
 * iOS chỉ cho phát âm thanh sau một lần chạm → gọi unlock() trong sự kiện chạm.
 */

let ctx = null;
let master = null;
let enabled = true;

export const setEnabled = (on) => (enabled = !!on);

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.3;
  master.connect(ctx.destination);
  return ctx;
}

export function unlock() {
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  const b = c.createBuffer(1, 1, 22050);
  const s = c.createBufferSource();
  s.buffer = b;
  s.connect(c.destination);
  s.start(0);
}

function tone(freq, start, dur, { type = 'sine', vol = 0.5, slideTo = null } = {}) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.08, { type: 'triangle', vol: 0.3 }),
  // Mở quà: chuỗi nốt đi lên lấp lánh
  gift: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.35, { type: 'triangle', vol: 0.4 })),
  // Mở quà nhỏ của ngày: hai nốt "ting"
  ting: () => {
    tone(988, 0, 0.12, { type: 'triangle', vol: 0.35 });
    tone(1319, 0.09, 0.3, { type: 'triangle', vol: 0.35 });
  },
  // Chưa mở được: hai nốt nhẹ đi xuống
  nope: () => {
    tone(440, 0, 0.14, { type: 'sine', vol: 0.3 });
    tone(370, 0.12, 0.2, { type: 'sine', vol: 0.3 });
  },
  // Kèn vui cho sinh nhật / ngày đặc biệt
  party: () => {
    const notes = [
      [523, 0, 0.18], [523, 0.2, 0.18], [659, 0.4, 0.3], [784, 0.75, 0.3], [659, 1.1, 0.2], [784, 1.32, 0.2], [1047, 1.56, 0.7],
    ];
    for (const [f, t, d] of notes) {
      tone(f, t, d, { type: 'triangle', vol: 0.45 });
      tone(f / 2, t, d, { type: 'sine', vol: 0.2 });
    }
  },
};

export function play(name) {
  if (!enabled) return;
  const c = ensure();
  if (!c || !SOUNDS[name]) return;
  if (c.state === 'suspended') c.resume();
  try {
    SOUNDS[name]();
  } catch (e) {
    console.warn(e);
  }
}
