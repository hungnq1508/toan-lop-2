# 🦉 Bé học Toán lớp 2

Web học toán dạng **bài kiểm tra ngắn** cho học sinh lớp 2 (chương trình GDPT 2018, bộ sách *Kết nối tri thức với cuộc sống*, đủ học kì 1 và học kì 2), tối ưu cho **Safari/Chrome trên iPad**.
Không cần đăng nhập, không máy chủ, không quảng cáo, không thu thập dữ liệu, **chạy được khi không có mạng** (PWA).

- Yêu cầu chi tiết: [`requirement.md`](requirement.md)
- Hướng dẫn đưa lên GitHub Pages và cài lên iPad: [`DEPLOY.md`](DEPLOY.md)

> Kho này còn có hai **trang độc lập** không liên quan tới việc học Toán:
> - [`tieng-anh.html`](tieng-anh.html) – **"Ôn Tiếng Anh lớp 2"**, nghe tiếng Việt rồi viết từ và câu tiếng Anh ra giấy (xem mục [Trang "Ôn Tiếng Anh lớp 2"](#trang-ôn-tiếng-anh-lớp-2)).
> - [`em-be.html`](em-be.html) – **"Hành trình của em"**, dòng thời gian em bé lớn lên trong bụng mẹ theo từng tuần, từng ngày cho anh/chị nhỏ theo dõi (xem mục [Trang "Hành trình của em"](#trang-hành-trình-của-em)).

## Tính năng

| Nhóm | Nội dung |
|---|---|
| 14 chủ đề × 3 mức độ | **Học kì 1:** Số đến 100 · Thành phần phép cộng, phép trừ · Cộng, trừ phạm vi 20 · Toán có lời văn (kèm câu đố "bẫy" tư duy) · Ki-lô-gam, lít · Cộng, trừ phạm vi 100 · Hình phẳng · Ngày, giờ, tháng. **Học kì 2:** Phép nhân, phép chia · Khối trụ, khối cầu · Số đến 1000 · Độ dài, tiền Việt Nam · Cộng, trừ phạm vi 1000 · Thống kê – xác suất. Nút **Chọn cả Học kì 1/2** để ôn theo học kì; chế độ **Tổng hợp** |
| Dạng câu hỏi | Trắc nghiệm 3–4 lựa chọn, điền số (bàn phím số tự vẽ), so sánh `>` `<` `=`, Đúng/Sai; hình minh hoạ SVG (tia số, đặt tính, đường gấp khúc, biểu đồ tranh, kiểm đếm, hộp bi, hình học, cân đĩa, cân đồng hồ, ca 1 lít, đồng hồ kim, tờ lịch, khối trụ/cầu, khối trăm – chục – đơn vị, tờ tiền, thước kẻ, nhóm bằng nhau) |
| Hình thức | **Luyện tập** (biết đúng/sai ngay, có giải thích) · **Kiểm tra** (lưới câu, sửa câu trước, nộp bài) · 10 hoặc 20 câu |
| Hiệu ứng | Âm "ting"/"boing", sao bay, huy hiệu chuỗi 5 câu đúng, pháo hoa + cúp vàng (≥ 90%), "Hoàn thành tốt" (60–<90%), "Thử thách thất bại" vui nhộn (< 60%) |
| Kết quả & lịch sử | Điểm thang 10 và %, xem lại bài, làm lại đề / câu sai / đề mới · lọc lịch sử, biểu đồ 10 lần gần nhất, chủ đề mạnh/yếu, bộ sưu tập huy hiệu |
| Phần thưởng: tiền "Ống heo" + phút chơi điện thoại | Bài **Kiểm tra** đề mới (10/20 câu) đạt từ 9 điểm được thưởng theo số câu × mức độ (bảng `REWARD_TABLE` trong `js/bonus.js`). Bé **tự chọn** gói 💰 Nhận tiền (1.000–6.000đ, kèm ít phút chơi) hoặc 🎮 Nhận phút chơi (2–12 phút, kèm ít tiền); chưa chọn thì giữ lại để chọn sau. Bố mẹ bật/tắt từng loại, **trả thưởng từng phần** (số bất kỳ) và đặt **giới hạn phút chơi mỗi ngày** trong Cài đặt. Ứng dụng chỉ ghi sổ, không xử lý tiền thật, không điều khiển điện thoại |
| Phụ huynh | Cổng câu hỏi người lớn, tên bé, âm thanh, giọng đọc, đồng hồ, bật/tắt chủ đề, sao lưu/khôi phục JSON, xoá lịch sử (xác nhận 2 lần) |
| Khác | Nghe đọc đề tiếng Việt (Web Speech API), lưu bài dở để làm tiếp, nhắc sao lưu mỗi tháng |

## Chạy thử trên máy

Cần một máy chủ tĩnh bất kỳ (ES modules không chạy được khi mở file trực tiếp):

```bash
npm run serve          # = python3 -m http.server 8080
# mở http://localhost:8080
```

Trên `localhost`, service worker được **tắt** để luôn thấy mã mới. Thêm `?sw` vào địa chỉ (`http://localhost:8080/?sw`) để thử chế độ ngoại tuyến.

## Kiểm thử

```bash
npm test               # Node 18+, không cần cài thêm gói
```

- Sinh ~1.500 câu cho **mỗi** chủ đề × mức độ và tính lại đáp án một cách độc lập (biểu thức có `+ − × :` và đơn vị đo, so sánh, đúng/sai, đặt tính, lời giải toán có lời văn, tia số, đường gấp khúc) – kể cả từ mô tả hình: giờ từ góc kim, thứ từ tờ lịch, tổng cân nặng, tổng tiền, đếm khối.
- Kiểm tra mọi số trong câu hỏi/đáp án nằm trong 0..100 (chủ đề học kì 1) hoặc 0..1000 (học kì 2), đáp án có trong lựa chọn, lựa chọn không trùng; đọc số đúng từ 0 đến 1000.
- Toán có lời văn: đọc lại đề và tự giải độc lập từng dạng câu đố "bẫy" rồi so với đáp án, đủ các dạng ở từng mức (`tests/word-problems.test.mjs`).
- Nâng cấp từ bản 1.2.0 giữ nguyên lịch sử, sao, huy hiệu, số dư; khôi phục file sao lưu cũ không tắt chủ đề mới; huy hiệu “Nhà thám hiểm” (`tests/kntt-upgrade.test.mjs`).
- Phần thưởng: bảng hai gói, điều kiện, chống cộng trùng, bé chọn gói (một lần), thưởng chờ chọn, trả thưởng từng phần, giới hạn phút mỗi ngày (cả ranh giới ngày), nâng cấp dữ liệu v2 → v3 giữ nguyên số dư, gộp sao lưu (file v1, v2, v3), kịch bản mẫu trong tài liệu yêu cầu.
- Kiểm tra `service-worker.js` liệt kê đủ file, chỉ dùng đường dẫn tương đối, không có liên kết ra ngoài.

## Cấu trúc thư mục

```
index.html  manifest.json  service-worker.js  .nojekyll
css/style.css                 giao diện (font Nunito nhúng sẵn)
js/app.js                     khởi động, điều hướng màn hình, đăng ký service worker
js/topics.js                  DANH MỤC CHỦ ĐỀ, nhóm học kì (thêm chủ đề mới ở đây)
js/quiz-engine.js             tạo đề, chấm điểm
js/generators/*.js            mỗi chủ đề là một module sinh câu hỏi độc lập
js/storage.js                 localStorage, sao lưu/khôi phục
js/bonus.js                   phần thưởng: bảng thưởng, bé chọn gói, trả thưởng từng phần, số dư tiền/phút
js/sound.js  js/speech.js     âm thanh, giọng đọc
js/effects.js  js/badges.js   hiệu ứng, huy hiệu
js/visuals.js  js/mascot.js   hình minh hoạ SVG, linh vật
js/visuals-kntt.js            hình cho chủ đề KNTT: cân, đồng hồ, lịch, khối, tiền, thước…
js/ui/*.js                    các màn hình
js/lib/confetti.module.js     canvas-confetti 1.9.3 (ISC)
data/questions/*.json         ngân hàng câu hỏi hình học (kèm SVG) và thống kê
assets/fonts  assets/icons    font Nunito (OFL), biểu tượng ứng dụng
tests/                        kiểm thử (Node test runner)
tools/                        script tạo lại ngân hàng hình học và biểu tượng
```

## Thêm chủ đề mới

1. Tạo `js/generators/<ten>.js`:
   ```js
   import { randInt, pickForm, q } from './utils.js';
   const LEVELS = { 1: [/* hàm sinh câu */], 2: [...], 3: [...] };
   export default {
     id: 'ten-chu-de', order: 15, semester: 2, max: 1000, name: 'Tên chủ đề', icon: '✨', color: '#9333ea',
     generate(level) { return pickForm(LEVELS[level])(); },
   };
   ```
   Mỗi hàm sinh trả về một câu hỏi theo quy ước ở đầu `js/generators/utils.js`. `semester` (1 | 2) quyết định nhóm học kì; `max` là số lớn nhất trong đề (100 hoặc 1000) – kiểm thử phạm vi số và độ dài bàn phím số dùng giá trị này. Với số lớn hơn 100, truyền `{ max }` cho `numberChoices`.
2. Thêm 1 dòng `import` và tên module vào mảng `TOPICS` trong `js/topics.js`.
3. Thêm đường dẫn file vào `PRECACHE` và **tăng `CACHE_VERSION`** trong `service-worker.js`.
4. Chạy `npm test` (test tự động kiểm tra chủ đề mới; loại hình minh hoạ mới cần thêm cách kiểm tra trong `verifyVisual` của `tests/generators.test.mjs`).

Chủ đề mới sẽ tự động được bật cho bé ở máy đã cài bản cũ (xem `knownTopics` trong `js/storage.js`).

## Cập nhật phiên bản

1. Sửa mã → `npm test`.
2. Tăng `CACHE_VERSION` trong `service-worker.js` (và `APP_VERSION` trong `js/ui/settings.js`).
3. Đưa lên GitHub (xem `DEPLOY.md`). Trên iPad: đóng hẳn ứng dụng rồi mở lại.

## Ghi chú kỹ thuật

- **Âm thanh** được tổng hợp bằng Web Audio API (không cần file, không vướng bản quyền, 0 KB). Muốn dùng file `.mp3` (ví dụ từ Pixabay/Mixkit): chép vào `assets/sounds/` và khai báo trong `SOUND_FILES` ở `js/sound.js` (hướng dẫn trong file).
- **Đồ vật để đếm và biểu đồ tranh** dùng emoji (hiển thị rất đẹp trên iPad); hình học, tia số, đặt tính, kiểm đếm, hộp bi, biểu đồ cột dùng SVG.
- Lịch sử chỉ lưu **mô tả** hình (không lưu cả hình) nên rất nhẹ; giữ chi tiết 500 bài gần nhất.
- Dữ liệu Safari, Chrome và biểu tượng trên Màn hình chính **lưu riêng** – hãy để bé luôn mở từ một biểu tượng.
- Không đưa tên thật/ảnh của bé vào mã nguồn (kho GitHub Pages miễn phí là công khai). Tên bé chỉ nhập trong Cài đặt và lưu trên iPad.

## Trang "Hành trình của em"

Trang độc lập `em-be.html` (cùng cấp `index.html`), mã trong thư mục `em-be/`. Không có nút qua lại với ứng dụng Toán, không dùng mã của ứng dụng Toán (chỉ dùng chung file font `assets/fonts/` và thư viện pháo hoa `js/lib/confetti.module.js`), dữ liệu lưu ở khoá `emb:data` (ứng dụng Toán dùng `tl2:`), sao lưu riêng.

| Nhóm | Nội dung |
|---|---|
| Dòng thời gian dọc | Mốc "Ngày đầu tiên" rồi tuần 3 → 40 (thêm 41, 42 nếu em chưa ra), chia 3 giai đoạn có màu. Tuần thai tính như bác sĩ (ngày bắt đầu = 2 tuần 0 ngày, ngày dự sinh = ngày bắt đầu + 266 ngày, hoặc ngày bác sĩ nhập). Tự cuộn tới tuần hiện tại |
| Thẻ tuần | Hình em bé (6 dáng SVG tự vẽ), to bằng quả gì, dài (thước kẻ cm / so với thước 20 cm), nặng (kèm vật so sánh), em làm được gì, bí mật vui, việc anh/chị làm cho em, nhãn mốc đặc biệt và ngày lễ, nút 🔊 nghe đọc |
| Hộp quà | Tuần chưa tới là hộp quà bí mật (ghi ngày mở, còn mấy ngày); tuần mới mở bằng hiệu ứng mở quà một lần |
| Sinh nhật con | Mốc nổi bật nhất trang, luôn hiện kèm đếm ngược; đúng ngày có màn hình chúc mừng (pháo hoa, nhạc, lời nhắn "từ em" và lời chúc của bố mẹ) |
| Bố mẹ (⚙️, có cổng hỏi phép nhân) | Ngày bắt đầu, ngày dự sinh theo bác sĩ, ngày sinh của con, tên ở nhà, anh/chị, em trai/gái (đổi màu), ngày đặc biệt khác, ghi nhận em chào đời, sao lưu/khôi phục, xoá dữ liệu |

- **Thông tin riêng không nằm trong mã nguồn**: ngày IUI, ngày sinh của con… chỉ nhập trong Cài đặt trên iPad (kiểm thử chặn việc ghi ngày cụ thể vào mã).
- **Nội dung từng tuần** ở `em-be/js/weeks.js` (chỉ là dữ liệu). Số đo là số trung bình tham khảo, **cần đối chiếu với nguồn y khoa** trước khi dùng (ghi chú ở đầu file).
- Từ bản 1.1.0, mỗi mốc tuần có mục **"🍽️ Mẹ ăn gì cho em lớn?"** (trường `food` trong `em-be/js/weeks.js`): 2–3 món ăn, một câu cho bé và một dòng chữ nhỏ cho bố mẹ. Chỉ là gợi ý chung, **cần đối chiếu nguồn dinh dưỡng** và theo lời khuyên của bác sĩ.
- Từ bản 1.2.0, giữa hai mốc tuần có **sáu mốc ngày** (từ tuần 11), mỗi ngày một kiểu quà nhỏ: 🔍 nhìn em thật gần, 🎨 cùng làm, 💬 em thì thầm, 🤔 đoán xem, 🐘 em bé muôn loài, 🎀 hé lộ ngày mai. Chỉ tuần hiện tại bung ra trên dòng thời gian, tuần đã qua xem lại trong thẻ tuần. Nội dung ở `em-be/js/days.js`. Câu 🎀 đố về `size` của tuần sau, nên đổi `size` trong `weeks.js` thì phải sửa câu đố tương ứng.
- Thử trên máy: `npm run serve` rồi mở `http://localhost:8080/em-be.html?ngay=2027-01-01` (tham số `ngay` giả lập ngày hôm nay, chỉ có tác dụng trên `localhost`).
- Kiểm thử: `tests/em-be.test.mjs` (tính tuần, mốc sinh nhật, trạng thái mốc, kiểm tra ngày nhập, nội dung an toàn cho trẻ, sao lưu, tính độc lập với ứng dụng Toán, service worker).
- Biểu tượng: `python3 tools/make-em-be-icons.py`.
- Cập nhật trang Em bé cũng phải **tăng `CACHE_VERSION`** trong `service-worker.js` (dùng chung) và `EMB_VERSION` trong `em-be/js/main.js`.

## Trang "Ôn Tiếng Anh lớp 2"

Trang độc lập `tieng-anh.html` (cùng cấp `index.html`), mã trong thư mục `tieng-anh/`. Chỉ dùng chung file font và service worker; dữ liệu lưu ở khoá `ta2:data`.

| Bài | Nội dung |
|---|---|
| ✏️ Từ vựng | 20 trong 24 từ của Unit 1–8, mỗi từ 1 phút, cả bài 20 phút. Từ vắng mặt lần trước chắc chắn có ở lần sau; từ bé tự chấm ✗ được ưu tiên |
| 📝 Câu | 5 trong 48 câu, thuộc 5 unit khác nhau, mỗi câu 3 phút, cả bài 15 phút |

- Khi làm bài chỉ hiện và đọc tiếng Việt. Hết giờ một mục thì chuông kêu và tự sang mục sau. Đi lùi để xem lại thì đồng hồ của mục đang làm tạm dừng, đồng hồ cả bài vẫn chạy. Cuối bài hiện đáp án để bé tự chấm ✓ / ✗ (không bắt buộc).
- Từ bản 1.1.0: nút **🗣️ Giọng đọc** ở trang chủ để nghe thử và chọn giọng tiếng Việt có trên máy, lựa chọn được nhớ cho lần sau (`viVoice` trong `ta2:data`).
- **Sửa nội dung**: chỉ sửa `tieng-anh/js/content.js`, **không đổi `id`** đã phát hành. Nội dung lấy từ giáo án trên mạng, **cần đối chiếu với sách của bé**. Thêm hoặc bớt từ, câu thì sửa số lượng trong `tests/tieng-anh.test.mjs`.
- Luật giờ ở `tieng-anh/js/timer.js`, cách chọn đề ở `tieng-anh/js/picker.js` (hàm thuần, kiểm thử trong `tests/tieng-anh.test.mjs`).
- Biểu tượng: `python3 tools/make-tieng-anh-icons.py`.
- Cập nhật trang này cũng phải **tăng `CACHE_VERSION`** trong `service-worker.js` (dùng chung) và `TA_VERSION` trong `tieng-anh/js/main.js`.

## Giấy phép

Mã nguồn: chưa kèm file LICENSE (chủ sản phẩm tự chọn trước khi công khai). Font Nunito: SIL Open Font License (`assets/fonts/OFL.txt`). canvas-confetti: ISC (`js/lib/confetti.LICENSE.txt`).
