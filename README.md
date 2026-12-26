# Trích xuất ngày tháng (ứng dụng Windows)

Mã nguồn độc lập, tách từ "Công cụ hỗ trợ chỉnh lý" 1.8.1. Khi đã phát hành, giữ nguyên `productName` ngoài cùng và `appId` trong `package.json`: đổi là mất dữ liệu của người dùng và bộ cài không nâng cấp được bản cũ.

Trích xuất ngày bắt đầu, ngày kết thúc và số trang của hồ sơ từ PDF. Quy tắc giữ nguyên văn từ `bt-ngày-tháng-2.2`, nằm trong `electron/dateExtractor.ts`, `src/dates/geminiService.ts` và `src/dates/formatters.ts`. Danh sách và kết quả tự lưu, mở lại vẫn còn.

Cần khóa Gemini API (nhập trong **Cấu hình**) và Internet.

## Giao diện theo mùa
`src/themes/`: danh sách và bảng chọn (`Theme.tsx`), cảnh (`Scenes.tsx`, `TetScene.tsx`), hình vẽ (`*Art.tsx`), hiệu ứng (`fireworks.ts`, `drift.ts`), bảng màu (`themes.css`). Chọn bằng nút bảng màu ở góc phải.

## Dựng lại
    npm install
    npm start        # chạy thử
    npm run dist     # tạo bộ cài trong release/
