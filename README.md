# Vertical Video Feed — Bài kiểm tra đầu vào NetViet

Ứng dụng xem video cuộn dọc (kiểu TikTok/Reels), xây dựng bằng **Next.js 16 (App Router)** và **TypeScript**.

## Thông tin nộp bài

| Hạng mục | Link |
|----------|------|
| **Source code (GitHub)** | https://github.com/haoq02/test_netviet |
| **Vercel** | `https://test-<TenBan>-<3SoCuoi>.vercel.app` |
| **Video demo (Google Drive)** | `https://drive.google.com/...` (quyền: *Anyone with the link*) |

> Đặt tên project trên Vercel: **`Test-<TenBan>-<3SoCuoi>`** (ví dụ: `Test-NguyenVanA-123`).

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # kiểm tra build trước khi deploy
npm start
```

## Tính năng đã làm

### Bắt buộc (Core)

- Feed cuộn dọc, mỗi video một “trang” full viewport (`100dvh`).
- **CSS Scroll Snap**: cuộn snap từng video (`scroll-snap-type: y mandatory`).
- Khung **9:16** (dọc); trên PC (≥1024px) căn giữa, sidebar trái.
- Mỗi card: `<video>`, tên tác giả, mô tả, nút Tim / Bình luận / Chia sẻ bên phải.
- **Click / tap** vào video → Play / Pause.
- Mock data: 5 video (`src/data/mockVideos.ts`) — đủ `id`, `videoUrl`, `authorName`, `description`, `likesCount`.

### Điểm cộng (Bonus)

- **Auto Play/Pause khi cuộn** — Intersection Observer (xem mục dưới).
- Nút **Tim**: đổi đỏ, tăng/giảm số like (+1 / -1).
- **Navigation**: bottom nav (mobile), sidebar trái (PC) — Trang chủ, Khám phá, Hồ sơ.

## Logic Play / Pause khi cuộn trang

Logic nằm trong `src/components/VideoCard.tsx`.

### 1. Auto Play / Pause (cuộn feed)

Dùng **`IntersectionObserver`** theo dõi từng `<section>` (một video):

```ts
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
        void play();   // ≥ 60% card trong viewport → phát
      } else {
        pause();       // cuộn ra / card không đủ visible → dừng
      }
    });
  },
  { threshold: [0, 0.6, 1] }
);
observer.observe(section);
```

**Ý nghĩa:**

- Video **tự phát** khi card chiếm **≥ 60%** chiều cao viewport (đang xem chính).
- Video **tự dừng** khi cuộn sang video khác hoặc card chỉ lộ một phần nhỏ.
- Ngưỡng `0.6` tránh trường hợp hai video cùng “nửa màn” đều phát.

Video dùng `muted` + `playsInline` để trình duyệt (đặc biệt mobile Safari) cho phép autoplay khi cuộn.

### 2. Play / Pause thủ công (click / tap)

- **Desktop:** `onClick` trên khung video → gọi `togglePlayPause()` (`HTMLVideoElement.play()` / `.pause()`).
- **Mobile:** phân biệt **tap** và **vuốt**:
  - `touchstart` lưu tọa độ;
  - `touchend`: nếu di chuyển **&lt; 12px** → coi là tap → play/pause;
  - nếu vuốt xa hơn → chỉ cuộn feed, không toggle.
- `touch-action: pan-y` trên feed/khung video để vuốt dọc không bị chặn.
- Click nút Tim / Bình luận / Chia sẻ dùng `stopPropagation` + `data-action-btn` để không kích hoạt play/pause.

### 3. Tương tác giữa auto và thủ công

- User **pause** bằng tap → video dừng; khi cuộn sang video khác, observer **pause** video cũ và **play** video mới đang visible.
- User **play** thủ công trên video đang lộ một phần → vẫn tuân theo observer khi cuộn (video ra khỏi ngưỡng 60% sẽ bị pause).

## Cấu trúc thư mục

```
src/
├── app/                 # layout, page, globals.css (scroll snap)
├── components/
│   ├── VideoFeed.tsx    # container cuộn
│   ├── VideoCard.tsx    # video + observer + play/pause
│   ├── ActionButtons.tsx
│   └── Navigation.tsx
├── data/mockVideos.ts
└── types/video.ts
```

## Deploy lên Vercel

1. Đẩy repo **public** lên GitHub.
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → import repo.
3. **Project Name:** `Test-<TenBan>-<3SoCuoi>` (đúng format đề bài).
4. Framework: Next.js (tự nhận). Build: `next build`. Không cần biến môi trường.
5. Deploy → copy URL vào README / email nộp bài.

## Nộp bài qua email

Gửi email kèm **3 link**:

1. GitHub (public repo)  
2. Vercel (app đã deploy)  
3. Google Drive — video demo (quyền *Anyone with the link*)

**Gợi ý quay video demo:** cuộn 5 video, tap play/pause, bấm tim, thử mobile + PC (sidebar / 9:16).

## Công nghệ

- Next.js 16 (App Router), React 19, TypeScript  
- Tailwind CSS 4  
- lucide-react (icons)
