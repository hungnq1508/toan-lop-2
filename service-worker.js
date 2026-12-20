/**
 * Service worker – cho phép chạy KHÔNG CẦN MẠNG sau lần tải đầu.
 * Dùng chung cho ba trang cùng thư mục: ứng dụng Toán (index.html) và hai trang độc lập
 * "Hành trình của em" (em-be.html), "Ôn Tiếng Anh lớp 2" (tieng-anh.html).
 *
 * ⚠️ MỖI LẦN CẬP NHẬT MÃ NGUỒN: tăng CACHE_VERSION để iPad nhận bản mới.
 * Thêm file mới (js, json, ảnh, âm thanh…) thì thêm vào PRECACHE
 * (chạy `npm test` để kiểm tra danh sách không thiếu/thừa file).
 */
const CACHE_VERSION = 'v2.1.0-em-be-1.2.0-tieng-anh-1.1.1';
const CACHE_NAME = `toan-lop-2-${CACHE_VERSION}`;

const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/storage.js',
  './js/sound.js',
  './js/speech.js',
  './js/effects.js',
  './js/badges.js',
  './js/bonus.js',
  './js/mascot.js',
  './js/visuals.js',
  './js/visuals-kntt.js',
  './js/topics.js',
  './js/quiz-engine.js',
  './js/lib/confetti.module.js',
  './js/generators/utils.js',
  './js/generators/numbers.js',
  './js/generators/terms.js',
  './js/generators/add-sub-20.js',
  './js/generators/add-sub-100.js',
  './js/generators/geometry.js',
  './js/generators/statistics.js',
  './js/generators/word-problems.js',
  './js/generators/mass-capacity.js',
  './js/generators/time.js',
  './js/generators/multiply-divide.js',
  './js/generators/solids.js',
  './js/generators/numbers-1000.js',
  './js/generators/length-money.js',
  './js/generators/add-sub-1000.js',
  './js/ui/dom.js',
  './js/ui/keypad.js',
  './js/ui/home.js',
  './js/ui/setup.js',
  './js/ui/quiz.js',
  './js/ui/result.js',
  './js/ui/history.js',
  './js/ui/settings.js',
  './js/ui/piggy.js',
  './js/ui/reward-choice.js',
  './data/questions/geometry.json',
  './data/questions/statistics.json',
  './assets/fonts/nunito-latin-400-normal.woff2',
  './assets/fonts/nunito-latin-700-normal.woff2',
  './assets/fonts/nunito-latin-900-normal.woff2',
  './assets/fonts/nunito-latin-ext-400-normal.woff2',
  './assets/fonts/nunito-latin-ext-700-normal.woff2',
  './assets/fonts/nunito-latin-ext-900-normal.woff2',
  './assets/fonts/nunito-vietnamese-400-normal.woff2',
  './assets/fonts/nunito-vietnamese-700-normal.woff2',
  './assets/fonts/nunito-vietnamese-900-normal.woff2',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-512-maskable.png',
  './assets/icons/apple-touch-icon.png',
  // Trang độc lập "Hành trình của em"
  './em-be.html',
  './em-be.webmanifest',
  './em-be/em-be.css',
  './em-be/js/main.js',
  './em-be/js/calc.js',
  './em-be/js/store.js',
  './em-be/js/weeks.js',
  './em-be/js/days.js',
  './em-be/js/art.js',
  './em-be/js/sound.js',
  './em-be/js/speech.js',
  './em-be/icons/apple-touch-icon.png',
  './em-be/icons/icon-192.png',
  './em-be/icons/icon-512.png',
  './em-be/icons/icon-512-maskable.png',
  // Trang độc lập "Ôn Tiếng Anh lớp 2"
  './tieng-anh.html',
  './tieng-anh.webmanifest',
  './tieng-anh/tieng-anh.css',
  './tieng-anh/js/main.js',
  './tieng-anh/js/content.js',
  './tieng-anh/js/picker.js',
  './tieng-anh/js/timer.js',
  './tieng-anh/js/view.js',
  './tieng-anh/js/store.js',
  './tieng-anh/js/sound.js',
  './tieng-anh/js/speech.js',
  './tieng-anh/icons/apple-touch-icon.png',
  './tieng-anh/icons/icon-192.png',
  './tieng-anh/icons/icon-512.png',
  './tieng-anh/icons/icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      // cache: 'reload' để luôn lấy bản mới nhất từ máy chủ khi cài bản mới
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('toan-lop-2-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Ưu tiên bộ nhớ đệm (chạy offline, mở nhanh); không có thì lấy từ mạng rồi lưu lại.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Mở trang: trả đúng trang được mở (index.html, em-be.html hoặc tieng-anh.html) từ bộ nhớ đệm;
  // trang lạ thì lấy từ mạng, mất mạng thì về ứng dụng Toán.
  if (req.mode === 'navigate') {
    event.respondWith(
      caches
        .match(req, { ignoreSearch: true })
        .then((cached) => cached || fetch(req).catch(() => caches.match('./index.html'))),
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
