# Spec: 001 — Trang web Chess A4

- Trạng thái: Đang triển khai
- Cập nhật gần nhất: CR-3 · 2026-12-31 · Model: Opus 5.6

## Mục tiêu

Trang web tĩnh **Chess A4** tại `https://cva4.com/chess/`, nơi mọi người chơi cờ vua trên nhiều kiểu bàn cờ đẹp, có nhân vật ảo trò chuyện cùng, xem lại các ván đấu nổi tiếng và học cờ bằng nhiều ngôn ngữ, không cần đăng nhập.

Ba tính năng quan trọng nhất: **nhiều mẫu bàn cờ**, **nhân vật ảo**, **mô phỏng ván đấu nổi tiếng**.

## Phạm vi

- **Bao gồm:** mọi tính năng trong yêu cầu, chia 5 giai đoạn (cột Giai đoạn). Ra mắt công khai sau GĐ1.
- **Ngoài phạm vi:** đăng nhập, bảng xếp hạng, ghép cặp với người lạ, thanh toán trên trang, ứng dụng di động riêng, trò chuyện tự do với nhân vật bằng AI (cần máy chủ và tốn phí theo lượt dùng), Cờ tướng (dự án riêng, làm sau).

| Giai đoạn | Kết quả |
|---|---|
| **GĐ1 — Ra mắt** | 10 mẫu bàn cờ, 3 nhân vật 2D, chơi với máy, hai người một máy, 30 ván kinh điển, nhập PGN, 26 ngôn ngữ |
| **GĐ2 — Ván đấu và phân tích** | Lấy ván từ Chess.com, Lichess; giải đấu tự cập nhật; thêm engine; phân tích sau ván |
| **GĐ3 — Học chơi** | Người mới, khai cuộc, trung cuộc, cờ tàn, cờ thế, giải thế cờ |
| **GĐ4 — 3D và engine riêng** | Đủ 20 mẫu bàn cờ, nhân vật 3D, A4 Engine |
| **GĐ5 — Mở rộng** | Tin tức, video, ảnh, mua sắm, chơi hai người qua link |

## Yêu cầu và tiêu chí nghiệm thu

### Nền tảng và giao diện chung

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-1 | Push lên `main` → GitHub Actions kiểm tra, build và deploy lên `https://cva4.com/chess/`, không cần máy chủ riêng | Hạ tầng | GĐ1 | CR-1 |
| AC-2 | Logo ở mọi trang: bấm "Chess" mở `https://cva4.com/chess/`, bấm "A4" mở `https://cva4.com` | FE | GĐ1 | CR-1 |
| AC-3 | Mọi trang dùng tốt trên điện thoại (từ 360 px) và máy tính: không tràn ngang, vùng bấm khoảng 44 px, bàn cờ luôn vừa chiều rộng màn hình; đi quân bằng kéo thả, chạm hai lần chọn ô, hoặc bàn phím | FE | GĐ1 | CR-1 |
| AC-4 | Theme trang: Sáng, Tối, Tương phản cao, Mù màu, Trẻ em; mặc định theo hệ điều hành, lựa chọn được nhớ. Theme trang và mẫu bàn cờ chọn độc lập | FE | GĐ1 | CR-1 |
| AC-49 | Trang chơi cờ và ván kinh điển theo phong cách Đấu trường (mockup M1c): nhân vật hai bên, hộp thoại, cảnh nền. Trang bài học và tin tức dùng cùng màu và chữ nhưng nền dịu, không cảnh nền động | FE | GĐ1 | CR-2 |
| AC-5 | Theme Mù màu không dùng riêng màu để báo nước vừa đi, chiếu, gợi ý: luôn kèm viền, ký hiệu hoặc hoa văn; chữ đạt WCAG AA ở mọi theme | FE | GĐ1 | CR-1 |
| AC-6 | Không có đăng nhập; ván đang chơi, tiến độ, cài đặt lưu trên máy, có nút xuất, nhập và xoá | FE | GĐ1 | CR-1 |
| AC-7 | Cài được như ứng dụng (PWA); chơi với máy bằng Stockfish Lite chạy được khi mất mạng sau lần tải đầu | FE | GĐ1 | CR-1 |
| AC-8 | Lighthouse mobile từ 90 điểm ở trang chủ và một bài học; engine, Three.js và nhân vật 3D chỉ tải khi cần | FE, Hạ tầng | GĐ1 | CR-1 |

### Đa ngôn ngữ

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-9 | URL dạng `/chess/{mã}/...`, đổi ngôn ngữ thì ở lại đúng trang; có `lang`, `hreflang`, sitemap | FE | GĐ1 | CR-1 |
| AC-10 | Ra mắt với 26 ngôn ngữ (bảng bên dưới); chuỗi giao diện đủ mọi ngôn ngữ, nội dung chưa dịch hiện bản tiếng Anh kèm thông báo | FE, Nội dung | GĐ1 | CR-1 |
| AC-11 | Tiếng Ả Rập, Ba Tư, Urdu hiển thị đúng chiều phải sang trái ở mọi trang; bàn cờ và ký hiệu nước đi không bị lật | FE | GĐ1 | CR-1 |
| AC-12 | Ký hiệu nước đi chọn được: quốc tế (Nf3), theo ngôn ngữ (Mf3) hoặc hình quân cờ | FE | GĐ1 | CR-1 |

### Bàn cờ (quan trọng nhất)

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-13 | Ba góc nhìn: 2D, 2.5D (nghiêng cố định), 3D (xoay, phóng to); đổi giữa ván không mất thế cờ | FE | GĐ1 | CR-1 |
| AC-14 | Ra mắt có từ 10 mẫu bàn cờ thiết kế khác nhau; mẫu đổi cả ô, quân, nền và âm thanh, không chỉ đổi màu | FE | GĐ1 | CR-1 |
| AC-15 | Có đủ 20 mẫu theo danh sách trong `plan.md` | FE | GĐ4 | CR-1 |
| AC-50 | Có 3 bàn cờ theo ảnh bạn gửi, tự vẽ lại theo cảm hứng: Hình khối và Vườn kẹo ở GĐ1, Hiệp sĩ và Viking ở GĐ4 (mục Bàn cờ mẫu bạn gửi) | FE | GĐ4 | CR-1 |
| AC-16 | Thêm một mẫu mới chỉ cần thêm một thư mục dữ liệu, không sửa code bàn cờ | FE | GĐ1 | CR-1 |
| AC-17 | Bàn 3D đạt từ 50 fps trên máy tầm trung; máy không có WebGL thì tự về 2D kèm thông báo | FE | GĐ1 | CR-1 |

### Nhân vật ảo (quan trọng nhất)

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-18 | Ra mắt có từ 3 nhân vật 2D có cử động, mỗi nhân vật có tính cách và cách nói riêng; tắt hoặc thu nhỏ được | FE | GĐ1 | CR-1 |
| AC-19 | Nhân vật đọc to nước đi của hai bên (ví dụ "e4", "Mã f3") bằng ngôn ngữ đang chọn và giọng riêng của nhân vật đó | FE | GĐ1 | CR-1 |
| AC-46 | Mỗi nhân vật có danh sách nguồn giọng theo thứ tự ưu tiên cho từng ngôn ngữ: giọng thu sẵn, giọng AI chạy trong trình duyệt, giọng có sẵn trên máy, chỉ hiện chữ. Nguồn đầu không dùng được thì tự chuyển sang nguồn sau, không mất câu; người xem chọn được nguồn hoặc tắt tiếng | FE | GĐ1 | CR-1 |
| AC-47 | Thêm một nhân vật mới (hình, tính cách, lời thoại, giọng) chỉ cần thêm một thư mục dữ liệu, không sửa code; có trang xem thử và tài liệu hướng dẫn | FE | GĐ1 | CR-1 |
| AC-48 | Giọng AI chạy trong trình duyệt là tuỳ chọn, báo dung lượng trước khi tải, tải một lần rồi dùng lại | FE | GĐ2 | CR-1 |
| AC-20 | Nhân vật bình luận nước đi của người chơi theo đánh giá của engine (hay, chính xác, thiếu chính xác, sai lầm, bỏ lỡ chiếu hết), và phản ứng khi thắng, thua, hoà, chiếu, ăn quân | FE | GĐ1 | CR-1 |
| AC-21 | Người chơi ra lệnh bằng cách gõ hoặc nói ("e4", "Mã f3", "nhập thành", "đi lại"); câu nói không rõ thì hỏi lại, không tự đi | FE | GĐ1 | CR-1 |
| AC-22 | Có từ 3 nhân vật 3D cử động được, khớp miệng khi nói | FE | GĐ4 | CR-1 |

### Ván đấu nổi tiếng và nhập ván (quan trọng nhất)

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-23 | Ra mắt có từ 30 ván kinh điển; phát, dừng, tua, chỉnh tốc độ, có lời bình từng đoạn, xem được ở mọi mẫu bàn cờ và góc nhìn | FE, Nội dung | GĐ1 | CR-1 |
| AC-24 | Mỗi ván kinh điển ghi kỳ thủ, giải, năm, nguồn; mọi nước đi được test tự động là hợp lệ và khớp kết quả | Nội dung, Test | GĐ1 | CR-1 |
| AC-25 | Nhập ván khác: đi quân trên bàn, gõ nước đi, dán PGN / FEN, mở file `.pgn` nhiều ván; lỗi thì chỉ đúng nước sai | FE | GĐ1 | CR-1 |
| AC-26 | Lấy ván theo tên người chơi Chess.com hoặc Lichess ngay trên trình duyệt; không lấy được thì hướng dẫn dán PGN | FE | GĐ2 | CR-1 |
| AC-27 | Danh sách giải đấu và ván gần đây tự cập nhật mỗi ngày từ Lichess Broadcast và Chess.com, ghi rõ nguồn và giờ cập nhật; nguồn lỗi thì giữ dữ liệu cũ | FE, Hạ tầng | GĐ2 | CR-1 |
| AC-28 | Đoán nước đi: xem ván kinh điển, đoán nước tiếp theo của kỳ thủ và được chấm điểm | FE | GĐ2 | CR-1 |

### Chơi cờ `/play/`

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-29 | Chơi đủ luật: nhập thành, bắt tốt qua đường, phong cấp, hết nước đi, lặp ba lần, 50 nước, thiếu quân | FE, Test | GĐ1 | CR-1 |
| AC-30 | Chơi với máy từ rất dễ đến rất mạnh, chọn màu quân, có hoặc không có đồng hồ, gợi ý, đi lại | FE | GĐ1 | CR-1 |
| AC-31 | Chọn được từ 3 engine miễn phí ở ít nhất hai kiểu chơi: mạnh nhất, giống người | FE | GĐ2 | CR-1 |
| AC-32 | Engine tự phát triển "A4 Engine" có trong danh sách, chơi đúng luật (perft khớp) và thắng bot đi ngẫu nhiên 100% | FE, Test | GĐ4 | CR-1 |
| AC-33 | Phân tích sau ván: biểu đồ ưu thế, nước sai lầm, nước tốt nhất | FE | GĐ2 | CR-1 |
| AC-34 | Hai người chơi trên cùng một máy | FE | GĐ1 | CR-1 |
| AC-35 | Hai người chơi qua link mời, không cần tài khoản, tự nối lại khi rớt mạng | FE, Hạ tầng | GĐ5 | CR-1 |
| AC-36 | Chia sẻ thế cờ hoặc ván cờ bằng link, xuất PGN và ảnh | FE | GĐ2 | CR-1 |

### Học chơi `/guides/`

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-37 | Bài cho người mới: luật chơi, cách đi từng quân, ký hiệu, chiếu hết cơ bản | Nội dung | GĐ3 | CR-1 |
| AC-38 | Khai cuộc: tra được toàn bộ 3.865 dòng tên gọi của bộ dữ liệu Lichess theo tên, mã ECO và nước đi | FE, Nội dung | GĐ3 | CR-1 |
| AC-39 | Từ 20 khai cuộc phổ biến có bài học riêng: ý tưởng, kế hoạch hai bên, bẫy, ván mẫu | Nội dung | GĐ3 | CR-1 |
| AC-40 | Trung cuộc: từ 15 bài về chiến thuật và chiến lược; Cờ tàn: từ 15 bài, tập được với máy | Nội dung | GĐ3 | CR-1 |
| AC-41 | Cờ thế đơn giản: từ 5.000 câu lọc theo chủ đề và độ khó, có câu đố mỗi ngày | FE, Nội dung | GĐ3 | CR-1 |
| AC-42 | Giải thế cờ: xếp thế cờ bất kỳ hoặc dán FEN, engine tìm nước tốt nhất và chiếu hết | FE | GĐ3 | CR-1 |

### Thông tin và mua sắm

| Mã | Tiêu chí nghiệm thu | Phần | Giai đoạn | CR |
|---|---|---|---|---|
| AC-43 | Blog, tin tức, video (chỉ tải khi bấm), ảnh có nguồn và giấy phép, lịch giải đấu | FE, Nội dung | GĐ5 | CR-1 |
| AC-44 | Mua sắm giống Rubik A4: sản phẩm cờ vua, link ra nơi bán theo khu vực, có công bố tiếp thị liên kết, không thanh toán trên trang | FE, Nội dung | GĐ5 | CR-1 |
| AC-45 | Trang Giới thiệu, Riêng tư, Điều khoản, Liên hệ, Giấy phép mã nguồn mở; tìm kiếm toàn trang | FE, Nội dung | GĐ1 | CR-1 |

## Ngôn ngữ (26)

| Nhóm | Ngôn ngữ |
|---|---|
| Có sẵn khung dịch từ Rubik A4 (18) | Anh `en`, Việt `vi`, Trung giản thể `zh-cn`, Trung phồn thể `zh-tw`, Nhật `ja`, Hàn `ko`, Hindi `hi`, Tamil `ta`, Thái `th`, Mã Lai `ms`, Indonesia `id`, Nga `ru`, Ba Lan `pl`, Đức `de`, Pháp `fr`, Tây Ban Nha `es`, Ý `it`, Bồ Đào Nha (Brazil) `pt-br` |
| Thêm mới (8) | Ả Rập `ar`, Bengal `bn`, Urdu `ur`, Thổ Nhĩ Kỳ `tr`, Ukraina `uk`, Ba Tư `fa`, Hungary `hu`, Armenia `hy` |

## Đề xuất thêm (bạn chưa yêu cầu)

Đã đưa vào bảng trên, muốn bỏ mục nào thì báo: phân tích sau ván (AC-33), đoán nước đi (AC-28), câu đố mỗi ngày (trong AC-41), chơi khi mất mạng (AC-7), chọn kiểu ký hiệu (AC-12), chia sẻ bằng link (AC-36), theme Tương phản cao (AC-4).

## Giả định

Những điều bạn chưa nói, AI tự chọn. **Đây là phần cần đọc kỹ nhất.**

1. **Cách làm giống Rubik A4:** Astro, Three.js, bản dịch do AI làm từ bản gốc tiếng Anh, không đăng nhập, tài liệu trong `docs/`.
2. **"Đọc câu lệnh để chơi cờ (ví dụ như A4)"** được hiểu theo cả hai chiều: nhân vật đọc to nước đi, và người chơi nói hoặc gõ nước đi để điều khiển.
3. **Giọng nói:** ra mắt có giọng thu sẵn và giọng trên máy; giọng AI trong trình duyệt thêm ở GĐ2. Bạn tạo file âm thanh cho nhân vật của mình, 3 nhân vật đầu thu sẵn tiếng Anh và tiếng Việt, các ngôn ngữ còn lại dùng nguồn khác tới khi có file.
4. **Lời thoại nhân vật** viết sẵn theo mẫu câu và tình huống, không gọi AI lúc chơi.
5. **Nhân vật tự thiết kế**, không dùng hình hay tên kỳ thủ thật.
6. **"Giải thế cờ"** gồm cả hai: người chơi giải câu đố, và máy giải thế cờ do người chơi xếp.
7. **Hai người chơi:** cùng máy ở GĐ1, qua link mời ở GĐ5, dùng Cloudflare Worker như bộ đếm online của Rubik A4.
8. **26 ngôn ngữ** là 18 của Rubik A4 cộng 8 ngôn ngữ AI đề xuất ở câu 3/5. Nội dung mới ở GĐ2–GĐ5 hiện bản tiếng Anh cho tới khi dịch xong ở cuối giai đoạn đó.
9. **Logo "Chess"** luôn trỏ về `cva4.com/chess/` đúng như bạn ghi; trang đó mở trang chủ theo ngôn ngữ đã chọn. Khác Rubik A4 một chút (bên đó "Rubik" ở trang con về trang chủ của ngôn ngữ).
10. **Trẻ em** là theme màu sắc và cỡ chữ, không phải một trang riêng.
11. **Mua sắm:** dùng lại cách của Rubik A4, mã tiếp thị liên kết bạn điền sau.
12. **Góc nhìn mặc định** là 2.5D như mockup M1c; người chơi đổi sang 2D hoặc 3D bất cứ lúc nào.

## Mockup

- Trạng thái: ✅ Đã chọn và duyệt **M1c Đấu trường** 2026-12-31 16:36 · M2–M5 chưa vẽ
- Thư mục: `docs/mockups/`

![So sánh 4 phong cách](../../mockups/001-chess-a4-website-mockup-01-so-sanh.png)

### M1c. Chơi cờ, phong cách Đấu trường (đã chọn)

| Sáng | Tối |
|---|---|
| ![M1c sáng](../../mockups/001-chess-a4-website-mockup-01c-dau-truong-sang.png) | ![M1c tối](../../mockups/001-chess-a4-website-mockup-01c-dau-truong-toi.png) |

[Điện thoại](../../mockups/001-chess-a4-website-mockup-01c-dau-truong-sang-mobile.png) · [🔍 Xem mockup chi tiết (HTML)](../../mockups/001-chess-a4-website-mockup-01c-dau-truong.html)

### Bàn cờ mẫu bạn gửi

Ảnh chỉ để tham khảo trong tài liệu, không đưa lên trang. Quân cờ trên trang tự vẽ, tên tự đặt, không chép y nguyên thiết kế của hãng nào.

| Vườn kẹo (mẫu `garden`) | Hiệp sĩ và Viking | Hình khối (mẫu `shapes`) |
|---|---|---|
| ![Ảnh mẫu Vườn kẹo](../../references/ban-co-01-vuon-keo.jpg) | ![Ảnh mẫu Hiệp sĩ và Viking](../../references/ban-co-02-hiep-si-va-viking.jpg) | ![Ảnh mẫu Hình khối](../../references/ban-co-03-hinh-khoi.jpg) |
| ✅ Đã làm 3D, 2.5D, 2D | ⬜ GĐ4, cần mô hình 3D điêu khắc riêng | ✅ Đã làm 3D, 2.5D, 2D |

### Phong cách để dành, cân nhắc hỗ trợ sau

| Mã | Phong cách | Hợp với | Xem |
|---|---|---|---|
| M1 | **Giới trẻ**, giống Rubik A4 | Đồng bộ với các web A4 khác | [HTML](../../mockups/001-chess-a4-website-mockup-01-choi-co.html) · [Sáng](../../mockups/001-chess-a4-website-mockup-01-choi-co-sang.png) · [Tối 2.5D](../../mockups/001-chess-a4-website-mockup-01-choi-co-toi-25d.png) · [Điện thoại](../../mockups/001-chess-a4-website-mockup-01-choi-co-sang-mobile.png) |
| M1b | **Kỳ viện**: nỉ xanh, bàn gỗ, biên bản giấy | Người chơi nghiêm túc, ván kinh điển | [HTML](../../mockups/001-chess-a4-website-mockup-01b-ky-vien.html) · [Sáng](../../mockups/001-chess-a4-website-mockup-01b-ky-vien-sang.png) · [Tối](../../mockups/001-chess-a4-website-mockup-01b-ky-vien-toi.png) · [Điện thoại](../../mockups/001-chess-a4-website-mockup-01b-ky-vien-sang-mobile.png) |
| M1d | **Tĩnh**: tối giản, bàn cờ lớn nhất | Tập trung chơi, tải nhanh | [HTML](../../mockups/001-chess-a4-website-mockup-01d-tinh.html) · [Sáng](../../mockups/001-chess-a4-website-mockup-01d-tinh-sang.png) · [Tối](../../mockups/001-chess-a4-website-mockup-01d-tinh-toi.png) · [Điện thoại](../../mockups/001-chess-a4-website-mockup-01d-tinh-sang-mobile.png) |

### Các màn hình chưa vẽ

M2 Trang chủ · M3 Xem ván kinh điển · M4 Nhập ván · M5 Chọn mẫu bàn cờ và nhân vật (vẽ ở T3, trước khi code GĐ1). Các màn hình GĐ2–GĐ5 vẽ ở đầu mỗi giai đoạn.
