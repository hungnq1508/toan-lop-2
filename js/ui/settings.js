/**
 * Cổng phụ huynh + Cài đặt.
 * Cổng: một phép nhân dành cho người lớn (bé lớp 2 chưa học bảng nhân 6–9).
 */
import { getSettings, saveSettings, exportData, importData, clearHistory, getHistory, storageAvailable } from '../storage.js';
import { TOPICS, SEMESTERS, topicsOfSemester } from '../topics.js';
import { createKeypad } from './keypad.js';
import { topBar, confirmDialog, alertDialog, promptDialog, numberDialog, esc, fmtDate } from './dom.js';
import { getBonusSummary, payout, formatVnd, formatMinutes } from '../bonus.js';
import { rewardTableHtml, payoutListHtml, todayLimitText } from './piggy.js';
import { shake } from '../effects.js';
import { play } from '../sound.js';
import { speechSupported, hasVietnameseVoice } from '../speech.js';

export const APP_VERSION = '2.0.0';

/** Các mức "Giới hạn phút chơi mỗi ngày" (0 = không giới hạn). */
const DAILY_LIMITS = [30, 45, 60, 90, 120, 0];

/** Nội dung nút trả thưởng theo loại. */
const PAYOUT = {
  money: {
    button: '💰 Trả tiền thưởng',
    icon: '💰',
    fmt: formatVnd,
    quick: [5000, 10000, 20000],
    quickLabel: formatVnd,
    allLabel: 'Tất cả',
    unitLabel: 'đ',
    placeholder: 'Ví dụ: Mua truyện',
  },
  minutes: {
    button: '🎮 Cho bé chơi điện thoại',
    icon: '🎮',
    fmt: formatMinutes,
    quick: [15, 30, 45, 60],
    quickLabel: (n) => `${n} phút`,
    allLabel: 'Tối đa hôm nay',
    unitLabel: 'phút',
    placeholder: 'Ví dụ: Chơi tối thứ 7',
  },
};

/** Lý do không trả được (nút mờ), '' nếu trả được. */
function payoutBlockedReason(unit, b) {
  if (unit === 'money') return b.money.balance > 0 ? '' : 'Ống heo đang trống.';
  if (b.minutes.balance <= 0) return 'Kho phút chơi đang trống.';
  if (b.minutes.todayMax <= 0) return `Hôm nay đã cho chơi đủ ${b.minutes.limit} phút.`;
  return '';
}

/* ---------------- Cổng phụ huynh ---------------- */
export function renderGate(root, { go }) {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  root.innerHTML = `
  <div class="screen gate">
    ${topBar({ back: 'home', title: 'Dành cho bố mẹ' })}
    <main class="gate-main">
      <div class="gate-q">
        <div class="gate-ico">👨‍👩‍👧</div>
        <p>Để vào Cài đặt, bố mẹ hãy trả lời:</p>
        <div class="q-big">${a} × ${b} = <span class="slot">?</span></div>
      </div>
      <div class="answer-area type-input gate-pad"></div>
    </main>
  </div>`;
  const kp = createKeypad(root.querySelector('.gate-pad'), {
    onSubmit: (v) => {
      kp.destroy();
      if (+v === a * b) go('settings');
      else {
        shake(root.querySelector('.kp-display'));
        play('wrong');
        setTimeout(() => go('gate'), 600);
      }
    },
  });
  root.querySelector('.gate').addEventListener('click', (e) => {
    if (e.target.closest('[data-act="home"]')) go('home');
  });
  return () => kp.destroy();
}

/* ---------------- Cài đặt ---------------- */
export function renderSettings(root, { go }) {
  function paint() {
    const scrollY = root.querySelector('.settings-main')?.scrollTop || 0; // giữ vị trí cuộn khi vẽ lại
    const s = getSettings();
    const count = getHistory().length;
    const toggle = (key, label, hint = '') => `
      <label class="row toggle-row"><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span>
        <input type="checkbox" class="switch" data-key="${key}" ${s[key] ? 'checked' : ''}></label>`;
    const bonus = getBonusSummary();
    const limit = Number.isInteger(s.dailyPlayLimit) ? s.dailyPlayLimit : 60;
    const daysSinceBackup = s.lastBackupAt ? Math.floor((Date.now() - s.lastBackupAt) / 86400000) : null;

    root.innerHTML = `
    <div class="screen settings">
      ${topBar({ back: 'home', title: 'Cài đặt (phụ huynh)' })}
      <main class="settings-main">
        ${storageAvailable() ? '' : '<p class="warn">⚠️ Trình duyệt đang chặn lưu dữ liệu (chế độ riêng tư?). Lịch sử sẽ mất khi đóng trang.</p>'}
        <section class="panel">
          <h2>👧 Tên bé</h2>
          <div class="row"><input type="text" class="text-input" id="child-name" maxlength="20" placeholder="Ví dụ: Bông" value="${esc(s.childName)}" autocomplete="off">
          <button class="btn btn-green" data-act="save-name">Lưu</button></div>
          <p class="hint">Chỉ lưu trên máy này, không gửi đi đâu.</p>
        </section>

        <section class="panel">
          <h2>🔧 Tuỳ chọn</h2>
          ${toggle('sound', 'Âm thanh hiệu ứng')}
          ${toggle('voice', 'Nút nghe đọc đề', speechSupported() ? (hasVietnameseVoice() ? 'Đã có giọng tiếng Việt' : 'Chưa thấy giọng tiếng Việt – xem hướng dẫn trong DEPLOY.md') : 'Trình duyệt không hỗ trợ')}
          ${toggle('timer', 'Hiện đồng hồ bấm giờ', 'Luôn ghi nhận thời gian; chỉ ẩn/hiện khi làm bài')}
        </section>

        <section class="panel bonus-panel">
          <h2>🎁 Phần thưởng</h2>
          ${toggle('bonusEnabled', 'Thưởng tiền', 'Bài Kiểm tra đề mới đạt từ 9 điểm được cộng tiền vào ống heo.')}
          ${toggle('playtimeEnabled', 'Thưởng phút chơi điện thoại', 'Bật cả hai loại thì bé tự chọn nhận nhiều tiền hay nhiều phút chơi. Tắt một loại thì ẩn loại đó với bé; số dư vẫn được giữ.')}
          <div class="row toggle-row limit-row"><span><b>Giới hạn phút chơi mỗi ngày</b><small>Chỉ giới hạn số phút bố mẹ ghi nhận cho chơi mỗi ngày; phút bé kiếm thêm được để dành.</small></span></div>
          <div class="chips limit-chips">${DAILY_LIMITS.map((n) => `<button class="chip ${limit === n ? 'on' : ''}" data-limit="${n}" aria-pressed="${limit === n}">${n ? `${n} phút` : 'Không giới hạn'}</button>`).join('')}</div>
          <div class="bonus-stats">
            <div class="tile tile-bonus"><b>${formatVnd(bonus.money.balance)}</b><span>trong ống heo · đã trả ${formatVnd(bonus.money.paid)}</span></div>
            <div class="tile tile-bonus tile-playtime"><b>${bonus.minutes.balance} phút</b><span>trong kho phút · đã trả ${bonus.minutes.paid} phút</span><span class="tile-today">${todayLimitText(bonus.minutes)}</span></div>
          </div>
          <div class="row wrap payout-actions">
            ${['money', 'minutes'].map((unit) => {
              const why = payoutBlockedReason(unit, bonus);
              return `<div class="payout-action"><button class="btn ${unit === 'money' ? 'btn-orange' : 'btn-purple'}" data-act="payout" data-unit="${unit}" ${why ? 'disabled' : ''}>${PAYOUT[unit].button}</button>${why ? `<small class="payout-why">${esc(why)}</small>` : ''}</div>`;
            }).join('')}
          </div>
          ${bonus.pending.length ? `<p class="hint">🎁 Bé còn <b>${bonus.pending.length}</b> phần thưởng chưa chọn (chưa tính vào số dư).</p>` : ''}
          <p class="hint">Ứng dụng chỉ ghi sổ, không điều khiển điện thoại và không xử lý tiền thật. Sau khi trao tiền hoặc cho bé mượn điện thoại, bấm nút tương ứng để ghi nhận; phần chưa trả được giữ lại.</p>
          <h3>Mức thưởng (đạt từ 9 điểm)</h3>
          ${rewardTableHtml({ money: true, minutes: true })}
          <h3>Các lần đã trả thưởng</h3>
          ${payoutListHtml(bonus.payouts)}
        </section>

        <section class="panel">
          <h2>📚 Chủ đề hiển thị cho bé</h2>
          <p class="hint">Nội dung theo sách Kết nối tri thức với cuộc sống. Khi ôn học kì, bé bấm “Chọn cả Học kì 1” (hoặc 2) ở màn chọn chủ đề.</p>
          ${SEMESTERS.map((sem) => `<h3 class="sem-title">${sem.name}</h3>${topicsOfSemester(sem.id).map((t) => `
            <label class="row toggle-row"><span><b>${t.icon} ${esc(t.name)}</b></span>
              <input type="checkbox" class="switch" data-topic="${t.id}" ${s.enabledTopics.includes(t.id) ? 'checked' : ''}></label>`).join('')}`).join('')}
        </section>

        <section class="panel">
          <h2>💾 Sao lưu & khôi phục</h2>
          <p class="hint">Có ${count} bài trong lịch sử. ${s.lastBackupAt ? `Lần sao lưu gần nhất: ${fmtDate(s.lastBackupAt)}${daysSinceBackup >= 30 ? ' – <b>đã quá 1 tháng, nên sao lưu ngay</b>' : ''}.` : '<b>Chưa sao lưu lần nào.</b>'}
          Nên sao lưu mỗi tháng vì trình duyệt có thể tự xoá dữ liệu.</p>
          <div class="row wrap">
            <button class="btn btn-blue" data-act="backup">⬇️ Sao lưu (tải file)</button>
            ${navigator.canShare ? '<button class="btn btn-teal" data-act="share">📤 Lưu vào Tệp / Chia sẻ</button>' : ''}
            <button class="btn btn-purple" data-act="restore">⬆️ Khôi phục từ file</button>
            <input type="file" id="restore-file" accept="application/json,.json" hidden>
          </div>
          <p class="hint">Lưu ý: Safari, Chrome và biểu tượng trên Màn hình chính lưu lịch sử riêng. Hãy để bé luôn mở từ một biểu tượng duy nhất.</p>
        </section>

        <section class="panel danger">
          <h2>🗑️ Xoá dữ liệu</h2>
          <button class="btn btn-red" data-act="clear">Xoá toàn bộ lịch sử</button>
        </section>

        <p class="version">Bé học Toán lớp 2 · phiên bản ${APP_VERSION} · Không quảng cáo, không thu thập dữ liệu.</p>
      </main>
    </div>`;
    root.querySelector('.settings-main').scrollTop = scrollY;
  }

  function backupFile() {
    const data = exportData();
    const d = new Date();
    const name = `toan-lop-2-sao-luu-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
    return new File([JSON.stringify(data)], name, { type: 'application/json' });
  }

  function markBackedUp() {
    saveSettings({ lastBackupAt: Date.now() });
    paint();
  }

  /**
   * Trả thưởng một số bất kỳ: nhập số (hoặc chọn nhanh) → xác nhận → ghi chú → ghi nhận.
   * @param {'money'|'minutes'} unit
   */
  async function payoutFlow(unit) {
    const cfg = PAYOUT[unit];
    const before = getBonusSummary();
    const max = unit === 'money' ? before.money.balance : before.minutes.todayMax;
    if (max <= 0) return;
    const quick = [...cfg.quick.filter((n) => n <= max).map((n) => ({ label: cfg.quickLabel(n), value: n })), { label: cfg.allLabel, value: max }];
    const text = unit === 'money'
      ? `Ống heo đang có ${formatVnd(before.money.balance)}. Bố mẹ trao bao nhiêu?`
      : `Kho phút đang có ${formatMinutes(before.minutes.balance)}. Hôm nay cho chơi tối đa ${formatMinutes(max)}.`;
    const amount = await numberDialog({ title: cfg.button, text, max, initial: max, unit: cfg.unitLabel, quick, format: cfg.fmt, icon: cfg.icon });
    if (amount === null) return;
    const ok = await confirmDialog({
      title: unit === 'money' ? `Bố mẹ đã trao cho bé ${formatVnd(amount)}?` : `Bố mẹ cho bé chơi ${formatMinutes(amount)}?`,
      text: unit === 'money'
        ? `Ống heo còn ${formatVnd(before.money.balance - amount)}.`
        : `Kho phút còn lại ${formatMinutes(before.minutes.balance - amount)}.`,
      ok: 'Đồng ý',
      cancel: 'Huỷ',
      icon: cfg.icon,
    });
    if (!ok) return;
    const note = await promptDialog({ title: 'Ghi chú (không bắt buộc)', placeholder: cfg.placeholder, maxLength: 50, icon: '📝' });
    if (note === null) return;
    const tx = payout(unit, amount, note);
    paint();
    if (tx) await alertDialog('Đã ghi nhận', unit === 'money' ? `Đã trả ${formatVnd(tx.amount)} tiền thưởng.` : `Đã cho bé chơi ${formatMinutes(tx.amount)}.`, '✅');
    else await alertDialog('Không ghi nhận được', 'Số dư hoặc giới hạn hôm nay đã thay đổi. Bố mẹ thử lại nhé.', '⚠️');
  }

  async function onClick(e) {
    const lim = e.target.closest('[data-limit]');
    if (lim) {
      saveSettings({ dailyPlayLimit: +lim.dataset.limit });
      return paint();
    }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'home') return go('home');
    if (act === 'save-name') {
      const v = root.querySelector('#child-name').value.trim().slice(0, 20);
      saveSettings({ childName: v });
      await alertDialog('Đã lưu tên bé', v ? `Xin chào ${v}!` : '', '✅');
      return paint();
    }
    if (act === 'backup') {
      const file = backupFile();
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      markBackedUp();
      return alertDialog('Đã tạo file sao lưu', `File “${file.name}” đã được tải về (iPad: ứng dụng Tệp → Tải về). Nên chuyển vào iCloud Drive.`, '💾');
    }
    if (act === 'share') {
      const file = backupFile();
      try {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Sao lưu Bé học Toán' });
          markBackedUp();
        } else await alertDialog('Thiết bị không hỗ trợ chia sẻ file', 'Hãy dùng nút “Sao lưu (tải file)”.');
      } catch (err) {
        if (err?.name !== 'AbortError') alertDialog('Không chia sẻ được', String(err?.message || err));
      }
      return;
    }
    if (act === 'restore') return root.querySelector('#restore-file').click();
    if (act === 'payout') return payoutFlow(b.dataset.unit);
    if (act === 'clear') {
      const ok1 = await confirmDialog({ title: 'Xoá toàn bộ lịch sử?', text: 'Mọi bài làm, sao và huy hiệu sẽ bị xoá. Tiền thưởng và phút chơi của bé được giữ nguyên.', ok: 'Xoá', cancel: 'Không', danger: true, icon: '⚠️' });
      if (!ok1) return;
      const ok2 = await confirmDialog({ title: 'Bố mẹ chắc chắn chứ?', text: 'Không thể hoàn tác. Nên sao lưu trước khi xoá.', ok: 'Chắc chắn xoá', cancel: 'Huỷ', danger: true, icon: '🗑️' });
      if (!ok2) return;
      clearHistory();
      await alertDialog('Đã xoá toàn bộ lịch sử', '', '✅');
      paint();
    }
  }

  function onChange(e) {
    const el = e.target;
    if (el.dataset.key) {
      saveSettings({ [el.dataset.key]: el.checked });
      paint();
    } else if (el.dataset.topic) {
      const s = getSettings();
      const set = new Set(s.enabledTopics);
      el.checked ? set.add(el.dataset.topic) : set.delete(el.dataset.topic);
      saveSettings({ enabledTopics: TOPICS.map((t) => t.id).filter((id) => set.has(id)) });
    } else if (el.id === 'restore-file' && el.files[0]) {
      const f = el.files[0];
      f.text()
        .then((txt) => {
          const r = importData(JSON.parse(txt));
          paint();
          return alertDialog('Khôi phục thành công', `Đã thêm ${r.added} bài. Lịch sử hiện có ${r.total} bài. Đã thêm ${r.bonusAdded} lần thưởng, ${r.payoutAdded} lần trả thưởng.`, '✅');
        })
        .catch((err) => alertDialog('Không khôi phục được', err instanceof SyntaxError ? 'File bị hỏng hoặc không phải file JSON.' : err.message, '⚠️'));
    }
  }

  root.onclick = onClick;
  root.onchange = onChange;
  paint();
  return () => {
    root.onclick = null;
    root.onchange = null;
  };
}
