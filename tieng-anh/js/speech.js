/**
 * Trang "Ôn Tiếng Anh lớp 2" – giọng đọc (Web Speech API).
 * (iPad: Cài đặt → Trợ năng → Đọc & Nói (máy cũ: Nội dung được đọc) → Giọng nói → Tiếng Việt)
 */

const synth = globalThis.speechSynthesis ?? null;
const REPEAT_GAP_MS = 1000;
let job = 0; // mỗi lần đọc hoặc dừng là một lượt mới, lượt cũ tự huỷ
let timer = 0;
let current = null; // giữ tham chiếu, nếu không trình duyệt có thể dọn mất và không báo đọc xong

let preferredVi = null; // voiceURI bố mẹ đã chọn

const code = (v) => v.lang.toLowerCase().replace('_', '-');
const sameLang = (all, lang) => all.filter((v) => code(v).split('-')[0] === lang);

/** Giọng đã chọn nếu máy còn giọng đó, không thì giọng mặc định của thứ tiếng này (hàm thuần). */
export function chooseVoice(all, lang, preferred = null) {
  const full = { vi: 'vi-vn', en: 'en-us' }[lang];
  const same = sameLang(all, lang);
  return (
    same.find((v) => v.voiceURI === preferred) ??
    same.find((v) => code(v) === full && v.default) ??
    same.find((v) => code(v) === full) ??
    same[0] ??
    null
  );
}

/** Danh sách { uri, name } để chọn; giọng trùng tên thì đánh số (hàm thuần). */
export function voiceOptions(all, lang) {
  const seen = {};
  return sameLang(all, lang).map((v) => {
    seen[v.name] = (seen[v.name] ?? 0) + 1;
    return { uri: v.voiceURI, name: seen[v.name] > 1 ? `${v.name} (${seen[v.name]})` : v.name };
  });
}

const voices = () => synth?.getVoices() ?? [];
const voice = (lang) => chooseVoice(voices(), lang, lang === 'vi' ? preferredVi : null);

export const setViVoice = (uri) => (preferredVi = uri);
export const viVoices = () => voiceOptions(voices(), 'vi');
export const currentViVoice = () => voice('vi')?.voiceURI ?? null;

/** Máy có giọng của thứ tiếng này ('vi' | 'en') không. */
export const canSpeak = (lang) => !!voice(lang);

/** Danh sách giọng tải xong muộn hơn trang. */
export const onVoices = (fn) => synth?.addEventListener?.('voiceschanged', fn);

export function stopSpeaking() {
  job++;
  clearTimeout(timer);
  synth?.cancel();
}

/** Đọc `times` lần, cách nhau khoảng 1 giây, bắt đầu sau `delay` ms. */
export function speak(text, { lang = 'vi', times = 1, delay = 0 } = {}) {
  stopSpeaking();
  const v = voice(lang);
  if (!v) return;
  const mine = job;
  const say = (left) => {
    if (mine !== job) return;
    current = new SpeechSynthesisUtterance(text);
    current.voice = v;
    current.lang = v.lang;
    current.rate = 0.85;
    current.onend = () => {
      if (mine === job && left > 1) timer = setTimeout(() => say(left - 1), REPEAT_GAP_MS);
    };
    synth.speak(current);
  };
  // Không hẹn giờ khi delay = 0: lần đọc đầu trên iPad phải nằm trong sự kiện chạm.
  if (delay) timer = setTimeout(() => say(times), delay);
  else say(times);
}
