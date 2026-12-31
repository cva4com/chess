# Changelog: 001 — Trang web Chess A4

## CR-3 · 2026-12-31 · Model: Opus 5.6

- **Loại:** Đổi hành vi (thêm mẫu bàn cờ), bắt đầu triển khai

### Prompt

```text
Đây là các bàn cờ tôi mong muốn hỗ trợ, nếu chưa làm được ngay thì lưu vào Todo hoặc Plan, nhớ kèm theo ảnh

Hãy bắt đầu triển khai
```

Kèm 3 ảnh: [Vườn kẹo](../../references/ban-co-01-vuon-keo.jpg) · [Hiệp sĩ và Viking](../../references/ban-co-02-hiep-si-va-viking.jpg) · [Hình khối](../../references/ban-co-03-hinh-khoi.jpg)

### Câu hỏi làm rõ

Không có.

### Đã sửa

- spec: thêm AC-50, thêm mục Bàn cờ mẫu bạn gửi
- plan: đổi bảng 20 mẫu bàn cờ; T29 thêm mẫu Hiệp sĩ và Viking; cập nhật trạng thái
- test: thêm mục cho AC-50; ghi các test tự động đã viết

## CR-2 · 2026-12-31 · Model: Opus 5.6

- **Loại:** Đổi hành vi (phong cách giao diện)

### Prompt

```text
Đưa tôi thêm ít nhất 2 phong cách thiết kế khác để tôi lựa chọn Style
```

### Câu hỏi làm rõ

| # | Câu hỏi | Trả lời của người dùng |
|---|---|---|
| 1 | Chọn phong cách nào cho Chess A4? | Tôi chọn phong cách thiết kế M1c Đấu trường<br>Các thiết kế còn lại: lưu vào Todo - cân nhắc hỗ trợ sau |

### Đã sửa

- mockup: thêm M1b Kỳ viện, M1c Đấu trường, M1d Tĩnh; chọn M1c
- spec: thêm AC-49; sửa mục Mockup; Giả định 1 không còn chốt sẵn phong cách; thêm Giả định 12
- plan: sửa T3, T4, T7, T10 theo M1c; góc nhìn 2.5D dùng CSS thay cho Three.js
- test: thêm mục cho AC-49
- `docs/TODO.md`: tạo mới, lưu M1, M1b, M1d

## CR-1 · 2026-12-31 · Model: Opus 5.6

- **Loại:** Tạo tính năng

### Prompt

```text
Lập kế hoạch để tạo trang web Cờ Vua: lưu vào C:\Github\chess

* Tên: Chess A4
* Click vào Chess thì về cva4.com/chess/
* Click vào A4 thì về cva4.com
* Các tính năng mong muốn:
   * Hỗ trợ nhiều loại ngôn ngữ, đặc biệt là các nước đông dân, ngôn ngữ phổ biến, các nước yêu thích cờ vua...
   * Hỗ trợ nhiều loại bàn cờ: 2D, 2.5, 3D
   * Hỗ trợ theme Sáng, Tối, Người mù màu, Trẻ em .v.v.
   * Có chức năng học chơi /guides/
      * Khai cuộc: liệt kê càng nhiều càng tốt các thế cờ khai cuộc
      * Trung cuộc
      * Cờ tàn
      * Cờ thế đơn giản
   * Có chức năng chơi với máy /play/
   * Hỗ trợ nhiều loại chess engine miễn phí, phổ biến
   * Tự phát triển chess engine
   * Giải thế cờ
   * Hai người chơi - nếu làm được và làm tốt
   * Hỗ trợ tốt cả PC lẫn Mobile -> Hãy thiết kế để phù hợp tốt trên cả điện thoại
   * Có trang thông tin như: blogs, trang tin, video, ảnh, các giải đấu
   * Có trang mua sắm (tham khảo )
* Tính năng quan trọng nhất:
   * Hỗ trợ nhiều loại bàn cờ với thiết kế khách nhau, số lượng có thể là 5, 10, 20 .v.v.
   * Có các nhân vật ảo 2D, 3D tương tác, nói chuyện, điều đọc câu lệnh để chơi cờ (ví dụ như A4), bình luận nước cờ của người chơi, cảm thán khi thắng hoặc thua
   * Chức năng mô phỏng các trận đấu nổi tiếng:
      * Các trận đấu kinh điển
      * Có chức năng nhập các bước của các ván đấu khác
      * Chức năng import các trận đấu, giải đấu gần đây từ nhiều nguồn uy tín, ví dụ như chess.com
* Thêm các thông tin/ tính năng quan trọng khác nếu cần
* Hãy hỏi thêm những vấn đề chưa dõ
```

### Câu hỏi làm rõ

| # | Câu hỏi | Trả lời của người dùng |
|---|---|---|
| 1 | Câu 1/5: Trang mua sắm của Chess A4 nên tham khảo trang nào? (tin nhắn của bạn để trống chỗ "tham khảo") | Giống Shop của Rubik A4 |
| 2 | Câu 2/5: Ra mắt Chess A4 theo cách nào? | Ba tính năng chính trước |
| 3 | Câu 3/5: Chess A4 cần hỗ trợ những ngôn ngữ nào? | Đủ 26 ngay khi ra mắt |
| 4 | Câu 4/5: Chơi cờ hai người: làm tới mức nào? | Cùng máy trước, link mời sau |
| 5 | Câu 5/5: Nhân vật dùng giọng nói nào? | Dùng cách nào cũng được, hỗ trợ càng nhiều cách thì càng tốt<br>Tôi sẽ thêm nhiều nhân vật với các giọng nói khác nhau và phù hợp với nhân vật đó |

### Đã sửa

- spec: tạo AC-1 → AC-48
- plan: tạo T1 → T36
- test: tạo mục test cho mọi AC
- mockup: tạo M1 Chơi cờ

## Nhật ký triển khai

- 2026-12-31: Lập Plan (Opus 5.6) · CR-1.
- 2026-12-31 17:05: Đợt 1 (Opus 5.6) · CR-3. Xong T1, T6, T7, T9, T10, T11; một phần T2, T4, T5, T8, T12, T35. Trang chủ là bản tạm, chờ mockup M2. 45 unit test và 15 test trình duyệt qua.
