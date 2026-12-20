/**
 * Trang độc lập "Hành trình của em" – khởi động và các màn hình:
 *   welcome   chưa cài đặt (nhờ bố mẹ)
 *   timeline  dòng thời gian dọc (màn hình chính)
 *   detail    thẻ chi tiết một mốc
 *   gate      cổng phụ huynh
 *   settings  cài đặt riêng của trang
 * Không dùng mã của ứng dụng Toán (chỉ dùng chung thư viện pháo hoa và font).
 */
import * as C from './calc.js';
import { weekData, BIRTHDAY, BORN, HOLIDAYS, PHASES, AVERAGE_NOTE, GRAM_NOTE, FOOD_NOTE, HEARING_WEEK } from './weeks.js';
import { dayData } from './days.js';
import * as S from './store.js';
import * as A from './art.js';
import { play, unlock, setEnabled } from './sound.js';
import { speak, stopSpeaking, canSpeak } from './speech.js';
import confetti from '../../js/lib/confetti.module.js';

export const EMB_VERSION = '1.2.0';

const root = document.getElementById('app');
// Trang tự cuộn tới hôm nay; không để trình duyệt khôi phục vị trí cũ đè lên khi tải lại
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let data = S.load();
setEnabled(data.sound);

/* ---------- Hôm nay (trên máy phát triển có thể giả lập: ?ngay=YYYY-MM-DD) ---------- */
const isDev = ['localhost', '127.0.0.1'].includes(location.hostname);
const fakeToday = isDev ? C.parseYMD(new URLSearchParams(location.search).get('ngay')) : null;
const today = () => fakeToday ?? C.dayOf(new Date());

/* ---------- Tiện ích ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const N = () => C.names(data);
/** Điền tên rồi thoát ký tự HTML (tên ở nhà do bố mẹ gõ). */
const t = (s, extra) => esc(C.fill(s, N(), extra));
/** Điền tên vào chuỗi SVG/HTML do trang tự tạo. */
const th = (s) => C.fill(s, { em: esc(N().em), anhChi: esc(N().anhChi) });
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fmt = (day) => C.fmtDate(day, today());

function applyTheme() {
  document.body.dataset.sex = data.babySex;
  document.title = data.startDate ? `Hành trình của ${N().em}` : 'Hành trình của em';
}

/** Số emoji trong chuỗi (vật so sánh "2 chai nước" vẽ bằng 2 emoji). */
const emojiCount = (str) => [...(str || '')].filter((c) => /\p{Extended_Pictographic}/u.test(c)).length;

/* ---------- Pháo hoa (thư viện dùng chung) ---------- */
let shoot = null;
function fire(kind = 'burst') {
  if (reduceMotion()) return;
  if (!shoot) {
    const cv = document.createElement('canvas');
    cv.className = 'confetti-canvas';
    document.body.appendChild(cv);
    shoot = confetti.create(cv, { resize: true, useWorker: false });
  }
  const colors = ['#f472b6', '#fbbf24', '#a78bfa', '#34d399', '#60a5fa', '#fb7185'];
  if (kind === 'burst') {
    shoot({ particleCount: 90, spread: 80, startVelocity: 40, origin: { x: 0.5, y: 0.55 }, colors, scalar: 1.1 });
    return;
  }
  const end = Date.now() + 3000;
  (function loop() {
    if (Date.now() > end) return;
    shoot({ particleCount: 50, spread: 360, startVelocity: 34, ticks: 70, origin: { x: 0.15 + Math.random() * 0.7, y: 0.2 + Math.random() * 0.3 }, colors });
    setTimeout(loop, 400);
  })();
}

function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* ---------- Điều hướng ---------- */
const SCREENS = { welcome: renderWelcome, timeline: renderTimeline, detail: renderDetail, gate: renderGate, settings: renderSettings };
let cleanup = null;

function go(name, params = {}) {
  try {
    cleanup?.();
  } catch (e) {
    console.warn(e);
  }
  cleanup = null;
  stopSpeaking();
  document.querySelectorAll('.overlay').forEach((o) => o.remove());
  if (!data.startDate && (name === 'timeline' || name === 'detail')) name = 'welcome';
  root.dataset.screen = name;
  applyTheme();
  const ret = SCREENS[name](params);
  cleanup = typeof ret === 'function' ? ret : null;
  if (!params.keepScroll) window.scrollTo(0, 0);
}

const soundBtn = () => `<button class="icon-btn" data-act="sound" aria-label="${data.sound ? 'Tắt' : 'Bật'} âm thanh">${data.sound ? '🔊' : '🔇'}</button>`;

function bar({ back = false, title, right = '' }) {
  return `<header class="bar">
    ${back ? '<button class="icon-btn" data-act="back" aria-label="Quay lại">◀</button>' : '<span class="bar-logo" aria-hidden="true">👶</span>'}
    <h1 class="bar-title">${title}</h1>
    ${right}
  </header>`;
}

/* Nút dùng chung ở mọi màn hình */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act="sound"]');
  if (!b) return;
  data = S.save({ sound: !data.sound });
  setEnabled(data.sound);
  document.querySelectorAll('[data-act="sound"]').forEach((el) => (el.outerHTML = soundBtn()));
  if (data.sound) {
    unlock();
    play('tap');
  }
});

/* ================================================================ Màn hình chào (chưa cài đặt) */
function renderWelcome() {
  root.innerHTML = `
  <div class="screen welcome">
    ${bar({ title: 'Hành trình của em', right: soundBtn() })}
    <main class="welcome-main">
      <div class="welcome-art">${A.baby(5, { label: 'Em bé đang ngủ' })}<span class="zzz" aria-hidden="true">💤</span></div>
      <h2>Trang này theo dõi em bé trong bụng mẹ lớn lên từng ngày.</h2>
      <p>Nhờ bố mẹ cài đặt trang trước nhé!</p>
      <button class="btn btn-main" data-act="parent">⚙️ Dành cho bố mẹ</button>
    </main>
  </div>`;
  root.querySelector('[data-act="parent"]').addEventListener('click', () => go('gate'));
}

/* ================================================================ Dòng thời gian */
function model() {
  return C.buildTimeline(data, today(), HOLIDAYS);
}

/** Khoá "đã mở quà": 0 = ngày đầu tiên, 99 = ngày em chào đời, còn lại = số tuần. */
const giftKey = (it) => (it.kind === 'start' ? 0 : it.kind === 'born' ? 99 : it.week);
const needsGift = (it) =>
  ((it.kind === 'start' || it.kind === 'week') && it.state === 'current' && !data.openedWeeks.includes(giftKey(it))) ||
  (it.kind === 'born' && !data.openedWeeks.includes(99));

function weekPos(m) {
  // Tuần hiện tại có phần lẻ để em bé trên con đường đi dần từng ngày
  return Math.max(2, Math.min(40, m.g.days / 7));
}

function heroHtml(m) {
  const n = N();
  const { g } = m;
  const bday = m.birthday;
  let main;
  if (m.born != null) {
    main = `<p class="hero-big">${t('{Em}')} đã chào đời ngày <b>${C.fmtDateFull(m.born)}</b>! 🎉</p>
            <p>Đây là hành trình của ${t('{em}')} trong bụng mẹ.</p>`;
  } else if (!g.started) {
    main = `<p class="hero-big">Hành trình của ${t('{em}')} sắp bắt đầu!</p>
            <p>Còn <b>${g.start - today()} ngày</b> nữa.</p>`;
  } else {
    const wk = Math.min(C.MAX_WEEK, Math.max(2, g.week));
    main = `<p class="hero-big">Hôm nay <b>${esc(n.em)}</b> được <b class="num">${wk} tuần${g.week === wk && g.day ? ` ${g.day} ngày` : ''}</b> rồi!</p>
            ${m.pastDue ? `<p class="hero-line">Sắp gặp ${t('{em}')} rồi! 💕</p>` : `<p class="hero-line">Còn <b class="num-s">${g.daysLeft} ngày</b> nữa là gặp ${t('{em}')} · Ngày dự sinh: <b>${C.fmtDateFull(g.due)}</b></p>`}`;
  }
  let bdayLine = '';
  if (bday && bday.state === 'today') bdayLine = `<p class="hero-bday today">🎂 Hôm nay là sinh nhật ${t('{anhChi}')}! 🎈</p>`;
  else if (bday && bday.state === 'future')
    bdayLine = `<p class="hero-bday${bday.daysUntil <= 7 ? ' soon' : ''}">${bday.daysUntil <= 7 ? '🎈 ' : ''}🎂 Còn <b>${bday.daysUntil} ngày</b> nữa là sinh nhật ${t('{anhChi}')}${bday.daysUntil <= 7 ? ' 🎈' : ''}</p>`;
  const stage = m.born != null ? 6 : C.stageOf(Math.max(2, g.week));
  return `<section class="hero">
    <div class="hero-art">${A.baby(stage, { scale: 1, label: `Hình ${esc(n.em)}` })}</div>
    <div class="hero-text">${main}${bdayLine}</div>
    <div class="hero-road">${A.road(m.born != null ? 40 : weekPos(m), bday ? (bday.day - g.zero) / 7 : null)}</div>
  </section>`;
}

function labelsHtml(it) {
  const marks = [];
  if (it.kind === 'week' || it.kind === 'start') {
    const w = weekData(it.week);
    if (w.mark) marks.push(`<span class="chip chip-mark">${w.mark.icon} ${t(w.mark.title)}</span>`);
  }
  for (const l of it.labels) marks.push(`<span class="chip">${l.icon} ${t(l.title)}</span>`);
  return marks.length ? `<div class="chips">${marks.join('')}</div>` : '';
}

function dotIcon(it) {
  if (it.kind === 'start') return '🌱';
  if (it.kind === 'birthday') return '🎂';
  if (it.kind === 'born') return '🎉';
  if (it.kind === 'special') return esc(it.icon);
  if (it.state === 'current') return '📍';
  if (it.locked) return '🎁';
  const w = weekData(it.week);
  return w.mark ? w.mark.icon : '✓';
}

function itemCard(it) {
  const n = N();
  if (it.kind === 'start') {
    const w = weekData(2);
    return `<button class="card tl-card" data-open="${it.id}">
      <span class="tl-emo">🌱</span>
      <span class="tl-txt"><b>${t(w.title)}</b><small>${fmt(it.day)}${it.state === 'future' ? ` · còn ${it.daysUntil} ngày` : ''}</small></span>
      ${needsGift(it) ? '<span class="tl-go gift-pulse">🎁 Mở quà</span>' : ''}
    </button>${labelsHtml(it)}`;
  }
  if (it.kind === 'week') {
    const w = weekData(it.week);
    if (it.locked) {
      const hol = it.labels.map((l) => l.icon).join(' ');
      return `<button class="card tl-card locked" data-locked="${it.id}">
        <span class="tl-emo">🎁</span>
        <span class="tl-txt"><b>Tuần ${it.week}</b><small>mở vào ${fmt(it.day)} · còn ${it.daysUntil} ngày</small></span>
        ${hol ? `<span class="tl-hol" aria-hidden="true">${hol}</span>` : ''}
      </button>`;
    }
    if (it.state === 'current') {
      const len = w.mm != null || w.cm != null ? `dài khoảng ${C.fmtLength(w)}` : '';
      const wt = w.g != null ? `nặng khoảng ${C.fmtWeight(w.g)}` : w.gLess ? 'nặng chưa tới 1 g' : '';
      return `<button class="card tl-card current" data-open="${it.id}">
        <span class="tl-here">📍 ${t('{Em}')} đang ở đây</span>
        <span class="tl-cur">
          <span class="tl-cur-art">${A.baby(C.stageOf(it.week), { scale: 1, label: `Hình ${esc(n.em)} tuần ${it.week}` })}</span>
          <span class="tl-txt">
            <b class="tl-week">Tuần ${it.week}</b>
            <span class="tl-size"><span class="tl-big-emo">${w.size[0] || '•'}</span> to bằng ${t(w.size[1])}</span>
            ${len || wt ? `<small>${[len, wt].filter(Boolean).join(' · ')}</small>` : ''}
            ${w.food ? `<small class="tl-food">🍽️ Mẹ ăn: ${w.food.items.map((x) => x[0]).join(' ')}</small>` : ''}
          </span>
        </span>
        <span class="tl-go${needsGift(it) ? ' gift-pulse' : ''}">${needsGift(it) ? '🎁 Mở quà tuần mới' : 'Xem tuần này ▶'}</span>
      </button>${labelsHtml(it)}`;
    }
    return `<button class="card tl-card past" data-open="${it.id}">
      <span class="tl-emo${emojiCount(w.size[0]) > 1 ? ' multi' : ''}">${w.size[0] || '•'}</span>
      <span class="tl-txt"><b>Tuần ${it.week}</b><small>từ ${fmt(it.day)} · to bằng ${t(w.size[1])}</small></span>
      <span class="tl-check" aria-label="Đã qua">✓</span>
    </button>${labelsHtml(it)}`;
  }
  if (it.kind === 'birthday') {
    const when =
      it.state === 'today' ? '<b class="bday-now">Hôm nay! 🎉</b>' : it.state === 'future' ? `còn <b>${it.daysUntil} ngày</b>` : 'đã qua ✓';
    return `<button class="card tl-card bday st-${it.state}" data-open="${it.id}">
      <span class="bday-balloons" aria-hidden="true">🎈</span>
      <span class="tl-txt">
        <b class="bday-title">🎂 ${t(BIRTHDAY.title)} · ${fmt(it.day)}</b>
        ${it.age != null ? `<span class="bday-age">${t('{AnhChi}')} tròn ${it.age} tuổi</span>` : ''}
        <small>Hôm đó ${t('{em}')} được ${it.week} tuần · ${when}</small>
      </span>
      <span class="bday-balloons right" aria-hidden="true">🎈</span>
    </button>`;
  }
  if (it.kind === 'special') {
    const when = it.state === 'today' ? 'hôm nay!' : it.state === 'future' ? `còn ${it.daysUntil} ngày` : 'đã qua';
    return `<div class="card tl-card special">
      <span class="tl-emo">${esc(it.icon)}</span>
      <span class="tl-txt"><b>${esc(it.title)}</b><small>${fmt(it.day)} · ${when}</small></span>
    </div>`;
  }
  // born
  const b = data.born;
  const extra = [b.weightG ? C.fmtWeight(b.weightG) : '', b.lengthCm ? `${b.lengthCm} cm` : ''].filter(Boolean).join(' · ');
  return `<button class="card tl-card born" data-open="born">
    <span class="tl-emo">🎉</span>
    <span class="tl-txt"><b>${t(BORN.title)} · ${C.fmtDateFull(it.day)}</b>${extra ? `<small>${extra}</small>` : ''}</span>
    ${needsGift(it) ? '<span class="tl-go gift-pulse">🎁 Mở</span>' : ''}
  </button>`;
}

/* ---------- Mốc ngày: quà nhỏ giữa hai mốc tuần (bản 1.2.0) ---------- */
const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const dayLabel = (day) => `${WEEKDAY[C.weekday(day)]} ${fmt(day)}`;
const daysOf = (m, week) => C.daysOfWeek(m, week, today()).filter((it) => dayData(it.week, it.d));
const isOpened = (it) => data.openedDays.includes(it.key);
const dayNames = (c) => (c.kind === 'whisper' ? C.whisperNames(data) : N());

/** Đáp án của "Hé lộ ngày mai": chỉ nói khi tuần sau đã mở, và tuần sau còn so kích thước (tới tuần 40). */
function teaserAnswer(it, m) {
  const next = m.items.find((x) => x.kind === 'week' && x.week === it.week + 1);
  if (!next || next.week > C.DUE_WEEK) return '';
  if (next.locked) return `Đáp án nằm trong hộp quà tuần ${next.week}.`;
  const [emo, name] = weekData(next.week).size;
  return `Đáp án: ${emo} ${C.fill(name, N())}.`;
}

function dayPanel(it, m) {
  const c = dayData(it.week, it.d);
  const text = esc(C.fill(c.text, dayNames(c)));
  const hint = c.kind === 'teaser' ? teaserAnswer(it, m) : '';
  return `<p class="day-text">${c.kind === 'whisper' ? `“${text}”` : text}</p>
    ${c.answer ? `<button class="btn btn-small btn-soft day-flip" data-flip>👀 Xem đáp án</button><p class="day-answer" hidden>${t(c.answer)}</p>` : ''}
    ${hint ? `<p class="day-hint">${esc(hint)}</p>` : ''}
    ${canSpeak() ? `<button class="btn btn-small btn-speak" data-say="${it.key}">🔊 Nghe</button>` : ''}`;
}

/** Một dòng quà nhỏ; `expanded` = mở sẵn nội dung. */
function dayCard(it, m, expanded = false) {
  const c = dayData(it.week, it.d);
  const title = t(c.title);
  if (it.locked) {
    return `<button class="card day-row locked" data-day-locked="${it.key}">
      <span class="day-emo">${c.icon}</span>
      <span class="day-name"><b>${title}</b><small>${dayLabel(it.day)}${it.labels.map((l) => ` ${l.icon}`).join('')}</small></span>
      <span aria-label="Chưa mở">🔒</span>
    </button>`;
  }
  const fresh = !isOpened(it) && m.current?.week === it.week;
  const when = it.state === 'today' ? `Hôm nay · ${dayLabel(it.day)}` : dayLabel(it.day);
  return `<div class="card day-box${it.state === 'today' ? ' today' : ''}">
    <button class="day-row" data-day="${it.key}" aria-expanded="${expanded}">
      <span class="day-emo">${c.icon}</span>
      <span class="day-name"><b>${title}</b><small>${when}</small></span>
      ${fresh ? `<span class="tl-go${it.state === 'today' ? ' gift-pulse' : ''}">🎁 Mở</span>` : '<span class="tl-check" aria-hidden="true">✓</span>'}
    </button>
    <div class="day-panel"${expanded ? '' : ' hidden'}>
      ${it.labels.length ? `<div class="chips">${it.labels.map((l) => `<span class="chip">${l.icon} ${t(l.title)}</span>`).join('')}</div>` : ''}
      ${dayPanel(it, m)}
    </div>
  </div>`;
}

/** Xử lý chạm trong các dòng quà nhỏ. @returns {boolean} đã xử lý */
function onDayClick(e, days) {
  const el = e.target.closest('[data-day], [data-day-locked], [data-flip], [data-say]');
  if (!el) return false;
  unlock();
  const find = (key) => days.find((x) => x.key === +key);
  if (el.dataset.dayLocked) {
    const it = find(el.dataset.dayLocked);
    play('nope');
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    toast(it.daysUntil === 1 ? 'Quà này ngày mai mới mở nhé!' : `Quà này mở vào ${dayLabel(it.day)}, còn ${it.daysUntil} ngày nữa nhé!`);
  } else if (el.dataset.day) {
    const it = find(el.dataset.day);
    const panel = el.nextElementSibling;
    panel.hidden = !panel.hidden;
    el.setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden) stopSpeaking();
    const go = el.querySelector('.tl-go');
    play(go ? 'ting' : 'tap');
    if (go) {
      go.outerHTML = '<span class="tl-check" aria-hidden="true">✓</span>';
      panel.classList.add('pop');
    }
    if (!isOpened(it)) data = S.save({ openedDays: [...data.openedDays, it.key] });
  } else if (el.dataset.say) {
    const it = find(el.dataset.say);
    const c = dayData(it.week, it.d);
    const shown = el.parentElement.querySelector('.day-answer:not([hidden])');
    speak([C.fill(c.title, N()) + '.', C.fill(c.text, dayNames(c)), shown ? C.fill(c.answer, N()) : ''].join(' '));
  } else {
    play('tap');
    el.nextElementSibling.hidden = false;
    el.hidden = true;
  }
  return true;
}

function renderTimeline({ focus } = {}) {
  const m = model();
  // Chỉ tuần hiện tại bung ra các mốc ngày; trùng ngày thì mốc khác đứng trước mốc ngày
  const days = m.current?.kind === 'week' ? daysOf(m, m.current.week) : [];
  const rows = [...m.items, ...days].sort((a, b) => a.day - b.day || (a.kind === 'day') - (b.kind === 'day'));
  const todayIt = days.find((x) => x.state === 'today') || (m.birthday?.state === 'today' ? m.birthday : m.current);
  let html = '';
  let phase = 0;
  for (const it of rows) {
    if (it.phase !== phase) {
      phase = it.phase;
      const p = PHASES[phase];
      html += `<li class="tl-phase ph-${phase}"><span class="tl-phase-ico">${p.icon}</span><span><b>${p.title}</b><small>${p.sub}</small></span></li>`;
    }
    html += `<li class="tl-item k-${it.kind} st-${it.state} ph-${it.phase}" id="it-${it.id}">
      <span class="tl-dot" aria-hidden="true">${it.kind === 'day' ? '' : dotIcon(it)}</span>
      <div class="tl-body">${it.kind === 'day' ? dayCard(it, m, it.state === 'today' && isOpened(it)) : itemCard(it)}</div>
    </li>`;
  }
  root.innerHTML = `
  <div class="screen timeline">
    ${bar({ title: `Hành trình của ${t('{em}')}`, right: soundBtn() + '<button class="icon-btn" data-act="parent" aria-label="Dành cho bố mẹ">⚙️</button>' })}
    <main class="tl-main">
      ${heroHtml(m)}
      <ol class="tl">${html}</ol>
      <p class="fine">${AVERAGE_NOTE}</p>
    </main>
    ${m.current ? '<button class="fab" data-act="now" hidden>📍 Hôm nay</button>' : ''}
  </div>`;

  const screen = root.querySelector('.timeline');
  screen.addEventListener('click', (e) => {
    if (onDayClick(e, days)) return;
    const el = e.target.closest('[data-open], [data-locked], [data-act]');
    if (!el) return;
    unlock();
    if (el.dataset.open) {
      play('tap');
      go('detail', { id: el.dataset.open });
    } else if (el.dataset.locked) {
      const it = m.items.find((x) => x.id === el.dataset.locked);
      play('nope');
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      toast(`Chưa tới tuần này đâu, còn ${it.daysUntil} ngày nữa nhé!`);
    } else if (el.dataset.act === 'parent') go('gate');
    else if (el.dataset.act === 'now') scrollToItem(todayIt.id, true);
  });

  // Tự cuộn đến hôm nay (hoặc mốc vừa xem); quà tuần chưa mở thì ưu tiên quà tuần
  const target = focus || (m.current && needsGift(m.current) ? m.current.id : todayIt?.id) || (m.born != null ? 'born' : null);
  if (target) requestAnimationFrame(() => scrollToItem(target, false));

  // Nút "📍 Hôm nay" khi mốc hôm nay đã khuất
  let io = null;
  const fab = screen.querySelector('.fab');
  const cur = m.current && document.getElementById(`it-${todayIt.id}`);
  if (fab && cur && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(([en]) => (fab.hidden = en.isIntersecting), { threshold: 0.2 });
    io.observe(cur);
  }

  maybeGreetBirthday(m);
  return () => io?.disconnect();
}

function scrollToItem(id, smooth) {
  const el = document.getElementById(`it-${id}`);
  el?.scrollIntoView({ block: 'center', behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
}

/* ================================================================ Chúc mừng sinh nhật con */
function maybeGreetBirthday(m) {
  const b = m.birthday;
  const todayYmd = C.toYMD(today());
  if (!b || b.state !== 'today' || data.greetedBirthday === todayYmd) return;
  const w = b.week;
  const ov = document.createElement('div');
  ov.className = 'overlay bday-overlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', 'Chúc mừng sinh nhật');
  ov.innerHTML = `
    <div class="balloons" aria-hidden="true">${'<span>🎈</span>'.repeat(9)}</div>
    <div class="bday-box">
      <button class="bday-start" data-act="open-bday">
        <span class="gift-wrap shake-loop">${A.giftBox()}</span>
        <b>Hôm nay là ngày đặc biệt!</b>
        <small>Chạm vào hộp quà nhé</small>
      </button>
      <div class="bday-msg" hidden>
        <div class="bday-cake">🎂</div>
        <h2>${t(BIRTHDAY.greet)}</h2>
        ${b.age != null ? `<p class="bday-age-big">${t('{AnhChi}')} tròn <b>${b.age} tuổi</b> rồi!</p>` : ''}
        <div class="bday-from">
          <span class="bday-baby">${A.baby(5, { hat: true, label: 'Em bé đội mũ sinh nhật' })}</span>
          <p><b>${t('{Em}')} nhắn:</b> ${t(w >= HEARING_WEEK ? BIRTHDAY.wish : BIRTHDAY.wishEarly)}</p>
        </div>
        ${data.birthdayWish ? `<p class="bday-parent"><b>Bố mẹ chúc:</b> ${esc(data.birthdayWish)}</p>` : ''}
        <button class="btn btn-main" data-act="close-bday">Cảm ơn ${t('{em}')}! 💕</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'open-bday') {
      unlock();
      play('party');
      fire('show');
      data = S.save({ greetedBirthday: todayYmd });
      ov.querySelector('.bday-start').hidden = true;
      ov.querySelector('.bday-msg').hidden = false;
    } else if (act === 'close-bday') {
      ov.remove();
    }
  });
}

/* ================================================================ Thẻ chi tiết */
function navigable(m) {
  return m.items.filter((x) => x.kind !== 'special' && !x.locked);
}

function statsHtml(w) {
  const len = w.mm != null || w.cm != null;
  const weight = w.g != null ? `khoảng ${C.fmtWeight(w.g)}` : w.gLess ? 'chưa tới 1 g' : '';
  const out = [];
  out.push(`<div class="stat"><span class="stat-emo">${w.size[0] || '<span class="dot-mini"></span>'}</span><small>${t('{Em}')} to bằng</small><b>${t(w.size[1])}</b></div>`);
  if (len || w.lenText)
    out.push(`<div class="stat"><span class="stat-emo">📏</span><small>${t('{Em}')} dài</small><b>${len ? `khoảng ${C.fmtLength(w)}` : t(w.lenText)}</b>${w.lcmp ? `<small class="cmp">${t(w.lcmp)}</small>` : ''}</div>`);
  if (weight)
    out.push(`<div class="stat"><span class="stat-emo">⚖️</span><small>${t('{Em}')} nặng</small><b>${weight}</b>${w.wcmp ? `<small class="cmp">${t(w.wcmp)}</small>` : ''}</div>`);
  return `<section class="stats">${out.join('')}</section>${len ? `<figure class="d-ruler">${th(A.lengthArt(w))}</figure>` : ''}`;
}

const tell = (cls, title, text) => `<section class="tell ${cls}"><h2>${title}</h2><p>${text}</p></section>`;

/** Mục "Mẹ ăn gì cho em lớn" (bản 1.1.0). */
function foodHtml(f) {
  if (!f) return '';
  const chips = f.items.map(([emo, name]) => `<li class="food-chip"><span class="food-emo">${emo}</span>${t(name)}</li>`).join('');
  return `<section class="tell food">
    <h2>🍽️ Mẹ ăn gì cho ${t('{em}')} lớn?</h2>
    <ul class="food-list">${chips}</ul>
    <p>${t(f.why)}</p>
    <p class="fine food-tip">👨‍👩‍👧 Bố mẹ lưu ý: ${t(f.tip)}. ${FOOD_NOTE}</p>
  </section>`;
}

function weekBody(it, w) {
  const notes = [];
  if (w.note) notes.push(`<p class="note">💡 ${t(w.note)}</p>`);
  if (w.g != null && w.g < 1000) notes.push(`<p class="fine">${GRAM_NOTE}</p>`);
  return `${statsHtml(w)}
    ${tell('can', `🌟 ${t('{Em}')} làm được gì?`, t(w.can))}
    ${tell('fun', '🤫 Bí mật vui', t(w.fun))}
    ${foodHtml(w.food)}
    ${tell('todo', `💌 Việc ${t('{anhChi}')} làm cho ${t('{em}')}`, t(w.todo))}
    ${notes.join('')}
    ${w.mm != null || w.cm != null || w.g != null ? `<p class="fine">${AVERAGE_NOTE}</p>` : ''}`;
}

/** Nội dung để đọc to. */
function speechOf(it, w) {
  const n = N();
  const f = (s) => C.fill(s, n);
  const parts = [];
  if (it.kind === 'week') parts.push(`Tuần ${it.week}.`);
  if (it.kind === 'start') parts.push(`${f(weekData(2).title)}.`);
  if (w.size) parts.push(`${f('{Em}')} to bằng ${f(w.size[1])}.`);
  if (w.mm != null || w.cm != null) parts.push(`${f('{Em}')} dài khoảng ${C.fmtLength(w)}.`);
  if (w.g != null) parts.push(`${f('{Em}')} nặng khoảng ${C.fmtWeight(w.g)}.`);
  parts.push(f(w.can), f(w.fun));
  if (w.food) parts.push(`Mẹ ăn gì cho ${f('{em}')} lớn: ${w.food.items.map((x) => f(x[1])).join(', ')}.`, f(w.food.why));
  parts.push(f(w.todo));
  return parts.join(' ');
}

/** Mục "Quà nhỏ trong tuần" trong thẻ của tuần đã qua. */
function weekDaysHtml(days, m) {
  if (!days.length) return '';
  return `<section class="tell week-days"><h2>🎀 Quà nhỏ trong tuần</h2><div class="day-list">${days.map((d) => dayCard(d, m)).join('')}</div></section>`;
}

function renderDetail({ id }) {
  const m = model();
  const it = m.items.find((x) => x.id === id);
  if (!it || it.kind === 'special' || it.locked) {
    queueMicrotask(() => go('timeline'));
    return;
  }
  const days = it.kind === 'week' && it.state === 'past' ? daysOf(m, it.week) : [];
  const nav = navigable(m);
  const idx = nav.indexOf(it);
  const prev = nav[idx - 1];
  const next = nav[idx + 1];
  const navLabel = (x) =>
    !x ? '' : x.kind === 'week' ? `Tuần ${x.week}` : x.kind === 'start' ? 'Ngày đầu' : x.kind === 'birthday' ? '🎂 Sinh nhật' : '🎉 Chào đời';

  let title = '';
  let head = '';
  let body = '';
  let say = '';
  const n = N();

  if (it.kind === 'week' || it.kind === 'start') {
    const w = weekData(it.week);
    title = it.kind === 'start' ? t(w.title) : `Tuần ${it.week}`;
    head = `<div class="d-head">
      <div class="d-art">${A.baby(C.stageOf(it.week), { scale: stageScale(it.week), label: `Hình ${esc(n.em)}` })}</div>
      <div class="d-info">
        <p class="d-date">${it.kind === 'start' ? C.fmtDateFull(it.day) : `Từ ${fmt(it.day)} đến ${fmt(it.day + 6)}`}</p>
        <p class="d-phase ph-${it.phase}">${PHASES[it.phase].icon} ${PHASES[it.phase].title}</p>
        ${labelsHtml(it)}
      </div>
    </div>`;
    body = weekBody(it, w) + weekDaysHtml(days, m);
    say = speechOf(it, w);
  } else if (it.kind === 'birthday') {
    const w = weekData(it.week);
    title = `🎂 ${t(BIRTHDAY.title)}`;
    const open = it.state !== 'future';
    head = `<div class="d-head bday-head">
      <div class="d-art">${A.baby(5, { hat: true, label: 'Em bé đội mũ sinh nhật' })}</div>
      <div class="d-info">
        <p class="d-date big">${C.fmtDateFull(it.day)}</p>
        ${it.age != null ? `<p class="bday-age">${t('{AnhChi}')} tròn ${it.age} tuổi 🎉</p>` : ''}
        <p>Hôm đó ${t('{em}')} được <b>${it.week} tuần</b>.</p>
        ${it.state === 'future' ? `<p class="bday-count">Còn <b>${it.daysUntil} ngày</b> nữa!</p>` : ''}
      </div>
    </div>`;
    if (!open) {
      body = `<section class="tell gift-teaser"><h2>🎁 Món quà bí mật</h2><p>${t(BIRTHDAY.teaser)}</p></section>`;
      say = `${C.fill(BIRTHDAY.title, n)}. Còn ${it.daysUntil} ngày nữa. ${C.fill(BIRTHDAY.teaser, n)}`;
    } else {
      const hear = it.week >= HEARING_WEEK;
      const babyAt1 = (m.born ?? m.g.due) + 365;
      const ageLater = C.ageOn(data.childBirthday, babyAt1);
      body = `
        ${tell('wish', `💕 ${t('{Em}')} nhắn ${t('{anhChi}')}`, t(hear ? BIRTHDAY.wish : BIRTHDAY.wishEarly))}
        ${data.birthdayWish ? tell('parent', '👨‍👩‍👧 Bố mẹ chúc', esc(data.birthdayWish)) : ''}
        ${statsHtml(w)}
        ${tell('fun', '🎁 Món quà nhỏ', t(hear ? BIRTHDAY.gift : BIRTHDAY.giftEarly))}
        ${tell('todo', `💌 Việc ${t('{anhChi}')} làm cho ${t('{em}')}`, t(BIRTHDAY.todo))}
        ${ageLater != null ? `<p class="note">🎈 Khi ${t('{em}')} tròn 1 tuổi thì ${t('{anhChi}')} ${ageLater} tuổi.</p>` : ''}`;
      say = `${C.fill(BIRTHDAY.greet, n)} ${C.fill(hear ? BIRTHDAY.wish : BIRTHDAY.wishEarly, n)} ${data.birthdayWish || ''} ${C.fill(BIRTHDAY.todo, n)}`;
    }
  } else if (it.kind === 'born') {
    const b = data.born;
    title = `🎉 ${t(BORN.title)}`;
    head = `<div class="d-head">
      <div class="d-art">${A.baby(6, { label: `Hình ${esc(n.em)}` })}</div>
      <div class="d-info">
        <p class="d-date big">${C.fmtDateFull(it.day)}</p>
        ${b.weightG ? `<p>Nặng <b>${C.fmtWeight(b.weightG)}</b></p>` : ''}
        ${b.lengthCm ? `<p>Dài <b>${b.lengthCm} cm</b></p>` : ''}
      </div>
    </div>`;
    body = `${tell('can', '🌟 Chào mừng!', t(BORN.can))}${tell('fun', '🤫 Bí mật vui', t(BORN.fun))}${tell('todo', `💌 Việc ${t('{anhChi}')} làm cho ${t('{em}')}`, t(BORN.todo))}`;
    say = `${C.fill(BORN.title, n)} ngày ${C.fmtDateFull(it.day)}. ${C.fill(BORN.can, n)} ${C.fill(BORN.todo, n)}`;
  }

  const gift = needsGift(it);
  root.innerHTML = `
  <div class="screen detail k-${it.kind}">
    ${bar({ back: true, title, right: soundBtn() })}
    <main class="d-main">
      ${head}
      ${body}
      <nav class="d-nav">
        ${prev ? `<button class="btn btn-soft" data-go="${prev.id}">◀ ${navLabel(prev)}</button>` : '<span></span>'}
        ${canSpeak() ? '<button class="btn btn-speak" data-act="speak">🔊 Nghe</button>' : '<span></span>'}
        ${next ? `<button class="btn btn-soft" data-go="${next.id}">${navLabel(next)} ▶</button>` : '<span></span>'}
      </nav>
    </main>
    ${gift ? `<div class="gift-cover">
      <button class="gift-btn" data-act="open-gift" aria-label="Mở quà">
        <span class="gift-wrap shake-loop">${A.giftBox()}</span>
        <b>${it.kind === 'born' ? `${t('{Em}')} đã chào đời!` : it.kind === 'start' ? 'Món quà đầu tiên!' : `Quà tuần ${it.week}!`}</b>
        <small>Chạm để mở nhé</small>
      </button>
    </div>` : ''}
  </div>`;
  if (gift) document.body.classList.add('no-scroll');

  const screen = root.querySelector('.detail');
  screen.addEventListener('click', (e) => {
    if (onDayClick(e, days)) return;
    const el = e.target.closest('[data-act], [data-go]');
    if (!el) return;
    unlock();
    if (el.dataset.go) {
      play('tap');
      go('detail', { id: el.dataset.go });
    } else if (el.dataset.act === 'back') go('timeline', { focus: it.id });
    else if (el.dataset.act === 'speak') speak(say);
    else if (el.dataset.act === 'open-gift') {
      const cover = screen.querySelector('.gift-cover');
      cover.classList.add('opening');
      const big = it.kind === 'born' || it.week === C.DUE_WEEK;
      play(big ? 'party' : 'gift');
      fire(big ? 'show' : 'burst');
      data = S.save({ openedWeeks: [...data.openedWeeks, giftKey(it)] });
      document.body.classList.remove('no-scroll');
      setTimeout(() => cover.remove(), reduceMotion() ? 0 : 650);
    }
  });
  return () => document.body.classList.remove('no-scroll');
}

/** Vị trí của tuần trong dáng hiện tại (0..1) để em bé to dần. */
function stageScale(w) {
  const ranges = { 1: [2, 5], 2: [6, 8], 3: [9, 13], 4: [14, 20], 5: [21, 30], 6: [31, 40] };
  const [a, b] = ranges[C.stageOf(w)];
  return Math.min(1, (w - a) / Math.max(1, b - a));
}

/* ================================================================ Cổng phụ huynh */
function renderGate() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  root.innerHTML = `
  <div class="screen gate">
    ${bar({ back: true, title: 'Dành cho bố mẹ' })}
    <main class="gate-main">
      <p>Để vào Cài đặt, bố mẹ trả lời câu hỏi:</p>
      <form class="gate-form" autocomplete="off">
        <label class="gate-q" for="gate-ans">${a} × ${b} = </label>
        <input id="gate-ans" name="ans" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" required>
        <button class="btn btn-main" type="submit">Vào</button>
      </form>
    </main>
  </div>`;
  const form = root.querySelector('.gate-form');
  const input = form.querySelector('input');
  setTimeout(() => input.focus(), 50);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (+input.value === a * b) go('settings');
    else {
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      setTimeout(() => go('gate'), 600);
    }
  });
  root.querySelector('[data-act="back"]').addEventListener('click', () => go(data.startDate ? 'timeline' : 'welcome'));
}

/* ================================================================ Cài đặt */
const ICONS = ['⭐', '🎂', '💐', '💍', '🎉', '🏥', '🏠', '✈️', '🎈', '❤️'];

function renderSettings() {
  const d = data;
  const b = d.childBirthday || {};
  const opt = (v, cur, label) => `<option value="${v}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${label}</option>`;
  const range = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
  const born = d.born;

  root.innerHTML = `
  <div class="screen settings">
    ${bar({ back: true, title: 'Dành cho bố mẹ' })}
    <main class="set-main">
      <form class="card set-card" id="f-main" novalidate>
        <h2>👶 Em bé</h2>
        <label class="field">Ngày bắt đầu (ngày thực hiện IUI)
          <input type="date" name="startDate" value="${d.startDate || ''}" required>
        </label>
        <label class="field">Ngày dự sinh theo bác sĩ <small>(không bắt buộc)</small>
          <input type="date" name="dueDate" value="${d.dueDate || ''}">
          <small class="hint" data-hint="due"></small>
        </label>
        <p class="info" data-info="gest"></p>
        <label class="field">Tên ở nhà của em <small>(không bắt buộc)</small>
          <input type="text" name="nickname" maxlength="20" value="${esc(d.nickname)}" placeholder="Ví dụ: Bơ">
        </label>
        <label class="field">Em là
          <select name="babySex">${opt('unknown', d.babySex, 'Chưa biết')}${opt('boy', d.babySex, 'Em trai')}${opt('girl', d.babySex, 'Em gái')}</select>
          <small class="hint">Chỉ đổi màu của trang.</small>
        </label>

        <h2>🎂 Con (người xem trang)</h2>
        <label class="field">Con là
          <select name="siblingRole">${opt('', d.siblingRole, 'Chưa chọn (gọi là “con”)')}${opt('anh', d.siblingRole, 'Anh')}${opt('chi', d.siblingRole, 'Chị')}</select>
        </label>
        <div class="field">Ngày sinh của con
          <div class="row3">
            <select name="bDay" aria-label="Ngày">${opt('', b.day, 'Ngày')}${range(1, 31).map((x) => opt(x, b.day, x)).join('')}</select>
            <select name="bMonth" aria-label="Tháng">${opt('', b.month, 'Tháng')}${range(1, 12).map((x) => opt(x, b.month, `Tháng ${x}`)).join('')}</select>
            <input type="text" inputmode="numeric" pattern="[0-9]*" name="bYear" maxlength="4" value="${b.year || ''}" placeholder="Năm (không bắt buộc)" aria-label="Năm">
          </div>
          <small class="hint" data-hint="bday"></small>
        </div>
        <label class="field">Lời chúc sinh nhật của bố mẹ <small>(không bắt buộc, tối đa 200 chữ)</small>
          <textarea name="birthdayWish" maxlength="200" rows="3">${esc(d.birthdayWish)}</textarea>
        </label>
        <p class="err" role="alert"></p>
        <button class="btn btn-main" type="submit">💾 Lưu</button>
      </form>

      <section class="card set-card">
        <h2>📅 Ngày đặc biệt khác</h2>
        <p class="hint">Ví dụ sinh nhật bố, sinh nhật mẹ. Hiện trên dòng thời gian nếu nằm trong hành trình của em.</p>
        <ul class="sp-list">${d.specialDays.map((s) => `<li><span>${esc(s.icon)} <b>${esc(s.title)}</b> · ${C.fmtDateFull(C.parseYMD(s.date))}</span><button class="btn btn-small btn-danger" data-del-sp="${esc(s.id)}">Xoá</button></li>`).join('') || '<li class="muted">Chưa có ngày nào.</li>'}</ul>
        <form class="sp-form" id="f-sp" novalidate>
          <select name="icon" aria-label="Biểu tượng">${ICONS.map((i) => `<option>${i}</option>`).join('')}</select>
          <input type="text" name="title" maxlength="40" placeholder="Tên ngày" aria-label="Tên ngày">
          <input type="date" name="date" aria-label="Ngày">
          <button class="btn btn-small" type="submit">➕ Thêm</button>
        </form>
        <p class="err" data-err="sp" role="alert"></p>
      </section>

      <section class="card set-card">
        <h2>🎉 Em đã chào đời</h2>
        ${born
          ? `<p>Đã ghi nhận: <b>${C.fmtDateFull(C.parseYMD(born.date))}</b>${born.weightG ? ` · ${C.fmtWeight(born.weightG)}` : ''}${born.lengthCm ? ` · ${born.lengthCm} cm` : ''}</p>
             <button class="btn btn-small btn-danger" data-act="unborn">Huỷ ghi nhận</button>`
          : `<form id="f-born" class="born-form" novalidate>
              <label class="field">Ngày em chào đời <input type="date" name="date"></label>
              <label class="field">Cân nặng (gam) <small>(không bắt buộc)</small><input type="text" inputmode="numeric" pattern="[0-9]*" name="weightG" placeholder="Ví dụ 3200"></label>
              <label class="field">Chiều dài (cm) <small>(không bắt buộc)</small><input type="text" inputmode="numeric" pattern="[0-9]*" name="lengthCm" placeholder="Ví dụ 50"></label>
              <p class="err" data-err="born" role="alert"></p>
              <button class="btn btn-main" type="submit">Ghi nhận</button>
            </form>`}
      </section>

      <section class="card set-card">
        <h2>💾 Sao lưu</h2>
        <p class="hint">Dữ liệu chỉ lưu trên iPad này (và riêng cho biểu tượng đang mở). Nên sao lưu khi đổi máy.</p>
        <div class="btn-row">
          <button class="btn btn-small" data-act="export">⬇️ Tải file sao lưu</button>
          ${navigator.canShare ? '<button class="btn btn-small" data-act="share">📤 Lưu vào Tệp / Chia sẻ</button>' : ''}
          <label class="btn btn-small">📂 Khôi phục từ file<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        </div>
        <p class="info" data-info="backup" role="status"></p>
      </section>

      <section class="card set-card danger">
        <h2>🗑️ Xoá dữ liệu</h2>
        <p class="hint">Xoá toàn bộ cài đặt của trang Em bé trên máy này. Không ảnh hưởng ứng dụng học Toán.</p>
        <button class="btn btn-small btn-danger" data-act="wipe">Xoá dữ liệu trang Em bé</button>
      </section>

      <p class="ver">Hành trình của em · phiên bản ${EMB_VERSION}${S.canPersist() ? '' : ' · ⚠️ Trình duyệt này không lưu được cài đặt'}</p>
    </main>
  </div>`;

  const scr = root.querySelector('.settings');
  const f = scr.querySelector('#f-main');

  /** Đọc biểu mẫu chính. */
  function readMain() {
    const v = (n) => f.elements[n].value.trim();
    const day = +v('bDay');
    const month = +v('bMonth');
    const year = v('bYear') ? +v('bYear') : null;
    return {
      startDate: v('startDate') || null,
      dueDate: v('dueDate') || null,
      nickname: v('nickname'),
      babySex: v('babySex'),
      siblingRole: v('siblingRole') || null,
      childBirthday: day && month ? { day, month, year } : null,
      birthdayWish: f.elements.birthdayWish.value.trim(),
      _bdayPartial: (!!day || !!month || !!year) && !(day && month),
    };
  }

  function validate(x) {
    return (
      C.checkStart(x.startDate, today()) ||
      C.checkDue(x.dueDate, x.startDate) ||
      (x._bdayPartial ? 'Bố mẹ chọn đủ ngày và tháng sinh của con nhé.' : null) ||
      C.checkBirthday(x.childBirthday, today())
    );
  }

  /** Xem trước tuần thai, ngày dự sinh tự tính, mốc sinh nhật. */
  function preview() {
    const x = readMain();
    const cfg = { ...data, ...x };
    const s = C.parseYMD(x.startDate);
    const dueHint = scr.querySelector('[data-hint="due"]');
    const gest = scr.querySelector('[data-info="gest"]');
    const bHint = scr.querySelector('[data-hint="bday"]');
    if (s == null) {
      dueHint.textContent = '';
      gest.textContent = '';
      bHint.textContent = '';
      return;
    }
    dueHint.textContent = `Để trống thì trang tự tính: ${C.fmtDateFull(s + C.TERM_DAYS - C.START_GEST_DAYS)}`;
    const okDue = !C.checkDue(x.dueDate, x.startDate);
    const g = C.gestation(okDue ? cfg : { ...cfg, dueDate: null }, today());
    gest.textContent = g.started
      ? `Tuần thai hôm nay: ${g.week} tuần ${g.day} ngày · còn ${g.daysLeft} ngày đến ngày dự sinh ${C.fmtDateFull(g.due)}`
      : `Hành trình bắt đầu sau ${g.start - today()} ngày nữa.`;
    if (x.childBirthday && !C.checkBirthday(x.childBirthday, today())) {
      const tl = C.buildTimeline(okDue ? cfg : { ...cfg, dueDate: null }, today(), null);
      bHint.textContent = tl.birthday
        ? `Mốc sinh nhật: ${C.fmtDateFull(tl.birthday.day)} · em được ${tl.birthday.week} tuần`
        : 'Sinh nhật của con không rơi vào hành trình của em.';
    } else bHint.textContent = '';
  }
  preview();
  f.addEventListener('input', preview);
  f.addEventListener('change', preview);

  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const x = readMain();
    const err = validate(x);
    const errEl = f.querySelector('.err');
    if (err) {
      errEl.textContent = err;
      return;
    }
    errEl.textContent = '';
    delete x._bdayPartial;
    data = S.save(x, true);
    applyTheme();
    toast('Đã lưu ✓');
    go('settings', { keepScroll: true });
  });

  // Ngày đặc biệt khác
  scr.querySelector('#f-sp').addEventListener('submit', (e) => {
    e.preventDefault();
    const sf = e.currentTarget;
    const title = sf.elements.title.value.trim();
    const date = sf.elements.date.value;
    const errEl = scr.querySelector('[data-err="sp"]');
    if (!title || C.parseYMD(date) == null) {
      errEl.textContent = 'Bố mẹ nhập tên và chọn ngày nhé.';
      return;
    }
    const sp = { id: Date.now().toString(36), date, title, icon: sf.elements.icon.value };
    data = S.save({ specialDays: [...data.specialDays, sp].sort((a, b2) => a.date.localeCompare(b2.date)) }, true);
    go('settings', { keepScroll: true });
  });

  // Em chào đời
  scr.querySelector('#f-born')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const bf = e.currentTarget;
    const num = (n) => (bf.elements[n].value.trim() ? +bf.elements[n].value.trim() : null);
    const nb = { date: bf.elements.date.value || null, weightG: num('weightG'), lengthCm: num('lengthCm') };
    const err = data.startDate ? C.checkBorn(nb, data.startDate, today()) : 'Bố mẹ nhập ngày bắt đầu trước nhé.';
    if (err) {
      scr.querySelector('[data-err="born"]').textContent = err;
      return;
    }
    if (!confirm(`Ghi nhận em chào đời ngày ${C.fmtDateFull(C.parseYMD(nb.date))}?`)) return;
    data = S.save({ born: nb }, true);
    toast('Chúc mừng gia đình! 🎉');
    go('settings', { keepScroll: true });
  });

  scr.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act], [data-del-sp]');
    if (!el) return;
    if (el.dataset.delSp) {
      data = S.save({ specialDays: data.specialDays.filter((s) => s.id !== el.dataset.delSp) }, true);
      go('settings', { keepScroll: true });
      return;
    }
    const act = el.dataset.act;
    if (act === 'back') go(data.startDate ? 'timeline' : 'welcome');
    else if (act === 'unborn') {
      if (confirm('Huỷ ghi nhận ngày em chào đời?')) {
        data = S.save({ born: null }, true);
        go('settings', { keepScroll: true });
      }
    } else if (act === 'export') {
      const file = backupFile();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } else if (act === 'share') {
      const file = backupFile();
      try {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Sao lưu Hành trình của em' });
      } catch (err) {
        if (err?.name !== 'AbortError') toast('Không chia sẻ được, hãy dùng nút Tải file.');
      }
    } else if (act === 'wipe') {
      if (!confirm('Xoá toàn bộ dữ liệu trang Em bé trên máy này?')) return;
      if (!confirm('Chắc chắn xoá? Không lấy lại được nếu chưa sao lưu.')) return;
      S.clearAll();
      data = S.load();
      setEnabled(data.sound);
      go('welcome');
    }
  });

  scr.querySelector('[data-act="import"]').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const info = scr.querySelector('[data-info="backup"]');
    try {
      const json = JSON.parse(await file.text());
      data = S.replaceAll(S.mergeBackup(data, json));
      setEnabled(data.sound);
      toast('Đã khôi phục ✓');
      go('settings', { keepScroll: true });
    } catch (err) {
      info.textContent = err instanceof SyntaxError ? 'File không đọc được.' : err.message;
    }
  });
}

function backupFile() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const name = `em-be-sao-luu-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
  return new File([JSON.stringify(S.makeBackup(data, now), null, 1)], name, { type: 'application/json' });
}

/* ---------- Chặn phóng to bằng chụm ngón (Safari iOS) ---------- */
['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));

/* ---------- Ngày đổi khi trang vẫn mở (qua nửa đêm, mở lại từ nền) ---------- */
let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && today() !== shownDay && root.dataset.screen === 'timeline') {
    shownDay = today();
    go('timeline');
  }
});

/* ---------- Service worker dùng chung (chạy không cần mạng) ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !(isDev && !location.search.includes('sw'))) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch((e) => console.warn('SW lỗi', e)));
}

/* ---------- Khởi động ---------- */
document.documentElement.classList.add('ready');
go(data.startDate ? 'timeline' : 'welcome');

// Gỡ lỗi trên máy tính
window.__emb = { go, get data() { return data; } };
