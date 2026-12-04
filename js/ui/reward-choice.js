/**
 * Hộp "🎁 Bé chọn phần thưởng nào?" – dùng chung cho màn hình Kết quả, Màn hình chính và Ống heo.
 *
 * - Hai thẻ lớn 💰 Nhận tiền / 🎮 Nhận phút chơi → chạm một thẻ → xác nhận [Đồng ý] / [Chọn lại].
 * - Không có nút đóng, không đóng khi chạm ra ngoài. Tải lại trang thì phần thưởng vẫn chờ chọn.
 * - Làm nổi gói bé chọn lần trước nhưng không chọn sẵn, không gợi ý nên chọn gói nào.
 * - Chỉ bật một loại thưởng → cộng ngay theo loại còn bật, không hỏi bé. Tắt cả hai → giữ nguyên.
 */
import { chooseReward, getPendingRewards, getBonusSummary, rewardModes, rewardParts, lastChoice, formatVnd, offersForUnits, unitsFor } from '../bonus.js';
import { rewardPopup } from '../effects.js';
import { play } from '../sound.js';
import { topicName, levelName } from '../topics.js';
import { esc, fmtScore } from './dom.js';

const minText = (n) => `${n} phút chơi`;

/** Mô tả gói: "🎮 4 phút chơi + 500đ" / "💰 2.000đ + 1 phút chơi". */
function packText(unit, p) {
  return unit === 'money' ? `💰 ${formatVnd(p.amount)} + ${minText(p.minutes)}` : `🎮 ${minText(p.minutes)} + ${formatVnd(p.amount)}`;
}

function cardHtml(unit, p, last) {
  const isMoney = unit === 'money';
  return `<button class="rc-card rc-${unit} ${last === unit ? 'is-last' : ''}" data-pick="${unit}" aria-pressed="false">
    ${last === unit ? '<span class="rc-last">Lần trước bé chọn</span>' : ''}
    <span class="rc-ico" aria-hidden="true">${isMoney ? '💰' : '🎮'}</span>
    <b class="rc-name">${isMoney ? 'NHẬN TIỀN' : 'NHẬN PHÚT CHƠI'}</b>
    <span class="rc-main">${isMoney ? formatVnd(p.amount) : `${p.minutes} phút`}</span>
    <small class="rc-extra">(kèm ${isMoney ? minText(p.minutes) : formatVnd(p.amount)})</small>
  </button>`;
}

async function celebrate(tx, modes) {
  const s = getBonusSummary();
  await rewardPopup(tx, { money: s.money.balance, minutes: s.minutes.balance }, modes);
}

/**
 * Mở hộp chọn cho một thưởng đang chờ chọn.
 * @param {object} tx  giao dịch earn có choice === null
 * @returns {Promise<object|null>} giao dịch sau khi chọn; null nếu không cộng được (đã chọn / tắt cả hai loại)
 */
export async function openRewardChoice(tx) {
  const modes = rewardModes();
  if (!modes.money && !modes.minutes) return null;
  if (!modes.money || !modes.minutes) {
    const done = chooseReward(tx.historyId, null);
    if (done) await celebrate(done, modes);
    return done;
  }
  const offers = tx.offers || offersForUnits(tx.k || unitsFor(tx.count, tx.level));
  const last = lastChoice();
  const topics = tx.topics || [];
  const label = topics.length > 1 ? `Tổng hợp (${topics.length} chủ đề)` : topicName(topics[0]) || 'Bài Kiểm tra';

  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'modal reward-choice';
    el.innerHTML = `<div class="modal-card rc-card-wrap" role="dialog" aria-modal="true" aria-labelledby="rc-title">
      <h2 id="rc-title" class="rc-title">🎁 Bé chọn phần thưởng nào?</h2>
      <p class="rc-sub">${esc(label)} · ${esc(levelName(tx.level))} · ${tx.count} câu · ${fmtScore(tx.score10 ?? '')} điểm</p>
      <div class="rc-cards">${cardHtml('money', offers.money, last)}${cardHtml('minutes', offers.minutes, last)}</div>
      <div class="rc-confirm" hidden>
        <p class="rc-question"></p>
        <div class="modal-actions">
          <button class="btn btn-gray" data-r="back">Chọn lại</button>
          <button class="btn btn-green" data-r="ok">Đồng ý</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(el);
    const confirmBox = el.querySelector('.rc-confirm');
    let picked = null;
    let busy = false;

    function select(unit) {
      picked = unit;
      el.querySelectorAll('[data-pick]').forEach((b) => {
        b.classList.toggle('selected', b.dataset.pick === unit);
        b.classList.toggle('dim', !!unit && b.dataset.pick !== unit);
        b.setAttribute('aria-pressed', String(b.dataset.pick === unit));
      });
      confirmBox.hidden = !unit;
      if (unit) {
        el.querySelector('.rc-question').innerHTML = `Bé chọn <b>${esc(packText(unit, offers[unit]))}</b> nhé?`;
        el.querySelector('[data-r="ok"]').focus();
      }
    }

    el.addEventListener('click', async (e) => {
      if (busy) return;
      const card = e.target.closest('[data-pick]');
      if (card) {
        play('tap');
        return select(card.dataset.pick);
      }
      const r = e.target.closest('[data-r]')?.dataset.r;
      if (r === 'back') {
        play('tap');
        return select(null);
      }
      if (r === 'ok' && picked) {
        busy = true;
        const done = chooseReward(tx.historyId, picked);
        el.remove();
        if (done) await celebrate(done, modes);
        resolve(done);
      }
    });
  });
}

/**
 * Lần lượt mở hộp chọn cho mọi thưởng đang chờ, cũ nhất trước.
 * @returns {Promise<number>} số phần thưởng đã chọn xong
 */
export async function resolvePendingRewards() {
  let n = 0;
  for (const tx of getPendingRewards()) {
    if (!(await openRewardChoice(tx))) break;
    n++;
  }
  return n;
}

/**
 * Nhãn phần thưởng của một bài (Lịch sử, Xem lại bài, Ống heo):
 * "🎮 +6 phút · 💰 +1.000đ" (gói được chọn in đậm, đứng trước) hoặc "🎁 Chưa chọn thưởng".
 * Loại thưởng đang tắt thì không hiện. Trả về '' nếu không có gì để hiện.
 */
export function rewardTagHtml(tx, modes = rewardModes(), { pendingText = '🎁 Chưa chọn thưởng' } = {}) {
  if (!tx || (!modes.money && !modes.minutes)) return '';
  if (tx.choice === null) return `<span class="bonus-tag is-pending">${esc(pendingText)}</span>`;
  const parts = rewardParts(tx, modes);
  if (!parts.length) return '';
  return `<span class="bonus-tag">${parts.map((p) => `<span class="${p.chosen ? 'rw-chosen' : 'rw-other'}">${p.icon} ${esc(p.text)}</span>`).join(' · ')}</span>`;
}

/** Dải thông báo "🎁 Bé còn N phần thưởng chưa chọn" (màn hình chính). */
export function pendingBannerHtml(n) {
  if (!n) return '';
  return `<button class="pending-banner" data-act="pending">🎁 Bé còn <b>${n}</b> phần thưởng chưa chọn – chạm để chọn nhé!</button>`;
}
