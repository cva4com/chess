# Test: 001 — Trang web Chess A4

- Đồng bộ với spec: CR-3

## Test tự động

- **Framework:** Vitest, Playwright, thêm ở T2 theo cấu hình của Rubik A4.
- **Lệnh chạy:** `npm test` · `npm run test:e2e` · `npm run i18n:check -- --fail-on=stale`

| # | Test sẽ viết | Loại | AC |
|---|---|---|---|
| U-1 | Luật đặc biệt và các kiểu hoà | Vitest | AC-29 |
| U-2 | 30 ván kinh điển: mọi nước hợp lệ, kết quả khớp | Vitest | AC-24 |
| U-3 | Đọc PGN nhiều ván, PGN lỗi chỉ đúng nước sai | Vitest | AC-25 |
| U-4 | Mọi mẫu bàn cờ đúng định dạng, đủ 12 quân, đủ tương phản | Vitest | AC-5, AC-14, AC-16 |
| U-5 | Câu lệnh gõ và nói: bảng câu mẫu theo ngôn ngữ, câu mơ hồ | Vitest | AC-21 |
| U-6 | Chọn lời thoại: đủ sự kiện, không lặp câu gần đây, đủ ngôn ngữ | Vitest | AC-18, AC-20 |
| U-10 | Giọng nói: nguồn lỗi thì chuyển nguồn sau, đúng thứ tự, không đọc chồng | Vitest | AC-19, AC-46 |
| U-11 | Mọi thư mục nhân vật đúng định dạng, đủ lời thoại, có giấy phép giọng | Vitest | AC-47 |
| U-7 | A4 Engine: perft khớp số chuẩn; 100 ván với bot ngẫu nhiên | Vitest | AC-32 |
| U-8 | Dữ liệu khai cuộc và cờ thế: mọi nước hợp lệ | Vitest | AC-38, AC-41 |
| U-9 | Bộ lấy giải đấu: nguồn lỗi thì giữ dữ liệu cũ | Vitest | AC-27 |
| E-1 | Chơi 10 nước với máy bằng chuột, chạm, bàn phím | Playwright | AC-3, AC-30 |
| E-2 | Đổi góc nhìn, mẫu bàn cờ giữa ván, thế cờ giữ nguyên | Playwright | AC-13 |
| E-3 | Tải lại trang, mất mạng: ván dở vẫn còn, máy vẫn chơi | Playwright | AC-6, AC-7 |
| E-4 | Logo, đổi ngôn ngữ, `hreflang`, không tràn ở 360 px | Playwright | AC-2, AC-3, AC-9 |
| E-5 | Link mua sắm có `rel` đúng | Playwright | AC-44 |
| E-6 | Hai trình duyệt chơi qua link, ngắt rồi nối lại | Playwright | AC-35 |
| E-7 | `ar`, `fa`, `ur`: `dir="rtl"`, không tràn, ô a1 vẫn ở góc trái dưới | Playwright | AC-11 |
| E-8 | Không tải model giọng AI khi chưa bật | Playwright | AC-48 |
| L-1 | Lighthouse mobile từ 90 điểm | Lighthouse | AC-8 |

**Đã viết (đợt 1):** U-1, U-4, U-5, U-11, E-2; một phần E-1, E-3, E-4. Nằm ở `tests/unit/`, `tests/e2e/`. Lần chạy gần nhất: 2026-12-31 17:05 · ✅ 60 Pass · ❌ 0 Fail.

**Bruno:** không áp dụng, dự án không có API riêng. **Load test:** không áp dụng, trang tĩnh.

## Checklist test thủ công

### GĐ1 — Ra mắt

Lần test gần nhất: chưa test

| # | Mục kiểm thử | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| HT-1 | Push thử một thay đổi nhỏ → trang cập nhật (AC-1) | ⬜ Chưa test | | |
| FE-1 | Bấm "Chess" và "A4" ở trang chủ và một trang con → đúng địa chỉ (AC-2) | ⬜ Chưa test | | |
| FE-2 | Chơi một ván trên điện thoại: chạm, kéo thả, không tràn ngang (AC-3) | ⬜ Chưa test | | |
| FE-3 | Theme trang: Sáng, Tối, Tương phản cao, Mù màu, Trẻ em; mặc định theo hệ điều hành, lựa chọn được nhớ. Theme trang và mẫu bàn cờ chọn độc lập (AC-4) | ⬜ Chưa test | | |
| FE-4 | Trang chơi cờ và ván kinh điển theo phong cách Đấu trường (mockup M1c): nhân vật hai bên, hộp thoại, cảnh nền. Trang bài học và tin tức dùng cùng màu và chữ nhưng nền dịu, không cảnh nền động (AC-49) | ⬜ Chưa test | | |
| FE-5 | Theme Mù màu không dùng riêng màu để báo nước vừa đi, chiếu, gợi ý: luôn kèm viền, ký hiệu hoặc hoa văn; chữ đạt WCAG AA ở mọi theme (AC-5) | ⬜ Chưa test | | |
| FE-6 | Không có đăng nhập; ván đang chơi, tiến độ, cài đặt lưu trên máy, có nút xuất, nhập và xoá (AC-6) | ⬜ Chưa test | | |
| FE-7 | Cài được như ứng dụng (PWA); chơi với máy bằng Stockfish Lite chạy được khi mất mạng sau lần tải đầu (AC-7) | ⬜ Chưa test | | |
| FE-8 | Lighthouse mobile từ 90 điểm ở trang chủ và một bài học; engine, Three.js và nhân vật 3D chỉ tải khi cần (AC-8) | ⬜ Chưa test | | |
| FE-9 | URL dạng `/chess/{mã}/...`, đổi ngôn ngữ thì ở lại đúng trang; có `lang`, `hreflang`, sitemap (AC-9) | ⬜ Chưa test | | |
| FE-10 | Ra mắt với 26 ngôn ngữ (bảng bên dưới); chuỗi giao diện đủ mọi ngôn ngữ, nội dung chưa dịch hiện bản tiếng Anh kèm thông báo (AC-10) | ⬜ Chưa test | | |
| FE-11 | Tiếng Ả Rập, Ba Tư, Urdu hiển thị đúng chiều phải sang trái ở mọi trang; bàn cờ và ký hiệu nước đi không bị lật (AC-11) | ⬜ Chưa test | | |
| FE-12 | Ký hiệu nước đi chọn được: quốc tế (Nf3), theo ngôn ngữ (Mf3) hoặc hình quân cờ (AC-12) | ⬜ Chưa test | | |
| FE-13 | Ba góc nhìn: 2D, 2.5D (nghiêng cố định), 3D (xoay, phóng to); đổi giữa ván không mất thế cờ (AC-13) | ⬜ Chưa test | | |
| FE-14 | Ra mắt có từ 10 mẫu bàn cờ thiết kế khác nhau; mẫu đổi cả ô, quân, nền và âm thanh, không chỉ đổi màu (AC-14) | ⬜ Chưa test | | |
| FE-17 | Thêm một mẫu mới chỉ cần thêm một thư mục dữ liệu, không sửa code bàn cờ (AC-16) | ⬜ Chưa test | | |
| FE-18 | Bàn 3D đạt từ 50 fps trên máy tầm trung; máy không có WebGL thì tự về 2D kèm thông báo (AC-17) | ⬜ Chưa test | | |
| FE-19 | Ra mắt có từ 3 nhân vật 2D có cử động, mỗi nhân vật có tính cách và cách nói riêng; tắt hoặc thu nhỏ được (AC-18) | ⬜ Chưa test | | |
| FE-20 | Nhân vật đọc to nước đi của hai bên (ví dụ "e4", "Mã f3") bằng ngôn ngữ đang chọn và giọng riêng của nhân vật đó (AC-19) | ⬜ Chưa test | | |
| FE-21 | Mỗi nhân vật có danh sách nguồn giọng theo thứ tự ưu tiên cho từng ngôn ngữ: giọng thu sẵn, giọng AI chạy trong trình duyệt, giọng có sẵn trên máy, chỉ hiện chữ. Nguồn đầu không dùng được thì tự chuyển sang nguồn sau, không mất câu; người xem chọn được nguồn hoặc tắt tiếng (AC-46) | ⬜ Chưa test | | |
| FE-22 | Thêm một nhân vật mới (hình, tính cách, lời thoại, giọng) chỉ cần thêm một thư mục dữ liệu, không sửa code; có trang xem thử và tài liệu hướng dẫn (AC-47) | ⬜ Chưa test | | |
| FE-24 | Nhân vật bình luận nước đi của người chơi theo đánh giá của engine (hay, chính xác, thiếu chính xác, sai lầm, bỏ lỡ chiếu hết), và phản ứng khi thắng, thua, hoà, chiếu, ăn quân (AC-20) | ⬜ Chưa test | | |
| FE-25 | Người chơi ra lệnh bằng cách gõ hoặc nói ("e4", "Mã f3", "nhập thành", "đi lại"); câu nói không rõ thì hỏi lại, không tự đi (AC-21) | ⬜ Chưa test | | |
| FE-27 | Ra mắt có từ 30 ván kinh điển; phát, dừng, tua, chỉnh tốc độ, có lời bình từng đoạn, xem được ở mọi mẫu bàn cờ và góc nhìn (AC-23) | ⬜ Chưa test | | |
| ND-1 | Mỗi ván kinh điển ghi kỳ thủ, giải, năm, nguồn; mọi nước đi được test tự động là hợp lệ và khớp kết quả (AC-24) | ⬜ Chưa test | | |
| FE-28 | Nhập ván khác: đi quân trên bàn, gõ nước đi, dán PGN / FEN, mở file `.pgn` nhiều ván; lỗi thì chỉ đúng nước sai (AC-25) | ⬜ Chưa test | | |
| FE-32 | Chơi đủ luật: nhập thành, bắt tốt qua đường, phong cấp, hết nước đi, lặp ba lần, 50 nước, thiếu quân (AC-29) | ⬜ Chưa test | | |
| FE-33 | Chơi với máy từ rất dễ đến rất mạnh, chọn màu quân, có hoặc không có đồng hồ, gợi ý, đi lại (AC-30) | ⬜ Chưa test | | |
| FE-37 | Hai người chơi trên cùng một máy (AC-34) | ⬜ Chưa test | | |
| FE-45 | Trang Giới thiệu, Riêng tư, Điều khoản, Liên hệ, Giấy phép mã nguồn mở; tìm kiếm toàn trang (AC-45) | ⬜ Chưa test | | |

### GĐ2 — Ván đấu và phân tích

Lần test gần nhất: chưa test

| # | Mục kiểm thử | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| FE-23 | Giọng AI chạy trong trình duyệt là tuỳ chọn, báo dung lượng trước khi tải, tải một lần rồi dùng lại (AC-48) | ⬜ Chưa test | | |
| FE-29 | Lấy ván theo tên người chơi Chess.com hoặc Lichess ngay trên trình duyệt; không lấy được thì hướng dẫn dán PGN (AC-26) | ⬜ Chưa test | | |
| FE-30 | Danh sách giải đấu và ván gần đây tự cập nhật mỗi ngày từ Lichess Broadcast và Chess.com, ghi rõ nguồn và giờ cập nhật; nguồn lỗi thì giữ dữ liệu cũ (AC-27) | ⬜ Chưa test | | |
| FE-31 | Đoán nước đi: xem ván kinh điển, đoán nước tiếp theo của kỳ thủ và được chấm điểm (AC-28) | ⬜ Chưa test | | |
| FE-34 | Chọn được từ 3 engine miễn phí ở ít nhất hai kiểu chơi: mạnh nhất, giống người (AC-31) | ⬜ Chưa test | | |
| FE-36 | Phân tích sau ván: biểu đồ ưu thế, nước sai lầm, nước tốt nhất (AC-33) | ⬜ Chưa test | | |
| FE-39 | Chia sẻ thế cờ hoặc ván cờ bằng link, xuất PGN và ảnh (AC-36) | ⬜ Chưa test | | |

### GĐ3 — Học chơi

Lần test gần nhất: chưa test

| # | Mục kiểm thử | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| ND-2 | Bài cho người mới: luật chơi, cách đi từng quân, ký hiệu, chiếu hết cơ bản (AC-37) | ⬜ Chưa test | | |
| FE-40 | Khai cuộc: tra được toàn bộ 3.865 dòng tên gọi của bộ dữ liệu Lichess theo tên, mã ECO và nước đi (AC-38) | ⬜ Chưa test | | |
| ND-3 | Từ 20 khai cuộc phổ biến có bài học riêng: ý tưởng, kế hoạch hai bên, bẫy, ván mẫu (AC-39) | ⬜ Chưa test | | |
| ND-4 | Trung cuộc: từ 15 bài về chiến thuật và chiến lược; Cờ tàn: từ 15 bài, tập được với máy (AC-40) | ⬜ Chưa test | | |
| FE-41 | Cờ thế đơn giản: từ 5.000 câu lọc theo chủ đề và độ khó, có câu đố mỗi ngày (AC-41) | ⬜ Chưa test | | |
| FE-42 | Giải thế cờ: xếp thế cờ bất kỳ hoặc dán FEN, engine tìm nước tốt nhất và chiếu hết (AC-42) | ⬜ Chưa test | | |

### GĐ4 — 3D và engine riêng

Lần test gần nhất: chưa test

| # | Mục kiểm thử | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| FE-15 | Có đủ 20 mẫu theo danh sách trong `plan.md` (AC-15) | ⬜ Chưa test | | |
| FE-16 | Có 3 bàn cờ theo ảnh bạn gửi, tự vẽ lại theo cảm hứng: Hình khối và Vườn kẹo ở GĐ1, Hiệp sĩ và Viking ở GĐ4 (mục Bàn cờ mẫu bạn gửi) (AC-50) | ⬜ Chưa test | | |
| FE-26 | Có từ 3 nhân vật 3D cử động được, khớp miệng khi nói (AC-22) | ⬜ Chưa test | | |
| FE-35 | Engine tự phát triển "A4 Engine" có trong danh sách, chơi đúng luật (perft khớp) và thắng bot đi ngẫu nhiên 100% (AC-32) | ⬜ Chưa test | | |

### GĐ5 — Mở rộng

Lần test gần nhất: chưa test

| # | Mục kiểm thử | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| FE-38 | Hai người chơi qua link mời, không cần tài khoản, tự nối lại khi rớt mạng (AC-35) | ⬜ Chưa test | | |
| FE-43 | Blog, tin tức, video (chỉ tải khi bấm), ảnh có nguồn và giấy phép, lịch giải đấu (AC-43) | ⬜ Chưa test | | |
| FE-44 | Mua sắm giống Rubik A4: sản phẩm cờ vua, link ra nơi bán theo khu vực, có công bố tiếp thị liên kết, không thanh toán trên trang (AC-44) | ⬜ Chưa test | | |
