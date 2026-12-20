/**
 * Trang "Ôn Tiếng Anh lớp 2" – hai đồng hồ và việc đi tới / đi lùi (hàm thuần, nhận `now` làm tham số).
 *
 * Phiên làm bài (session):
 *   ids         các mục theo thứ tự trong bài
 *   startedAt, endsAt   mốc bắt đầu và mốc hết giờ của CẢ BÀI (không bao giờ dời)
 *   frontier    mục đang làm (mục xa nhất đã tới); = ids.length khi đã đi hết
 *   view        mục đang xem; = ids.length là màn hình "đã đi hết"
 *   itemEndsAt  mốc hết giờ của mục đang làm; null khi đang xem lại hoặc đã đi hết
 *   itemLeftMs  thời gian còn lại của mục đang làm, dùng khi đồng hồ mục tạm dừng
 */

export const RULES = {
  word: { count: 20, itemMs: 60_000 },
  sentence: { count: 5, itemMs: 180_000 },
};
export const ITEM_WARN_MS = 10_000;
export const EXAM_WARN_MS = 60_000;
/** Hết giờ mục mà xử lý trễ hơn mức này nghĩa là trang vừa bị ẩn, không phải trễ nhịp đồng hồ. */
const LATE_MS = 1_500;

export function start(type, ids, now) {
  const { itemMs } = RULES[type];
  return {
    type, ids, startedAt: now, endsAt: now + ids.length * itemMs,
    frontier: 0, view: 0, itemLeftMs: itemMs, itemEndsAt: now + itemMs,
  };
}

export const isDone = (s) => s.frontier >= s.ids.length;
export const isReviewing = (s) => s.view < s.frontier;
export const examLeft = (s, now) => Math.max(0, s.endsAt - now);
export const itemLeft = (s, now) => (s.itemEndsAt === null ? s.itemLeftMs : Math.max(0, s.itemEndsAt - now));
/** Số mục đã mở. */
export const reached = (s) => Math.min(s.frontier + 1, s.ids.length);
export const usedSec = (s, now) => Math.round((Math.min(now, s.endsAt) - s.startedAt) / 1000);

/** Mở mục kế tiếp, đồng hồ mục tính từ mốc `from`. */
function advance(s, from) {
  const frontier = s.frontier + 1;
  const done = frontier >= s.ids.length;
  const { itemMs } = RULES[s.type];
  return { ...s, frontier, view: frontier, itemLeftMs: done ? 0 : itemMs, itemEndsAt: done ? null : from + itemMs };
}

/** Chuyển tới một mục đã mở: rời mục đang làm thì đồng hồ mục tạm dừng, trở về thì chạy tiếp. */
export function goTo(s, index, now) {
  const view = Math.max(0, Math.min(index, s.frontier));
  if (view === s.view) return s;
  const itemLeftMs = itemLeft(s, now);
  return { ...s, view, itemLeftMs, itemEndsAt: view === s.frontier && !isDone(s) ? now + itemLeftMs : null };
}

export const back = (s, now) => goTo(s, s.view - 1, now);

export function next(s, now) {
  if (isReviewing(s)) return goTo(s, s.view + 1, now);
  return isDone(s) ? s : advance(s, now);
}

/**
 * Một nhịp đồng hồ.
 * @param {number} prev  thời điểm của nhịp trước (để biết vừa qua mốc nào)
 * @returns {{ session, timeUp: boolean, advanced: boolean, sound: string|null }}
 *   sound: examEnd | examWarn | itemEnd | itemWarn – trùng lúc thì âm thanh của bài được ưu tiên.
 */
export function tick(s, prev, now) {
  if (now >= s.endsAt) return { session: s, timeUp: true, advanced: false, sound: 'examEnd' };
  const crossed = (at) => prev < at && at <= now;
  let session = s;
  let sound = null;
  if (s.itemEndsAt !== null) {
    if (now >= s.itemEndsAt) {
      // Trễ nhịp bình thường: nối liền từ mốc cũ để 20 mục khớp đúng 20 phút.
      // Trang vừa bị ẩn: chỉ sang MỘT mục, mục đó có đủ giờ kể từ lúc quay lại.
      session = advance(s, now - s.itemEndsAt < LATE_MS ? s.itemEndsAt : now);
      sound = 'itemEnd';
    } else if (crossed(s.itemEndsAt - ITEM_WARN_MS)) sound = 'itemWarn';
  }
  if (crossed(s.endsAt - EXAM_WARN_MS)) sound = 'examWarn';
  return { session, timeUp: false, advanced: session !== s, sound };
}

/** 63000 → "1:03" (làm tròn lên để bắt đầu từ đúng 20:00 và hết ở 0:00). */
export function clock(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

/** 1000 → "16 phút 40 giây" */
export function duration(sec) {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return [m ? `${m} phút` : '', r || !m ? `${r} giây` : ''].filter(Boolean).join(' ');
}
