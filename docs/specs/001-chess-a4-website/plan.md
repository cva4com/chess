# Plan: 001 — Trang web Chess A4

- Model lập Plan: Opus 5.6 · Trạng thái: Đang triển khai
- Đồng bộ với spec: CR-3
- Ngày tạo: 2026-12-31

## Thiết kế

### Bối cảnh

- Repo `cva4com/chess` (công khai) mới có `README.md` và `.gitignore`, chưa có code.
- GitHub Pages chỉ phục vụ file tĩnh. Rubik A4 đã giải quyết xong phần khung (Astro, đa ngôn ngữ, dịch, CI, mua sắm, PWA), nên Chess A4 dùng lại thay vì viết mới.

### Điều đã kiểm tra và ảnh hưởng đến thiết kế (2026-12-31)

| Phát hiện | Nguồn | Hệ quả |
|---|---|---|
| Trang tối đa 1 GB, khoảng 100 GB băng thông mỗi tháng, deploy quá 10 phút bị huỷ; không được dùng chủ yếu để bán hàng | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Mua sắm chỉ là mục phụ dẫn link ra ngoài; không dựng trang riêng cho từng biến khai cuộc |
| GitHub Pages chưa cho đặt header COOP / COEP | [Thảo luận 13309](https://github.com/orgs/community/discussions/13309) | Engine chạy bản một luồng |
| Stockfish 19 Lite một luồng khoảng 1,8 MB; bản đầy đủ khoảng 99 MB | [npm stockfish 19](https://unpkg.com/stockfish@19.0.1/README.md) | Dùng bản Lite. Bản đầy đủ chỉ cần khoảng 1.000 lượt tải là hết băng thông tháng |
| Stockfish dùng giấy phép GPL-3.0; Maia 3 dùng AGPL-3.0 | như trên; [Maia 3 ONNX](https://huggingface.co/bqrio/maia3-onnx) | Để engine thành file riêng, giao tiếp qua UCI, kèm giấy phép và link mã nguồn |
| Chessground (bàn cờ của Lichess) là GPL-3.0; chess.js là BSD-2-Clause | npm | Tự viết bàn cờ, vừa tránh ràng buộc vừa cần cho 20 mẫu; dùng chess.js cho luật |
| Lichess: bộ khai cuộc 3.865 dòng, 149 nhóm và hơn 6,2 triệu câu đố, đều CC0 | [chess-openings](https://github.com/lichess-org/chess-openings), [database.lichess.org](https://database.lichess.org/) | Đủ dữ liệu cho Khai cuộc và Cờ thế, dùng tự do |
| Lichess Broadcast cho phép mọi người dùng PGN các giải đang diễn ra | [Hướng dẫn Broadcast](https://lichess.org/broadcast/help) | Nguồn chính cho giải đấu lớn |
| API Chess.com chỉ đọc, gọi tuần tự; có ván của người chơi và giải trên Chess.com, trang tài liệu không nhắc tới giải ngoài đời; không cho dùng lại hình quân, màu bàn, âm thanh, ký hiệu chấm nước đi của họ | [Published-Data API](https://www.chess.com/news/view/published-data-api) | Chess.com dùng để lấy ván theo người chơi; mọi hình ảnh và nhãn đánh giá tự làm |
| Có lập trình viên gặp lỗi CORS chập chờn khi gọi Chess.com từ trình duyệt | [Diễn đàn Chess.com](https://www.chess.com/clubs/forum/view/cors-error-while-requesting-games) | T18 phải thử thật; luôn có đường lùi là dán PGN |
| Nhận giọng nói: Chrome, Safari hỗ trợ một phần; Firefox tắt sẵn | [caniuse](https://caniuse.com/speech-recognition) | Nút Nói chỉ hiện khi dùng được; gõ lệnh luôn có |

### Công nghệ

| Hạng mục | Lựa chọn |
|---|---|
| Khung trang | Astro 7, TypeScript, xuất tĩnh, giống Rubik A4 |
| Luật cờ | `chess.js` 1.4 (BSD-2-Clause) |
| Bàn cờ 2D | SVG tự viết |
| Bàn cờ 2.5D | Bàn 2D nghiêng bằng CSS 3D |
| Bàn cờ 3D, nhân vật 3D | Three.js (MIT), `@pixiv/three-vrm` (MIT) nếu chọn VRM |
| Engine | Stockfish 19 Lite (GĐ1); Lozza, Maia 3 bản 3M–5M (GĐ2); A4 Engine (GĐ4) |
| Giọng nói | File thu sẵn; Web Speech API của trình duyệt; Piper qua `@mintplex-labs/piper-tts-web` (MIT) ở GĐ2 |
| Ra lệnh bằng giọng | Web Speech API của trình duyệt |
| Cập nhật giải đấu | GitHub Actions chạy theo lịch, ghi JSON tĩnh |
| Chơi hai người qua link | Cloudflare Worker và Durable Object, cùng loại với bộ đếm online của Rubik A4 |
| Kiểm thử | Vitest, Playwright, Lighthouse, axe |

### Cách các phần nối với nhau

```text
Trang (Chơi, Ván kinh điển, Bài học, Cờ thế)
   │
   ▼
Game (luật, cây nước đi, PGN)  ──►  sự kiện: đi quân, ăn, chiếu, sai lầm, thắng...
   │            │                          │
   ▼            ▼                          ▼
BoardView    EngineClient (UCI)        Character
2D | 2.5D | 3D  Stockfish, Lozza,      lời thoại, cử động,
+ mẫu bàn cờ    Maia, A4 Engine        giọng đọc, ra lệnh
```

Mỗi phần chỉ biết `Game`, nên mẫu bàn cờ, engine và nhân vật thêm bớt độc lập, và Cờ tướng sau này dùng lại được phần nhân vật, giọng nói, khung trang.

### 20 mẫu bàn cờ dự kiến

| Nhóm | GĐ1 | GĐ4 |
|---|---|---|
| 2D | ✅ Gỗ, Biển, Giấy, Mù màu | Rừng, Pixel, Báo in, Tương phản cao |
| 2.5D | ✅ Đấu trường, Neon, Trẻ em, Đá cẩm thạch | Đảo nổi, Bàn học |
| 3D | ✅ Hình khối, Vườn kẹo | **Hiệp sĩ và Viking**, Vũ trụ, Thuỷ tinh, Băng tuyết |

Mỗi mẫu có góc nhìn gợi ý ở cột đầu, nhưng xem được ở cả ba góc nhìn. Hai bộ quân mới lấy cảm hứng từ ảnh bạn gửi (`docs/references/`). Hiệp sĩ và Viking cần quân tạc chi tiết (mũ sắt, vương miện, vũ khí): dựng bằng khối cơ bản sẽ thô, nên cần file mô hình glTF tự làm hoặc có giấy phép, giảm lưới để chạy được trên điện thoại.

Theme Tương phản cao và Mù màu ở GĐ1 dùng mẫu Mù màu làm mẫu gợi ý.

### Nhân vật GĐ1 (tên tạm)

| Nhân vật | Tính cách | Hợp với |
|---|---|---|
| **Rô-bốt A4** | Vui, nói ngắn, hay đùa về số liệu | Mặc định |
| **Cú Sage** | Điềm đạm, giải thích vì sao | Người mới học |
| **Mèo Blitz** | Nóng vội, cà khịa nhẹ, cảm thán nhiều | Cờ nhanh, giới trẻ |

Cách chọn lời: sự kiện → mức đánh giá của engine → tính cách → câu chưa nói gần đây. Trẻ em dùng bộ câu chỉ khích lệ.

### Giọng nói nhiều nguồn

| Thứ tự | Nguồn | Điểm mạnh | Giới hạn |
|---|---|---|---|
| 1 | **Giọng thu sẵn** (tạo bằng công cụ TTS hoặc thu người thật) | Riêng cho từng nhân vật, giống nhau trên mọi máy | Chỉ có các câu đã thu |
| 2 | **Giọng AI trong trình duyệt** (Piper, GĐ2) | Đọc câu bất kỳ, chọn model riêng cho nhân vật | Phải tải model ([giọng Việt vais1000](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium) nặng 63 MB), chậm trên máy yếu |
| 3 | **Giọng có sẵn trên máy** | Không phải tải, nhiều ngôn ngữ | Hay dở tuỳ máy; phân biệt nhân vật bằng cao độ và tốc độ |
| 4 | **Chỉ hiện chữ** kèm âm hiệu riêng của nhân vật | Luôn chạy | Không thành tiếng |

Nước đi được ghép từ các mẩu ngắn (tên quân, 8 cột, 8 hàng, "ăn", "chiếu"), nên mỗi ngôn ngữ chỉ cần thu khoảng 40 mẩu để đọc được mọi nước. Lời thoại thu theo từng câu; câu nào đổi lời mà chưa thu lại thì tự dùng nguồn kế tiếp.

Thư mục của một nhân vật:

```text
src/characters/meo-blitz/
├── character.json     ← tên, tính cách, trình độ, thứ tự nguồn giọng, cao độ, tốc độ, model Piper
├── art/               ← hình 2D theo cảm xúc; model 3D (nếu có)
├── lines/<lang>.json  ← lời thoại theo sự kiện
└── voice/<lang>/      ← file thu sẵn, tên file là mã câu
```

### Địa chỉ trang

| Trang | Địa chỉ |
|---|---|
| Trang chủ | `/chess/` , `/chess/vi/` |
| Chơi cờ | `/chess/vi/play/` |
| Ván kinh điển, nhập ván | `/chess/vi/games/`, `/chess/vi/games/import/` |
| Học chơi | `/chess/vi/guides/` + `openings/`, `middlegame/`, `endgame/`, `puzzles/` |
| Giải thế cờ | `/chess/vi/tools/solver/` |
| Tin tức, giải đấu, video, ảnh, mua sắm | `/chess/vi/blog/`, `tournaments/`, `videos/`, `gallery/`, `shop/` |

Địa chỉ ngắn `/chess/play/` và `/chess/guides/` cũng mở được, tự chuyển theo ngôn ngữ đã chọn.

### Lộ trình

| Giai đoạn | Việc | Công sức |
|---|---|---|
| GĐ1 — Ra mắt | T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11, T12, T13, T14, T15, T16, T17, T35 | 102 |
| GĐ2 — Ván đấu và phân tích | T18, T19, T20, T21, T22, T36 | 28 |
| GĐ3 — Học chơi | T23, T24, T25, T26, T27, T28 | 29 |
| GĐ4 — 3D và engine riêng | T29, T30, T31 | 21 |
| GĐ5 — Mở rộng | T32, T33, T34 | 16 |

Mỗi giai đoạn deploy được và dùng được ngay. Đầu mỗi giai đoạn vẽ mockup các màn hình mới và chờ bạn duyệt.

## Tổng quan phân công Model

| Model | Số việc | Công sức (điểm) | Tỷ lệ công sức |
|---|---|---|---|
| SONNET | 13 | 51 | 26% |
| OPUS | 23 | 145 | 74% |
| **Tổng** | **36** | **196** | 100% |

## Danh sách công việc

> Sonnet KHÔNG được triển khai các việc gắn nhãn [OPUS].

### GĐ1 — Ra mắt

#### T1. Chốt kiến trúc và giấy phép `[OPUS]`
- **AC:** AC-1, AC-16 · **Công sức:** 5 · **Phụ thuộc:** —
- **Lý do cần Opus:** thiết kế kiến trúc, giấy phép có ảnh hưởng lâu dài.
- **Mô tả:** Chốt lớp `Game` (luật), `BoardView` (vẽ), `EngineClient` (UCI), `Character`; cách tách engine GPL; kiểm lại phiên bản thư viện.
- **Tiêu chí hoàn thành:** Mục Thiết kế đủ chi tiết để Sonnet làm tiếp; danh sách giấy phép đầy đủ.
- **Trạng thái:** ✅ Hoàn thành

#### T2. Dựng khung dự án từ Rubik A4 `[SONNET]`
- **AC:** AC-1, AC-2, AC-6, AC-9, AC-10, AC-45 · **Công sức:** 5 · **Phụ thuộc:** T1
- **Mô tả:** Chép có chọn lọc từ `cva4com/rubik`: Astro, i18n, script dịch, layout, CI, deploy, tìm kiếm, trang pháp lý; đổi `base` thành `/chess`, khoá lưu thành `chess-a4:`.
- **Tiêu chí hoàn thành:** Deploy được trang trống 26 ngôn ngữ; CI xanh.
- **Trạng thái:** 🔄 Đang làm, còn script dịch, tìm kiếm, trang pháp lý

#### T3. Mockup M2–M5 `[OPUS]`
- **AC:** AC-3, AC-14, AC-18, AC-23 · **Công sức:** 5 · **Phụ thuộc:** —
- **Lý do cần Opus:** luồng giao diện mới, nhiều trạng thái.
- **Mô tả:** Theo phong cách M1c: trang chủ, xem ván kinh điển, nhập ván, chọn bàn cờ và nhân vật, một trang bài đọc nền dịu; sáng / tối, máy tính / điện thoại.
- **Tiêu chí hoàn thành:** Bạn duyệt đủ M2–M5.
- **Trạng thái:** ⬜ Chưa làm

#### T4. Token màu và 5 theme trang `[SONNET]`
- **AC:** AC-4, AC-5, AC-49 · **Công sức:** 3 · **Phụ thuộc:** T2, T3
- **Mô tả:** Màu, chữ (Baloo 2, tự host), nút, hộp thoại, cảnh nền theo M1c; thêm Tương phản cao, Mù màu, Trẻ em; test tương phản. Mọi giá trị nằm trong token để sau này thêm phong cách khác không phải sửa trang.
- **Tiêu chí hoàn thành:** Test tương phản đạt ở 5 theme.
- **Trạng thái:** 🔄 Đang làm, đã có Sáng và Tối; còn Tương phản cao, Mù màu, Trẻ em (chờ duyệt mockup)

#### T5. Lõi ván cờ `[SONNET]`
- **AC:** AC-29, AC-12 · **Công sức:** 3 · **Phụ thuộc:** T1
- **Mô tả:** Bọc `chess.js`: cây nước đi, đi lại, PGN / FEN, đồng hồ, ba kiểu ký hiệu.
- **Tiêu chí hoàn thành:** Unit test đủ luật đặc biệt.
- **Trạng thái:** 🔄 Đang làm, còn chọn kiểu ký hiệu nước đi (AC-12)

#### T6. Bàn cờ 2D và thao tác `[OPUS]`
- **AC:** AC-3, AC-5, AC-13 · **Công sức:** 8 · **Phụ thuộc:** T3, T5
- **Lý do cần Opus:** nhiều kiểu thao tác chồng nhau, là nền của mọi trang.
- **Mô tả:** Vẽ SVG; kéo thả, chạm, bàn phím, đọc màn hình, phong cấp, tô nước vừa đi, xoay bàn.
- **Tiêu chí hoàn thành:** Chơi trọn ván chỉ bằng chạm, chỉ bằng bàn phím.
- **Trạng thái:** ✅ Hoàn thành

#### T7. Bàn cờ 2.5D và 3D `[OPUS]`
- **AC:** AC-13, AC-17 · **Công sức:** 8 · **Phụ thuộc:** T6
- **Lý do cần Opus:** hiệu năng đồ hoạ cần đo và phân tích.
- **Mô tả:** 2.5D nghiêng bằng CSS như M1c, nhẹ cho điện thoại; 3D bằng Three.js, xoay và phóng to; gộp lưới để nhẹ; tự về 2D khi thiếu WebGL.
- **Tiêu chí hoàn thành:** Đổi góc nhìn giữa ván không mất thế cờ; đo fps.
- **Trạng thái:** ✅ Hoàn thành, còn đo fps trên máy thật (AC-17)

#### T8. Hệ mẫu bàn cờ và 10 mẫu đầu `[OPUS]`
- **AC:** AC-14, AC-16 · **Công sức:** 8 · **Phụ thuộc:** T7
- **Lý do cần Opus:** thiết kế định dạng dùng lâu dài và phần hình ảnh quan trọng nhất.
- **Mô tả:** Định dạng `theme.json`; vẽ 6 mẫu 2D, 2 mẫu 2.5D, 2 mẫu 3D theo bảng ở mục Thiết kế.
- **Tiêu chí hoàn thành:** Thêm mẫu thử bằng dữ liệu, không sửa code.
- **Trạng thái:** 🔄 Đang làm, đã có 10 mẫu và 3 bộ quân; còn thêm bộ quân riêng cho các mẫu đang dùng chung quân cổ điển

#### T9. Tích hợp Stockfish Lite `[OPUS]`
- **AC:** AC-8, AC-30, AC-7 · **Công sức:** 5 · **Phụ thuộc:** T5
- **Lý do cần Opus:** xử lý bất đồng bộ dễ lỗi.
- **Mô tả:** Web Worker, giao thức UCI, 10 cấp độ, huỷ lượt nghĩ, tải khi cần, lưu để dùng khi mất mạng.
- **Tiêu chí hoàn thành:** Chơi được trên điện thoại, giao diện không đứng.
- **Trạng thái:** ✅ Hoàn thành, phần chạy khi mất mạng làm ở T17

#### T10. Trang Chơi cờ `[SONNET]`
- **AC:** AC-30, AC-34, AC-49 · **Công sức:** 5 · **Phụ thuộc:** T6, T9
- **Mô tả:** Ghép màn hình theo M1c; chơi với máy, hai người một máy, đồng hồ, gợi ý, đi lại, lưu ván dở.
- **Tiêu chí hoàn thành:** Khớp mockup M1c; tải lại trang không mất ván.
- **Trạng thái:** ✅ Hoàn thành

#### T11. Hệ nhân vật và 3 nhân vật 2D `[OPUS]`
- **AC:** AC-18, AC-20 · **Công sức:** 8 · **Phụ thuộc:** T3, T9
- **Lý do cần Opus:** logic nhiều điều kiện, tính năng quan trọng nhất.
- **Mô tả:** Trạng thái cảm xúc, cử động SVG, chọn lời thoại theo sự kiện và mức sai lệch đánh giá, chống lặp câu.
- **Tiêu chí hoàn thành:** 3 nhân vật phản ứng đúng 12 loại sự kiện.
- **Trạng thái:** ✅ Hoàn thành, còn nút thu nhỏ nhân vật (AC-18)

#### T12. Giọng đọc và ra lệnh `[OPUS]`
- **AC:** AC-19, AC-21, AC-46 · **Công sức:** 8 · **Phụ thuộc:** T11
- **Lý do cần Opus:** phân tích câu nhiều ngôn ngữ, khác nhau giữa trình duyệt.
- **Mô tả:** Lớp `VoiceProvider` với hàng đợi và tự chuyển nguồn: giọng thu sẵn, giọng trên máy, chỉ chữ; đọc nước đi theo ngôn ngữ; hiểu câu lệnh gõ và nói; ẩn nút Nói khi trình duyệt không hỗ trợ.
- **Tiêu chí hoàn thành:** Đổi nguồn giọng không mất câu; bảng câu mẫu của `en`, `vi` nhận đúng; câu mơ hồ thì hỏi lại.
- **Trạng thái:** 🔄 Đang làm, đã đọc nước đi, gõ và nói câu lệnh `vi`, `en`; còn cho chọn nguồn giọng (AC-46)

#### T13. Trình xem ván đấu `[SONNET]`
- **AC:** AC-23 · **Công sức:** 5 · **Phụ thuộc:** T7, T11
- **Mô tả:** Phát, dừng, tua, tốc độ, lời bình, nhân vật dẫn chuyện.
- **Tiêu chí hoàn thành:** Xem được mọi ván ở 3 góc nhìn.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T14. 30 ván kinh điển `[OPUS]`
- **AC:** AC-23, AC-24 · **Công sức:** 5 · **Phụ thuộc:** T5
- **Lý do cần Opus:** đối chiếu nhiều nguồn, lời bình cần đúng về cờ.
- **Mô tả:** Chọn ván, đối chiếu nước đi từ hai nguồn, tự viết lời bình.
- **Tiêu chí hoàn thành:** Test hợp lệ 30/30 ván.
- **Trạng thái:** ⬜ Chưa làm

#### T15. Nhập ván: đi quân, PGN, FEN `[SONNET]`
- **AC:** AC-25 · **Công sức:** 3 · **Phụ thuộc:** T5, T6
- **Mô tả:** Dán, mở file nhiều ván, báo đúng nước sai.
- **Tiêu chí hoàn thành:** File mẫu 100 ván mở được.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T16. 26 ngôn ngữ và chiều phải sang trái `[OPUS]`
- **AC:** AC-9, AC-10, AC-11 · **Công sức:** 8 · **Phụ thuộc:** T2, T4, T10, T12, T13, T14, T15
- **Lý do cần Opus:** bố cục hai chiều ảnh hưởng mọi trang; thuật ngữ cờ cần thống nhất.
- **Mô tả:** Thêm 8 mã ngôn ngữ, font hệ điều hành, bố cục hai chiều (thuộc tính logic của CSS), bảng thuật ngữ cờ vua, dịch toàn bộ GĐ1. T2 phải dùng thuộc tính logic ngay từ đầu.
- **Tiêu chí hoàn thành:** Không thiếu, không lỗi thời bản dịch; ảnh chụp `ar`, `fa`, `ur` không vỡ.
- **Trạng thái:** ⬜ Chưa làm

#### T17. PWA, tối ưu và ra mắt GĐ1 `[OPUS]`
- **AC:** AC-7, AC-8 · **Công sức:** 5 · **Phụ thuộc:** T4, T8, T10, T12, T13, T14, T15, T16, T35
- **Lý do cần Opus:** đo hiệu năng và đối chiếu spec.
- **Mô tả:** Đo Lighthouse, kiểm tra trợ năng, đối chiếu AC của GĐ1.
- **Tiêu chí hoàn thành:** AC GĐ1 đạt; bạn test xong checklist GĐ1.
- **Trạng thái:** ⬜ Chưa làm

#### T35. Gói giọng thu sẵn và bộ thêm nhân vật `[OPUS]`
- **AC:** AC-46, AC-47 · **Công sức:** 5 · **Phụ thuộc:** T11, T12
- **Lý do cần Opus:** định dạng dùng lâu dài cho mọi nhân vật sau này.
- **Mô tả:** Định dạng thư mục nhân vật; script xuất danh sách câu cần thu, nhận file âm thanh, chuẩn hoá âm lượng, báo câu thiếu hoặc đã đổi lời; trang xem thử `/dev/characters/`; tài liệu `docs/ADD-CHARACTER.md`.
- **Tiêu chí hoàn thành:** Thêm một nhân vật thử chỉ bằng dữ liệu và nghe được giọng riêng.
- **Trạng thái:** 🔄 Đang làm, đã nhận nhân vật và file giọng bằng dữ liệu; còn script, trang xem thử, tài liệu

### GĐ2 — Ván đấu và phân tích

#### T18. Lấy ván từ Chess.com và Lichess `[OPUS]`
- **AC:** AC-26 · **Công sức:** 5 · **Phụ thuộc:** T15
- **Lý do cần Opus:** API ngoài chưa chắc cho gọi từ trình duyệt.
- **Mô tả:** Gọi API công khai từ trình duyệt, tuần tự từng yêu cầu; xử lý lỗi CORS, 429.
- **Tiêu chí hoàn thành:** Lấy được ván của một người chơi; lỗi có hướng dẫn.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T19. Giải đấu tự cập nhật `[OPUS]`
- **AC:** AC-27 · **Công sức:** 5 · **Phụ thuộc:** T13
- **Lý do cần Opus:** tự động hoá có nhiều kiểu lỗi, giới hạn dung lượng.
- **Mô tả:** GitHub Actions chạy mỗi ngày, lấy PGN, lọc, ghi JSON, deploy; giữ dữ liệu cũ khi lỗi.
- **Tiêu chí hoàn thành:** Chạy đúng 3 ngày liên tiếp.
- **Trạng thái:** ⬜ Chưa làm

#### T20. Thêm engine: Lozza và Maia `[OPUS]`
- **AC:** AC-31 · **Công sức:** 5 · **Phụ thuộc:** T9
- **Lý do cần Opus:** tích hợp mạng nơ-ron trong trình duyệt, giấy phép.
- **Mô tả:** Lozza (JavaScript) và Maia 3 bản nhỏ (chơi giống người, ONNX); màn hình chọn engine.
- **Tiêu chí hoàn thành:** Mỗi engine chơi trọn 10 ván không lỗi.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T21. Phân tích sau ván `[OPUS]`
- **AC:** AC-33 · **Công sức:** 5 · **Phụ thuộc:** T9, T13
- **Lý do cần Opus:** cần cân bằng thời gian và độ chính xác.
- **Mô tả:** Đánh giá từng nước, biểu đồ, danh sách sai lầm.
- **Tiêu chí hoàn thành:** Ván 40 nước phân tích xong trên điện thoại.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T22. Đoán nước đi và chia sẻ `[SONNET]`
- **AC:** AC-28, AC-36 · **Công sức:** 3 · **Phụ thuộc:** T13
- **Mô tả:** Chế độ đoán, chấm điểm; link chia sẻ, xuất PGN, ảnh.
- **Tiêu chí hoàn thành:** Mở link ra đúng thế cờ.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T36. Giọng AI chạy trong trình duyệt `[OPUS]`
- **AC:** AC-48 · **Công sức:** 5 · **Phụ thuộc:** T12
- **Lý do cần Opus:** chạy mạng nơ-ron trong trình duyệt, cần đo tốc độ.
- **Mô tả:** Thêm nguồn Piper chạy trong Web Worker, model tải từ kho của Piper, không đặt trên GitHub Pages; thử tiếng Việt và tiếng Anh trên điện thoại.
- **Tiêu chí hoàn thành:** Đọc được câu bất kỳ bằng `en`, `vi`; không tải gì khi chưa bật.
- **Trạng thái:** ⬜ Chưa làm

### GĐ3 — Học chơi

#### T23. Bài cho người mới `[SONNET]`
- **AC:** AC-37 · **Công sức:** 3 · **Phụ thuộc:** T6
- **Mô tả:** Luật, cách đi, ký hiệu, chiếu hết cơ bản, có bàn cờ tập.
- **Tiêu chí hoàn thành:** Đủ bài, đi thử được trong bài.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T24. Tra cứu khai cuộc `[OPUS]`
- **AC:** AC-38 · **Công sức:** 5 · **Phụ thuộc:** T13
- **Lý do cần Opus:** phải tránh hàng chục nghìn trang.
- **Mô tả:** 149 trang nhóm khai cuộc dựng sẵn; biến thể tải theo dữ liệu, không tạo trang riêng.
- **Tiêu chí hoàn thành:** Tìm được cả 3.865 dòng; build dưới giới hạn.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T25. 20 bài khai cuộc phổ biến `[OPUS]`
- **AC:** AC-39 · **Công sức:** 5 · **Phụ thuộc:** T24
- **Lý do cần Opus:** nội dung chuyên môn cần đúng.
- **Mô tả:** Ý tưởng, kế hoạch, bẫy, ván mẫu; engine kiểm biến.
- **Tiêu chí hoàn thành:** 20 bài, mọi biến hợp lệ.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T26. Trung cuộc và cờ tàn `[OPUS]`
- **AC:** AC-40 · **Công sức:** 8 · **Phụ thuộc:** T9
- **Lý do cần Opus:** nội dung chuyên môn cần đúng.
- **Mô tả:** 30 bài; cờ tàn tập với máy.
- **Tiêu chí hoàn thành:** 30 bài, kết quả thế cờ tàn đúng.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T27. Cờ thế `[SONNET]`
- **AC:** AC-41 · **Công sức:** 5 · **Phụ thuộc:** T6
- **Mô tả:** Lọc 5.000 câu trở lên từ dữ liệu Lichess, chia file nhỏ theo chủ đề và độ khó; câu mỗi ngày.
- **Tiêu chí hoàn thành:** Mỗi file dưới 200 KB; tiến độ lưu trên máy.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T28. Giải thế cờ `[SONNET]`
- **AC:** AC-42 · **Công sức:** 3 · **Phụ thuộc:** T9
- **Mô tả:** Bảng xếp quân, dán FEN, kiểm thế hợp lệ, engine tìm nước.
- **Tiêu chí hoàn thành:** Tìm đúng chiếu hết của bộ mẫu.
- **Trạng thái:** ⏸ Chờ duyệt mockup

### GĐ4 — 3D và engine riêng

#### T29. 10 mẫu bàn cờ còn lại `[SONNET]`
- **AC:** AC-15, AC-50 · **Công sức:** 5 · **Phụ thuộc:** T8
- **Mô tả:** Theo định dạng đã có và mockup được duyệt. Mẫu Hiệp sĩ và Viking dùng mô hình glTF (Trắng: tháp, hiệp sĩ, giám mục, vua, hoàng hậu, lính; Đen: tháp sừng, chiến binh Viking).
- **Tiêu chí hoàn thành:** Đủ 20 mẫu.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T30. Nhân vật 3D `[OPUS]`
- **AC:** AC-22 · **Công sức:** 8 · **Phụ thuộc:** T7, T11
- **Lý do cần Opus:** đồ hoạ 3D và hiệu năng.
- **Mô tả:** 3 nhân vật, cử động, khớp miệng; dạng VRM hoặc glTF, tải khi chọn.
- **Tiêu chí hoàn thành:** Bàn 3D và nhân vật 3D cùng chạy mượt.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T31. A4 Engine `[OPUS]`
- **AC:** AC-32 · **Công sức:** 8 · **Phụ thuộc:** T5
- **Lý do cần Opus:** thuật toán phức tạp.
- **Mô tả:** TypeScript trong Web Worker, giao thức UCI: sinh nước đi, alpha-beta, bảng băm, tìm kiếm tĩnh, hàm đánh giá.
- **Tiêu chí hoàn thành:** Perft khớp số chuẩn; đo Elo với Stockfish giới hạn sức.
- **Trạng thái:** ⬜ Chưa làm

### GĐ5 — Mở rộng

#### T32. Blog, tin tức, video, ảnh, lịch giải `[SONNET]`
- **AC:** AC-43 · **Công sức:** 5 · **Phụ thuộc:** T19
- **Mô tả:** Dùng lại các collection của Rubik A4.
- **Tiêu chí hoàn thành:** Đủ trang danh sách và chi tiết.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T33. Mua sắm `[SONNET]`
- **AC:** AC-44 · **Công sức:** 3 · **Phụ thuộc:** T2
- **Mô tả:** Dùng lại mã cửa hàng của Rubik A4, đổi sản phẩm sang bàn cờ, quân cờ, đồng hồ, sách.
- **Tiêu chí hoàn thành:** Link đúng khu vực, có `rel="sponsored nofollow noopener"`.
- **Trạng thái:** ⏸ Chờ duyệt mockup

#### T34. Chơi hai người qua link `[OPUS]`
- **AC:** AC-35 · **Công sức:** 8 · **Phụ thuộc:** T10
- **Lý do cần Opus:** đồng bộ thời gian thực, bảo mật phòng.
- **Mô tả:** Phòng chơi bằng Cloudflare Worker và Durable Object; kiểm nước đi ở cả hai phía; nối lại khi rớt.
- **Tiêu chí hoàn thành:** Hai điện thoại khác mạng chơi trọn ván.
- **Trạng thái:** ⏸ Chờ duyệt mockup

## Phát hiện thêm (chưa sửa, cần xác nhận)

- Spec 001 của Rubik A4 yêu cầu banner đồng ý cookie khi có dịch vụ đặt cookie, nhưng trang đang chạy chưa có. Nếu Chess A4 cũng dùng Google Analytics thì cần chốt chung một cách.

## Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Phạm vi rất lớn, dễ dở dang | Mỗi giai đoạn dùng được ngay; GĐ1 chỉ gồm phần quan trọng nhất |
| 3D chậm trên điện thoại yếu | Mặc định 2.5D bằng CSS; Three.js chỉ tải khi chọn 3D; đo ở T7 trước khi vẽ nhiều mẫu |
| Giọng đọc tiếng Việt thiếu hoặc kém trên một số máy | Ưu tiên giọng thu sẵn, luôn có chữ |
| Cách tách engine GPL được dùng rộng rãi nhưng không phải tư vấn pháp lý | Repo công khai, ghi đủ giấy phép; Maia có thể bỏ nếu bạn ngại AGPL |
| Một số model TTS cấm dùng thương mại hoặc nhái giọng người thật, mà web có link tiếp thị liên kết | Ghi model và giấy phép vào `character.json`; test báo lỗi khi thiếu; chỉ dùng giọng được phép |
| File giọng làm trang phình to (giới hạn 1 GB) | Nén Opus / AAC, chỉ tải nhân vật đang chọn, đo tổng dung lượng trong CI |
| API ngoài đổi hoặc chặn | Dữ liệu đã lấy vẫn nằm trên trang; có đường lùi dán PGN |
| Chất lượng nội dung cờ do AI viết | Engine kiểm mọi biến; ghi nhãn chưa duyệt cho bản dịch máy |

**Quay lại bản cũ:** `git revert` commit lỗi rồi push, GitHub Actions deploy lại.

## Việc bạn cần làm

- Duyệt `spec.md`, nhất là mục Giả định.
- Tạo file giọng cho các nhân vật (script ở T35 xuất sẵn danh sách câu cần thu).
- Bật GitHub Pages cho repo `chess`, nguồn là GitHub Actions.
- GĐ5: tạo tài khoản Cloudflare miễn phí cho phần chơi qua link; điền mã tiếp thị liên kết.
- Tự chạy git commit và push.
