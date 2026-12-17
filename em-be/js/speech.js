/**
 * Trang "Hành trình của em" – đọc nội dung bằng giọng tiếng Việt (Web Speech API).
 * (iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt)
 */

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let viVoice = null;

function pickVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  viVoice = voices.find((v) => v.lang === 'vi-VN') || voices.find((v) => v.lang?.toLowerCase().startsWith('vi')) || null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

/** Máy có giọng tiếng Việt thì mới hiện nút Nghe. */
export const canSpeak = () => !!synth && !!viVoice;

/** Đổi đơn vị, bỏ emoji để đọc tự nhiên. */
export function toSpeech(text) {
  return String(text)
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ' ')
    .replace(/(\d)\s*mm(?![\p{L}\p{N}])/gu, '$1 mi-li-mét')
    .replace(/(\d)\s*cm(?![\p{L}\p{N}])/gu, '$1 xăng-ti-mét')
    .replace(/(\d)\s*kg(?![\p{L}\p{N}])/gu, '$1 ki-lô-gam')
    .replace(/(\d)\s*ml(?![\p{L}\p{N}])/gu, '$1 mi-li-lít')
    .replace(/(\d)\s*g(?![\p{L}\p{N}])/gu, '$1 gam')
    .replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g, (_, d, m, y) => `ngày ${+d} tháng ${+m} năm ${y}`)
    .replace(/(\d{1,2})\/(\d{1,2})(?![\d/])/g, (_, d, m) => `ngày ${+d} tháng ${+m}`)
    .replace(/[“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speak(text) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(toSpeech(text));
  u.lang = 'vi-VN';
  if (viVoice) u.voice = viVoice;
  u.rate = 0.9;
  u.pitch = 1.05;
  synth.speak(u);
}

export function stopSpeaking() {
  synth?.cancel();
}
