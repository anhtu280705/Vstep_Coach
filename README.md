# ATUS Coach

Ứng dụng web học cá nhân giúp ôn luyện **VSTEP trình độ B1–B2** theo **lộ trình 14 ngày** (2 tiếng/ngày). Hoạt động offline-first bằng `localStorage` trên trình duyệt, đồng thời hỗ trợ **đăng nhập & đồng bộ đa thiết bị (PC ↔ Điện thoại)** qua Supabase.

---

## Tính năng chính

- **Lộ trình cấp tốc 14 ngày (120 phút/ngày):**
  - Thẻ Hero "Hôm nay" hiển thị vòng tròn tiến độ (`ProgressRing`), số việc còn lại, chuỗi ngày học (*streak*) và nút **Tiếp theo** dẫn thẳng vào bài học kế tiếp.
  - Đồng hồ tập trung 25p / 50p / 120p và lưới tiến độ 14 ngày (Tuần 1 xây nền, Tuần 2 bứt tốc).
- **Kho từ vựng 540 từ B1–B2 (18 chủ đề × 30 từ):**
  - Flashcard lật 2 mặt (IPA, nghĩa tiếng Việt được highlight, ví dụ ngữ cảnh tự động highlight từ khóa, collocations) + **tự động phát âm (TTS)** giọng Anh–Mỹ (`en-US`) / Anh–Anh (`en-GB`) + phím tắt (`Space`, `R`, `1`, `2`, `3`).
  - **Ôn tập xen kẽ sau mỗi 10 từ:** Trộn 4 dạng (*Chọn nghĩa đúng*, *Chọn từ đúng nghĩa*, *Điền từ đúng nghĩa*, *Nghe & Chọn từ*).
  - **Lặp lại ngắt quãng (SRS)** + **Speed Review 20 từ đã học** + thêm/sửa/nhập hàng loạt từ cá nhân.
- **8 chuyên đề Ngữ pháp B1–B2:** Công thức cốt lõi, dấu hiệu nhận biết, lỗi sai hay gặp và **48 câu trắc nghiệm** có giải thích chi tiết.
- **Chiến thuật & Thực hành 4 Kỹ năng VSTEP:**
  - **Listening (Part 1–3):** Mini-test có chế độ *Thi thật (nghe 1 lần)* và lời thoại (*Transcript*).
  - **Reading (4 Passages):** Chiến thuật 60 phút và bài đọc thực hành chấm điểm.
  - **Writing (Task 1 & Task 2):** Task 1 (Thư thân mật / Trang trọng) + **Task 2 tổng hợp đủ 4 dạng Essay** (*Opinion, Discussion, Advantages & Disadvantages, Causes & Solutions*) kèm **khung bài mẫu chung**, bảng tra nhanh 3 khớp nối, 6 đề mẫu, đồng hồ 20p/40p và khung viết đếm từ tự động.
  - **Speaking (Part 1–3):** 9 đề nói mẫu (Part 3 có sơ đồ Mindmap), bộ mẫu câu và **ghi âm micro nghe lại**.
- **Giao diện Graphite & Deep Cobalt (Sáng / Tối) & Đồng bộ Cloud:**
  - Thiết kế tập trung theo bảng màu Than chì & Xanh coban, ô chữ nổi theo danh mục, xuất/nhập sao lưu JSON và tùy chọn đồng bộ tài khoản qua Supabase.

---

## Cài đặt & Khởi chạy

> **Yêu cầu:** [Node.js](https://nodejs.org/) phiên bản 18 trở lên.

### Cách 1: Chạy bằng Terminal (Windows / macOS / Linux)

```bash
git clone https://github.com/anhtu280705/Vstep_Coach.git
cd Vstep_Coach
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

*(Trên Windows PowerShell, nếu gặp lỗi ExecutionPolicy với `npm.ps1`, dùng `npm.cmd install` và `npm.cmd run dev`.)*

### Cách 2: Chạy nhanh 1 chạm trên Windows

1. Tải repo (`git clone` hoặc **Code → Download ZIP** rồi giải nén).
2. Nhấp đúp vào `start-app.bat` — script sẽ tự cài thư viện ở lần chạy đầu tiên và mở `http://localhost:5173`.

---

## Các lệnh NPM

| Lệnh | Mục đích |
| :--- | :--- |
| `npm run dev` | Chạy server phát triển cục bộ (`Vite`) |
| `npm run typecheck` | Kiểm tra kiểu dữ liệu TypeScript (`tsc --noEmit`) |
| `npm run build` | Build production tách chunk tối ưu vào `dist/` |
| `npm run build:single` | Đóng gói toàn bộ ứng dụng thành 1 file `dist/index.html` duy nhất |
| `npm run preview` | Xem trước bản build production |

---

## Đồng bộ đa thiết bị với Supabase (Tùy chọn)

Ứng dụng chạy hoàn toàn offline không cần cấu hình thêm. Nếu muốn đồng bộ tiến độ giữa nhiều thiết bị:

1. Sao chép `.env.example` thành `.env` (hoặc cấu hình trực tiếp trong giao diện *Đăng nhập / Đồng bộ* của app):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
2. Chạy đoạn SQL khởi tạo bảng `user_progress` và chính sách RLS được cung cấp sẵn trong hộp thoại **Cấu hình máy chủ Supabase** của ứng dụng.

---

## Cấu trúc thư mục dự án

```text
Vstep_Coach/
├── index.html                  # Trang HTML gốc, favicon & font chữ
├── package.json                # Khai báo thư viện & scripts
├── vite.config.ts              # Cấu hình Vite, Tailwind v4 & chế độ single-file
├── tsconfig.json               # Cấu hình TypeScript
├── start-app.bat               # Khởi chạy nhanh 1 click trên Windows
├── .env.example                # Mẫu biến môi trường Supabase
└── src/
    ├── App.tsx                 # Khung giao diện chính & lazy-loading các tab
    ├── main.tsx                # Điểm khởi chạy React
    ├── index.css               # Design tokens (Graphite & Cobalt), chip & highlighter
    ├── types/                  # Định nghĩa kiểu dữ liệu TypeScript
    ├── context/                # AppContext (tiến độ học) & AuthContext (Supabase Sync)
    ├── utils/                  # TTS, SRS, highlight từ khóa, storage & state merge
    ├── data/                   # Dữ liệu 540 từ vựng, ngữ pháp, 4 kỹ năng & lộ trình 14 ngày
    └── components/
        ├── Auth/               # Hộp thoại đăng nhập & cấu hình Supabase
        ├── Dashboard/          # Hero hôm nay, ProgressRing, Đồng hồ tập trung & Lộ trình 14 ngày
        ├── Vocab/              # Flashcard, Mini-Quiz 10 từ & Quản lý từ cá nhân
        ├── Grammar/            # Lý thuyết Ngữ pháp & Trắc nghiệm giải thích
        ├── Skills/             # Chiến thuật, Task 2 Template Guide & Thực hành 4 kỹ năng
        ├── Layout/             # Thanh điều hướng Sidebar & DragonBackdrop (tùy chọn)
        └── Settings/           # Cài đặt lịch thi, TTS, giao diện & Sao lưu JSON
```
