# Chess A4

Trang tĩnh chơi cờ vua với nhân vật biết nói, chạy tại https://cva4.com/chess/ (GitHub Pages, Astro, TypeScript). Yêu cầu: `docs/specs/001-chess-a4-website/spec.md`. Việc còn lại: `docs/TODO.md`.

## Quy tắc

- Trả lời, viết tài liệu và comment bằng tiếng Việt. Không tự commit, push hay tạo branch: người dùng tự làm.
- Giao diện mới phải có mockup được duyệt trước khi code. Phong cách: Đấu trường (mockup M1c).
- Mọi chữ hiện ra nằm trong `src/i18n/ui/*.json`; màu nằm trong `src/styles/global.css` hoặc `theme.json`. CSS dùng thuộc tính logic (`inline-start`...) vì sẽ có tiếng Ả Rập, Ba Tư, Urdu; riêng bàn cờ luôn trái sang phải.
- Không thêm thư viện khi chưa hỏi.

## Code nằm ở đâu

| Thư mục                    | Việc                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------- |
| `src/game/`                | Luật cờ (bọc chess.js), hiểu câu lệnh gõ và nói                                        |
| `src/engine/`              | Stockfish qua UCI trong Web Worker, 10 cấp độ, chấm nước đi                            |
| `src/board/`               | Bàn 2D, 2.5D (`board2d.ts`), 3D (`board3d.ts`); mỗi thư mục trong `themes/` là một mẫu |
| `src/characters/`          | Mỗi thư mục là một nhân vật: `character.json`, `art.svg`, `lines/`, `voice/`           |
| `src/voice/`               | Giọng nói nhiều nguồn, nghe lệnh                                                       |
| `src/play/`                | Điều khiển trang Chơi cờ                                                               |
| `public/engine/stockfish/` | Stockfish 19 Lite, GPL-3.0, giữ nguyên file gốc và giấy phép                           |

## Bẫy

- Three.js chỉ được `import()` khi người xem chọn 3D. Đừng import `board3d.ts` ở nơi khác.
- Bàn nghiêng 2.5D: bàn và ô cùng mặt phẳng nên cú bấm có thể rơi vào bàn; `.board` phải `pointer-events: none`.
- Thêm file `src/i18n/ui/<mã>.json` là ngôn ngữ đó tự có trang và hiện trong ô chọn ngôn ngữ.
- GitHub Pages không đặt được COOP / COEP nên chỉ dùng engine một luồng.

## Lệnh

`npm run dev` · `npm test` · `npm run build` rồi `npm run test:e2e` · `npm run lint` · `npm run check`

## Giai đoạn dự án

- Giai đoạn: Đang phát triển
- Cập nhật: 2026-12-31

## Hiệu năng

- Nhạy cảm hiệu năng: Không

## Quản lý công việc

- Dùng docs/TODO.md: Có
