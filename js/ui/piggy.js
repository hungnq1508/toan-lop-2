/**
 * Màn hình "Ống heo" – bé xem tiền thưởng và kho phút chơi đã tích được.
 * Chỉ để xem: bé không tự trả thưởng hay tự trừ phút được.
 * Bố mẹ trả thưởng trong Cài đặt (sau cổng phụ huynh).
 */
import { getHistoryItem } from '../storage.js';
import { REWARD_TABLE, getBonusSummary, rewardModes, formatVnd, formatMinutes, formatHours } from '../bonus.js';
import { LEVELS, levelName } from '../topics.js';
import { topBar, esc, fmtDate, fmtScore } from './dom.js';
import { topicsLabel } from './result.js';
import { rewardTagHtml, resolvePendingRewards } from './reward-choice.js';

/** Loại thưởng hiện trên màn hình: loại đang bật (tắt cả hai thì hiện cả hai để còn xem số dư). */
function visibleModes() {
  const m = rewardModes();
  return m.money || m.minutes ? m : { money: true, minutes: true };
}

/** Bảng thưởng đơn giản (dùng chung cho Ống heo và Cài đặt). */
export function rewardTableHtml(modes = visibleModes()) {
  const both = modes.money && modes.minutes;
  const head = both
    ? '<th>💰 Chọn tiền</th><th>🎮 Chọn phút chơi</th>'
    : modes.money ? '<th>💰 Tiền thưởng</th>' : '<th>🎮 Phút chơi</th>';
  const cells = (o) => {
    if (both) {
      return `<td><b>${formatVnd(o.money.amount)}</b> <small>+ ${o.money.minutes} phút</small></td>
        <td><b>${o.minutes.minutes} phút</b> <small>+ ${formatVnd(o.minutes.amount)}</small></td>`;
    }
    return modes.money ? `<td><b>${formatVnd(o.money.amount)}</b></td>` : `<td><b>${o.minutes.minutes} phút</b></td>`;
  };
  const rows = Object.keys(REWARD_TABLE).flatMap((n) =>
    LEVELS.map((l) => `<tr><th>${n} câu · ${l.icon} ${esc(l.name)}</th>${cells(REWARD_TABLE[n][l.id])}</tr>`),
  );
  return `<table class="bonus-table"><thead><tr><th>Bài (đạt từ 9 điểm)</th>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/** Danh sách các lần bố mẹ đã trả thưởng: ngày · loại · số lượng · ghi chú. */
export function payoutListHtml(payouts) {
  if (!payouts.length) return '<p class="empty">Chưa có lần trả thưởng nào.</p>';
  return `<ul class="payout-list">${payouts.map((p) => `
    <li><span class="po-date">${fmtDate(p.at)}</span>
      <b class="po-amount po-${p.unit}">${p.unit === 'minutes' ? `🎮 ${esc(formatMinutes(p.amount))}` : `💰 ${formatVnd(p.amount)}`}</b>
      ${p.note ? `<span class="po-note">${esc(p.note)}</span>` : ''}</li>`).join('')}</ul>`;
}

/** Dòng phụ dưới kho phút: giới hạn hôm nay và số phút đã chơi. */
export function todayLimitText(m) {
  return m.limit > 0
    ? `Hôm nay được chơi tối đa <b>${m.limit} phút</b> · đã chơi <b>${m.paidToday} phút</b>`
    : `Không giới hạn mỗi ngày · hôm nay đã chơi <b>${m.paidToday} phút</b>`;
}

export function render(root, { go }) {
  const modes = visibleModes();
  const enabled = rewardModes();
  const s = getBonusSummary();
  const recent = s.recentEarns.filter((t) => rewardTagHtml(t, modes));
  const payouts = s.payouts.filter((p) => modes[p.unit]);
  const pending = enabled.money || enabled.minutes ? s.pending.length : 0;
  const empty = !s.money.balance && !s.minutes.balance && !recent.length && !payouts.length && !s.pending.length;
  const what = modes.money && modes.minutes ? 'tiền hoặc phút chơi' : modes.money ? 'tiền thưởng' : 'phút chơi';

  root.innerHTML = `
  <div class="screen piggy">
    ${topBar({ back: 'home', title: 'Ống heo của bé' })}
    <main class="piggy-main">
      <section class="reward-hero ${empty ? 'is-empty' : ''}">
        ${modes.money ? `<div class="reward-box rb-money">
            <div class="rb-ico" aria-hidden="true">🐷</div>
            <div class="rb-label">Ống heo</div>
            <div class="rb-value">${formatVnd(s.money.balance)}</div>
            <p class="rb-sub">Đã nhận từ trước tới nay: <b>${formatVnd(s.money.paid)}</b></p>
          </div>` : ''}
        ${modes.minutes ? `<div class="reward-box rb-minutes">
            <div class="rb-ico" aria-hidden="true">🎮</div>
            <div class="rb-label">Kho phút chơi</div>
            <div class="rb-value">${s.minutes.balance} phút</div>
            ${s.minutes.balance >= 60 ? `<div class="rb-conv">(${esc(formatHours(s.minutes.balance))})</div>` : ''}
            <p class="rb-sub">${todayLimitText(s.minutes)}</p>
          </div>` : ''}
      </section>

      ${pending ? `<button class="btn btn-big btn-orange pending-btn" data-act="pending">🎁 Chọn ${pending} phần thưởng đang chờ</button>` : ''}

      ${empty ? `<section class="panel piggy-empty">
          <p class="piggy-tip">Làm bài <b>📝 Kiểm tra</b> đạt từ <b>9 điểm</b> để nhận ${what} nhé!</p>
          ${rewardTableHtml(modes)}
        </section>` : `
      <section class="panel"><h2>🎁 Lần thưởng gần đây</h2>
        ${recent.length ? `<ul class="h-list">${recent.map((t) => {
          const has = !!getHistoryItem(t.historyId);
          return `<li><button class="h-item earn-item" data-id="${esc(t.historyId)}" ${has ? '' : 'disabled'}>
            <span class="earn-ico" aria-hidden="true">${t.choice === 'minutes' ? '🎮' : '💰'}</span>
            <span class="h-info"><b>${esc(topicsLabel(t.topics || []))}</b>
              <small>${fmtDate(t.at)} · ${levelName(t.level)} · ${t.count} câu · ${fmtScore(t.score10 ?? '')} điểm</small>
              ${rewardTagHtml(t, modes)}</span>
          </button></li>`;
        }).join('')}</ul>` : '<p class="empty">Chưa có lần nhận thưởng nào.</p>'}
      </section>
      <details class="panel payout-panel">
        <summary><h2>🤝 Các lần bố mẹ đã trả thưởng</h2></summary>
        ${payoutListHtml(payouts)}
      </details>
      <section class="panel"><h2>📋 Mức thưởng</h2>${rewardTableHtml(modes)}</section>`}
    </main>
  </div>`;

  root.onclick = async (e) => {
    if (e.target.closest('[data-act="home"]')) return go('home');
    if (e.target.closest('[data-act="pending"]')) {
      await resolvePendingRewards();
      if (root.querySelector('.piggy')) go('piggy');
      return;
    }
    const item = e.target.closest('[data-id]');
    if (item && !item.disabled) {
      const entry = getHistoryItem(item.dataset.id);
      if (entry) go('review', { entry, back: 'piggy' });
    }
  };
  return () => (root.onclick = null);
}
