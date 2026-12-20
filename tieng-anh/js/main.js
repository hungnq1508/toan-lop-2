/**
 * Trang độc lập "Ôn Tiếng Anh lớp 2" – khởi động và các màn hình:
 *   home     chọn bài          prepare  lấy giấy bút
 *   exam     làm bài (gồm màn hình "đã đi hết")
 *   timeup   hết giờ           result   đáp án, tự chấm
 */
import { BANK, UNITS } from './content.js';
import { pick } from './picker.js';
import * as T from './timer.js';
import { itemView, resultRows, score } from './view.js';
import * as store from './store.js';
import { play, unlock, setEnabled } from './sound.js';
import { speak, stopSpeaking, canSpeak, onVoices, setViVoice, viVoices, currentViVoice } from './speech.js';

export const TA_VERSION = '1.1.1';

const TICK_MS = 200;
const TAP_LOCK_MS = 600; // bấm nhanh hai lần chỉ tính một lần
const BELL_MS = 1000; // chuông xong mới đọc
const TIMEUP_MS = 3000;

const KINDS = {
  word: { title: 'Từ vựng', icon: '✏️', one: 'Từ', unit: 'từ' },
  sentence: { title: 'Câu', icon: '📝', one: 'Câu', unit: 'câu' },
};
const minutes = (type) => (T.RULES[type].count * T.RULES[type].itemMs) / 60_000;

const root = document.getElementById('app');
const $ = (sel) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const linesHtml = (lines) => lines.map((l) => `<span class="line">${esc(l)}</span>`).join('');

let data = store.load();
setEnabled(data.sound);
setViVoice(data.viVoice);
const update = (patch) => (data = store.save({ ...data, ...patch }));

/* ---------- Giữ màn hình sáng khi làm bài ---------- */
let wakeLock = null;
let wantAwake = false;

async function keepAwake(on) {
  wantAwake = on;
  try {
    if (!on) {
      await wakeLock?.release();
      wakeLock = null;
    } else if (!document.hidden && (!wakeLock || wakeLock.released)) {
      const lock = await navigator.wakeLock?.request('screen');
      if (wantAwake) wakeLock = lock;
      else await lock?.release();
    }
  } catch (e) {
    console.warn('Không giữ được màn hình sáng', e); // ví dụ iPad đang ở chế độ tiết kiệm pin
  }
}

/**
 * Với ứng dụng trên Màn hình chính, Wake Lock chỉ chạy đúng từ iPadOS 18.4.
 * Không đọc được số phiên bản iPadOS một cách tin cậy nên dò theo tính năng ra cùng bản đó (Iterator helpers).
 */
const wakeLockWorks = () =>
  'wakeLock' in navigator && (!navigator.standalone || typeof globalThis.Iterator?.prototype?.map === 'function');

/* ---------- Điều hướng ---------- */
const SCREENS = { home, prepare, exam, timeup, result };
let cleanup = null;

function go(name, params) {
  cleanup?.();
  cleanup = null;
  stopSpeaking();
  closeDialog();
  root.dataset.screen = name;
  cleanup = SCREENS[name](params) ?? null;
  window.scrollTo(0, 0);
}

const on = (sel, fn) => $(sel)?.addEventListener('click', fn);

/* ---------- Hộp hỏi lại ---------- */
function closeDialog() {
  document.querySelector('.overlay')?.remove();
}

function ask({ text, yes, no, onYes, onNo }) {
  closeDialog();
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="dialog" tabindex="-1" role="alertdialog" aria-modal="true" aria-label="${esc(text)}">
    <p>${esc(text)}</p>
    <div class="row"><button class="btn" data-no>${no}</button><button class="btn btn-main" data-yes>${yes}</button></div>
  </div>`;
  el.querySelector('[data-no]').addEventListener('click', () => {
    closeDialog();
    onNo?.();
  });
  el.querySelector('[data-yes]').addEventListener('click', () => {
    closeDialog();
    onYes();
  });
  document.body.appendChild(el);
  el.querySelector('.dialog').focus(); // không chọn sẵn nút nào
}

/* ================================================================ Trang chủ */
function dayText(ms) {
  const d = new Date(ms);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'hôm nay';
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

const VOICE_SAMPLE = 'Chào con! Cầu vồng. Tớ thích bỏng ngô.';

/** Nút chọn giọng ghi tên giọng đang dùng; máy chưa có giọng tiếng Việt thì ẩn. */
function paintVoiceButton() {
  const b = $('#voice-pick');
  if (!b) return;
  b.hidden = !canSpeak('vi');
  b.querySelector('b').textContent = viVoices().find((v) => v.uri === currentViVoice())?.name ?? '';
}

function openVoices() {
  closeDialog();
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="dialog" tabindex="-1" role="dialog" aria-modal="true" aria-label="Chọn giọng đọc">
    <p>Bấm vào từng giọng để nghe thử</p>
    <div class="voices">${viVoices()
      .map((v) => `<button class="btn voice" data-uri="${esc(v.uri)}" aria-pressed="${v.uri === currentViVoice()}">🔊 ${esc(v.name)}</button>`)
      .join('')}</div>
    <p class="hint">Muốn có thêm giọng hoặc giọng rõ hơn (Nâng cao), bố mẹ tải tại: Cài đặt → Trợ năng → Đọc &amp; Nói (máy cũ: Nội dung được đọc) → Giọng nói → Tiếng Việt, rồi mở lại trang.</p>
    <div class="row"><button class="btn btn-main" data-close>Xong</button></div>
  </div>`;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-uri]');
    if (b) {
      update({ viVoice: b.dataset.uri });
      setViVoice(data.viVoice);
      el.querySelectorAll('[data-uri]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      paintVoiceButton();
      speak(VOICE_SAMPLE);
    } else if (e.target === el || e.target.closest('[data-close]')) {
      stopSpeaking();
      closeDialog();
    }
  });
  document.body.appendChild(el);
  el.querySelector('.dialog').focus();
}

const VOICE_HINT = 'Máy chưa có giọng đọc tiếng Việt, con vẫn làm bài bằng chữ được. Bố mẹ tải giọng tại: Cài đặt → Trợ năng → Đọc &amp; Nói (máy cũ: Nội dung được đọc) → Giọng nói → Tiếng Việt.';

function home() {
  const card = (type) => {
    const k = KINDS[type];
    const last = data.history.findLast((h) => h.type === type);
    return `<button class="card" data-type="${type}">
      <span class="card-icon" aria-hidden="true">${k.icon}</span>
      <span class="card-title">${k.title}</span>
      <span class="card-info">${T.RULES[type].count} ${k.unit} · ${minutes(type)} phút</span>
      <span class="card-last">${last ? `Làm gần nhất: ${dayText(last.finishedAt)}` : 'Chưa làm lần nào'}</span>
    </button>`;
  };
  const toggle = (key, icon, label) =>
    `<button class="btn toggle" data-toggle="${key}" aria-pressed="${data[key]}">${icon} ${label}: <b>${data[key] ? 'Bật' : 'Tắt'}</b></button>`;
  root.innerHTML = `<main class="page home">
    <h1>Ôn Tiếng Anh lớp 2</h1>
    <p class="sub">Nghe tiếng Việt, viết tiếng Anh ra giấy</p>
    <div class="cards">${card('word')}${card('sentence')}</div>
    <div class="row">${toggle('sound', '🔔', 'Âm thanh')}${toggle('voice', '🔊', 'Tự đọc')}<button class="btn toggle" id="voice-pick">🗣️ Giọng đọc: <b></b></button></div>
    <p class="hint" id="voice-hint" ${canSpeak('vi') ? 'hidden' : ''}>${VOICE_HINT}</p>
  </main>`;
  paintVoiceButton();
  on('#voice-pick', openVoices);
  root.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => go('prepare', { type: b.dataset.type })));
  root.querySelectorAll('[data-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.toggle;
      update({ [key]: !data[key] });
      setEnabled(data.sound);
      b.setAttribute('aria-pressed', data[key]);
      b.querySelector('b').textContent = data[key] ? 'Bật' : 'Tắt';
      play('tap');
    }),
  );
}

/* ================================================================ Chuẩn bị */
function prepare({ type }) {
  const k = KINDS[type];
  const { count, itemMs } = T.RULES[type];
  root.innerHTML = `<main class="page prepare">
    <p class="big-icon" aria-hidden="true">${k.icon}</p>
    <h1>${k.title}</h1>
    <p class="lead">Con lấy giấy, bút và ghi số từ 1 đến ${count} nhé.</p>
    <p class="sub">Mỗi ${k.unit} ${itemMs / 60_000} phút, cả bài ${minutes(type)} phút.</p>
    <div class="row"><button class="btn" data-home>◀ Trang chủ</button><button class="btn btn-main btn-big" data-start>Bắt đầu</button></div>
    ${wakeLockWorks() ? '' : '<p class="hint">Bố mẹ đặt Tự động khoá từ 5 phút trở lên, để màn hình không tắt khi con đang viết.</p>'}
  </main>`;
  on('[data-home]', () => go('home'));
  on('[data-start]', () => {
    unlock();
    const ids = pick(type, BANK[type], data.history);
    update({ session: T.start(type, ids, Date.now()) });
    go('exam', { fresh: true });
  });
}

/* ================================================================ Làm bài */
const RING = 2 * Math.PI * 54;

function exam({ fresh }) {
  const k = KINDS[data.session.type];
  const { itemMs } = T.RULES[data.session.type];
  let prev = Date.now();
  let lockedUntil = 0;

  root.innerHTML = `<main class="exam">
    <header class="exam-top">
      <button class="btn-stop" data-stop>✕ Dừng bài</button>
      <span class="exam-no" id="no"></span>
      <span class="exam-clock" id="exam-clock" role="timer" aria-label="Thời gian cả bài"></span>
      <div class="progress" aria-hidden="true"><i id="bar"></i></div>
    </header>
    <section class="exam-mid" id="mid"></section>
    <footer class="exam-nav" id="nav"></footer>
  </main>`;

  const now = () => Date.now();
  const lock = () => (lockedUntil = now() + TAP_LOCK_MS);

  /** Đặt phiên mới rồi vẽ lại. `read`: đọc tiếng Việt vì vừa mở mục mới. */
  function set(session, { read = false, delay = 0 } = {}) {
    update({ session });
    lock();
    draw();
    stopSpeaking();
    if (read && data.voice && !T.isDone(session)) speak(itemView(session).speech, { times: 2, delay });
  }

  /** Nút điều hướng: xử lý hết giờ trước, rồi mới tới thao tác của bé. */
  const nav = (fn) => () => {
    if (now() < lockedUntil) return;
    if (!beat()) return;
    const before = data.session;
    const after = fn(before, now());
    if (after === before) return;
    play('tap');
    set(after, { read: after.frontier > before.frontier });
  };

  function draw() {
    const s = data.session;
    const n = s.ids.length;
    $('#bar').style.width = `${(Math.min(s.view, n) / n) * 100}%`;
    if (s.view === n) {
      $('#no').textContent = `Xong ${n} ${k.unit}`;
      $('#mid').innerHTML = `<p class="big-icon" aria-hidden="true">🎉</p><h1 class="lead">Con đã đi hết ${n} ${k.unit}</h1>
        <p class="sub">Còn giờ thì con xem lại bài nhé.</p>`;
      $('#nav').innerHTML = '<button class="btn" data-review>Xem lại bài</button><button class="btn btn-main" data-finish>✅ Hoàn thành</button>';
      on('[data-review]', nav((x, t) => T.goTo(x, 0, t)));
      on('[data-finish]', () => {
        if (now() < lockedUntil) return;
        ask({ text: 'Con chắc chưa? Nộp xong là hiện đáp án.', no: 'Chưa, xem lại', yes: 'Nộp bài', onYes: () => beat() && finish('result') });
      });
      paint();
      return;
    }
    const v = itemView(s);
    const review = T.isReviewing(s);
    $('#no').textContent = `${k.one} ${v.no} / ${v.total}`;
    $('#mid').innerHTML = `
      <p class="vi ${s.type}">${linesHtml(v.lines)}</p>
      <button class="btn btn-speak" data-speak ${canSpeak('vi') ? '' : 'hidden'}>🔊 Nghe lại</button>
      ${review
        ? `<p class="badge">Đang xem lại</p>
           <button class="btn" data-current>${T.isDone(s) ? 'Về màn hình Hoàn thành' : `Về ${k.unit} đang làm (số ${s.frontier + 1})`}</button>`
        : `<div class="ring" id="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="left" id="arc" cx="60" cy="60" r="54" stroke-dasharray="${RING}"/></svg><b id="item-clock" role="timer" aria-label="Thời gian của ${k.unit} này"></b></div>`}`;
    $('#nav').innerHTML = `<button class="btn" data-back ${s.view === 0 ? 'disabled' : ''}>◀ Quay lại</button><button class="btn btn-main" data-next>Tiếp tục ▶</button>`;
    on('[data-speak]', () => speak(v.speech));
    on('[data-current]', nav((x, t) => T.goTo(x, x.frontier, t)));
    on('[data-back]', nav(T.back));
    on('[data-next]', nav(T.next));
    paint();
  }

  /** Chỉ cập nhật hai đồng hồ. */
  function paint() {
    const s = data.session;
    const left = T.examLeft(s, now());
    const ec = $('#exam-clock');
    ec.textContent = `⏰ ${T.clock(left)}`;
    ec.classList.toggle('warn', left <= T.EXAM_WARN_MS);
    if (!$('#ring')) return;
    const item = T.itemLeft(s, now());
    $('#item-clock').textContent = T.clock(item);
    $('#arc').style.strokeDashoffset = RING * (1 - item / itemMs);
    $('#ring').classList.toggle('warn', item <= T.ITEM_WARN_MS);
  }

  /** Một nhịp đồng hồ. Trả về false nếu bài đã kết thúc. Trang đang ẩn thì chờ tới lúc bé quay lại. */
  function beat() {
    if (document.hidden) return true;
    const t = now();
    const r = T.tick(data.session, prev, t);
    prev = t;
    if (r.timeUp) {
      finish('timeup');
      return false;
    }
    if (r.sound) play(r.sound);
    if (r.advanced) set(r.session, { read: true, delay: data.sound ? BELL_MS : 0 });
    else paint();
    return true;
  }

  function onShow() {
    if (document.hidden) return stopSpeaking();
    keepAwake(true);
    unlock();
    beat();
  }

  on('[data-stop]', () =>
    ask({
      text: 'Con muốn dừng bài? Bài này sẽ không được tính.', no: 'Làm tiếp', yes: 'Dừng bài',
      onYes: () => {
        update({ session: null });
        go('home');
      },
    }),
  );
  document.addEventListener('visibilitychange', onShow);
  const id = setInterval(beat, TICK_MS);
  keepAwake(true);
  draw();
  // Bài mới: đọc ngay trong lần chạm "Bắt đầu" để iPad cho phép giọng đọc.
  const s = data.session;
  const read = data.voice && !T.isDone(s) && !T.isReviewing(s);
  if (read && (fresh || T.itemLeft(s, now()) > 0)) speak(itemView(s).speech, { times: 2 });

  return () => {
    clearInterval(id);
    document.removeEventListener('visibilitychange', onShow);
    keepAwake(false);
  };
}

/** Ghi lịch sử ngay (kể cả khi bé đóng trang ở màn hình hết giờ), rồi mở màn hình kế tiếp. */
function finish(screen) {
  const s = data.session;
  const t = Date.now();
  const entry = { type: s.type, finishedAt: Math.min(t, s.endsAt), usedSec: T.usedSec(s, t), reached: T.reached(s), ids: s.ids, marks: {} };
  update({ session: null, history: [...data.history, entry] });
  go(screen);
}

/* ================================================================ Hết giờ */
function timeup() {
  play('examEnd');
  root.innerHTML = `<main class="page timeup" role="alert"><p class="big-icon" aria-hidden="true">⏰</p><h1>Hết giờ!</h1><p class="lead">Con đặt bút xuống nhé</p></main>`;
  const id = setTimeout(() => go('result'), TIMEUP_MS);
  return () => clearTimeout(id);
}

/* ================================================================ Kết quả (bài vừa ghi vào lịch sử) */
function result() {
  const entry = data.history.at(-1);
  const k = KINDS[entry.type];
  const marks = { ...entry.marks };
  const canEn = canSpeak('en');
  const rows = resultRows(entry);
  root.innerHTML = `<main class="page result">
    <h1>Đáp án: ${k.title}</h1>
    <p class="sub">Con làm trong ${T.duration(entry.usedSec)}. Con dò với tờ giấy rồi tự chấm nhé.</p>
    <ol class="rows">${rows
      .map((r, i) => `<li class="res" data-i="${i}">
        <span class="res-no">${r.no}</span>
        <div class="res-text">
          <p class="res-vi">${linesHtml(r.vi)}</p>
          <p class="res-en" lang="en">${linesHtml(r.en)}</p>
          <p class="res-unit">Unit ${r.unit}: <span lang="en">${esc(UNITS[r.unit])}</span>${r.opened ? '' : ' <em>chưa làm tới</em>'}</p>
        </div>
        <div class="res-act">
          <button class="mark" data-en aria-label="Nghe tiếng Anh số ${r.no}" ${canEn ? '' : 'hidden'}>🔊</button>
          <button class="mark ok" data-mark="true" aria-pressed="false" aria-label="Số ${r.no}: đúng">✓</button>
          <button class="mark no" data-mark="false" aria-pressed="false" aria-label="Số ${r.no}: sai">✗</button>
        </div>
      </li>`)
      .join('')}</ol>
    ${entry.type === 'sentence' ? '<p class="hint">He\'s = He is, isn\'t = is not: viết cách nào cũng đúng.</p>' : ''}
    <p class="score" id="score" role="status"></p>
    <div class="row"><button class="btn" data-home>Về trang chủ</button><button class="btn btn-main" data-again>Làm bài khác</button></div>
  </main>`;

  function showScore() {
    const ok = score({ ids: entry.ids, marks });
    $('#score').textContent = ok === null ? '' : `Con đúng ${ok} / ${entry.ids.length} ${k.unit}`;
  }

  $('.rows').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const li = b.closest('li');
    const r = rows[li.dataset.i];
    if ('en' in b.dataset) return speak(r.speech, { lang: 'en' });
    const value = b.dataset.mark === 'true';
    if (marks[r.id] === value) delete marks[r.id]; // bấm lại để bỏ chấm
    else marks[r.id] = value;
    li.querySelectorAll('[data-mark]').forEach((m) => m.setAttribute('aria-pressed', String(marks[r.id]) === m.dataset.mark));
    update({ history: [...data.history.slice(0, -1), { ...entry, marks: { ...marks } }] });
    play('tap');
    showScore();
  });
  on('[data-home]', () => go('home'));
  on('[data-again]', () => go('prepare', { type: entry.type }));
}

/* ---------- Danh sách giọng đọc tải xong ---------- */
onVoices(() => {
  paintVoiceButton();
  if ($('#voice-hint')) $('#voice-hint').hidden = canSpeak('vi');
  if ($('[data-speak]')) $('[data-speak]').hidden = !canSpeak('vi');
  root.querySelectorAll('[data-en]').forEach((b) => (b.hidden = !canSpeak('en')));
});

/* ---------- Service worker dùng chung (chạy không cần mạng) ---------- */
const isDev = ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && (!isDev || location.search.includes('sw'))) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch((e) => console.warn('SW lỗi', e)));
}

/* ---------- Khởi động: có bài làm dở thì hỏi làm tiếp ---------- */
if (data.session && Date.now() >= data.session.endsAt) finish('result');
else {
  go('home');
  if (data.session) {
    ask({
      text: `Con đang làm dở bài ${KINDS[data.session.type].title}, làm tiếp không?`, no: 'Bỏ bài này', yes: 'Làm tiếp',
      onNo: () => update({ session: null }),
      onYes: () => {
        unlock();
        go('exam', { fresh: false });
      },
    });
  }
}
