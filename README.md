# e-Portfolio 2026: Hồ sơ năng lực số định danh `.id.vn` có chứng thực mật mã (Bảng A)

> Sản phẩm dự thi Cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio năm 2026, chủ đề **"Dấu ấn UTE - Định danh số, kiến tạo năng lực"** (Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng và Trung tâm Internet Việt Nam VNNIC).

## 1. Giới thiệu sản phẩm
- **Thí sinh:** Phạm Nguyễn Hưng (MSSV: `26115053126321`, Lớp `26T3`, Khóa `K26`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng)
- **Bảng thi:** Bảng A (Tự phát triển Full-stack, thi cá nhân)
- **Định hướng chuyên môn:** Phát triển An toàn thông tin
- **Tên miền public (`.id.vn`):** `https://phamhung08.id.vn` *(đã xác thực eKYC tại Tino / VNNIC và gắn HTTPS trên Vercel)*
- **CV Số VNNIC:** `https://cvso.danhba.id.vn/cv/phamhung08`
- **Link Video thuyết minh (Vòng 2, 3–5 phút):** `[Chờ cập nhật sau kết quả Vòng 1 / trước hạn nộp Vòng 2 ngày 25/01/2027]`

### Các tính năng trọng tâm
- **Dashboard động từ Neon PostgreSQL (M1 đến M7):** Đầy đủ ảnh chân dung thật (fallback monogram `PNH`), thông tin học vấn (M2), khung 6 miền năng lực số (M3), 3 dự án thật (M4), sổ cái chứng chỉ (M5), hoạt động theo năm (M6) và nhật ký kỹ thuật (M7). Hỗ trợ song ngữ **Việt / Anh** và chế độ **Sáng / Tối** đạt chuẩn tương phản WCAG AA (`>= 4.5:1`).
- **Biểu đồ Radar 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT):** Thang 8 bậc (Dữ liệu `3/8`, Giao tiếp `4/8`, Sáng tạo `6/8`, An toàn `6/8`, Giải quyết VĐ `6/8`, Ứng dụng AI `7/8`), liên kết trực tiếp với dự án minh chứng.
- **Định danh chuẩn W3C `did:web` (`/.well-known/did.json`) & Chữ ký số Ed25519 + SHA-256:** Chống làm giả hồ sơ; khi bản ghi đã ký bị chỉnh sửa sau thời điểm duyệt, cổng `/verify/[code]` lập tức phát hiện và bật cảnh báo **`TAMPERED`**.
- **Phân quyền 3 vai trò (RBAC):** Khách công khai (`/`, `/verify`, `/blueprint`, `/cv`), Quản trị (`/admin` thêm/sửa/xóa M1–M7 + Audit Log + Reset Demo) và Người xác thực (`/verifier` đối chiếu SHA-256, ký số Ed25519 / từ chối).
- **Trang Phác thảo Vòng 1 (`/blueprint`):** Có chế độ in PDF 1 trang chuẩn tiêu chí `K3`, và **Xuất CV PDF động (`/cv`)** gồm 3 mẫu kèm mã QR trỏ về `.id.vn`.

### Ảnh chụp màn hình thực tế trên Production (`https://phamhung08.id.vn`)

**Dashboard Monograph (Light Mode, 1440×900)**
![Dashboard Light Mode](docs/dashboard-light.png)

**Dashboard Monograph (Dark Mode, 1440×900)**
![Dashboard Dark Mode](docs/dashboard-dark.png)

**Cổng kiểm chứng toàn vẹn Ed25519 + SHA-256 (`/verify/UTE-PRJ-2026-01`)**
![Cổng xác thực Ed25519](docs/verify-ed25519.png)

---

## 2. Công nghệ sử dụng
- **Frontend & Backend:** Next.js 15 (App Router, TypeScript), React 19, Tailwind CSS v4
- **Cơ sở dữ liệu & ORM:** PostgreSQL 16 (Neon Cloud Free trên production) + Prisma ORM v6
- **Mật mã học & Bảo mật:** Node.js `crypto` (Ed25519 + SHA-256), `bcryptjs` (băm mật khẩu), `jose` (JWT HttpOnly Cookie + SameSite), `zod` (kiểm tra đầu vào API), Security Headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`)
- **Biểu đồ & QR:** Recharts, `qrcode`
- **Container hóa:** Docker (multi-stage standalone) + Docker Compose

---

## 3. Sơ đồ kiến trúc & Cơ sở dữ liệu
```text
[Trình duyệt: Khách / Admin / Verifier]
        |  HTTPS (phamhung08.id.vn)
        v
[Next.js 15 App Router + Route Handlers]
  |-- Public UI: /, /blueprint, /verify/[code], /cv, /posts/[slug]
  |-- W3C DID:   /.well-known/did.json (Ed25519 Public Key JWK)
  |-- Auth RBAC: /api/auth/* (JWT HttpOnly + bcryptjs)
  |-- Admin API: /api/admin/items, /api/admin/reset (Role: ADMIN)
  |-- Verify API:/api/verify, /api/verify/[code] (Ed25519 + SHA-256)
  |-- Health:    /api/health (storageEngine: "postgresql")
        |
        v
[Prisma ORM v6] ---> [Neon PostgreSQL 16 (10 bảng: users, profile, educations,
                       skills, projects, achievements, activities, posts,
                       verifications, audit_logs)]
```

---

## 4. Hướng dẫn chạy trên máy cá nhân (Docker Compose - Tiêu chí K11)
Yêu cầu cài đặt: Docker Desktop (hoặc Docker Engine + Docker Compose v2).

```bash
# 1. Sao chép tệp cấu hình mẫu và điền giá trị môi trường
cp .env.example .env

# 2. Khởi chạy toàn bộ ứng dụng và cơ sở dữ liệu PostgreSQL
docker compose up --build
```

Sau khi container khởi động (tự động áp dụng schema Prisma `prisma db push` và nạp dữ liệu mẫu `prisma/seed.ts` qua `docker-entrypoint.sh`):
- Trang công khai Dashboard: `http://localhost:3000`
- Trang Phác thảo Vòng 1: `http://localhost:3000/blueprint`
- Tài liệu định danh DID: `http://localhost:3000/.well-known/did.json`
- Kiểm tra sức khỏe hệ thống: `http://localhost:3000/api/health`

### Chạy phát triển cục bộ (Node.js 22+)
```bash
npm install
npm run prisma:generate
# Nếu đã cấu hình DATABASE_URL trong .env:
npm run prisma:push
npm run prisma:seed
npm run dev
```
*(Nếu biến `DATABASE_URL` chưa cấu hình trong môi trường phát triển cục bộ, hệ thống tự động sử dụng tệp dữ liệu cục bộ `.data/eportfolio-dev.json` để kiểm thử nhanh đầy đủ CRUD và ký số Ed25519.)*

---

## 5. Hồ sơ triển khai (Phụ lục 2)
| Hạng mục | Khai báo |
| :--- | :--- |
| **1. Nền tảng chạy ứng dụng** | Vercel (gói Hobby Free, tự động SSL/HTTPS cho tên miền `phamhung08.id.vn`) |
| **2. Nền tảng cơ sở dữ liệu** | Neon PostgreSQL (gói Free `free_v3`, region Singapore `sin1`, không tự pause sau 7 ngày như một số nền tảng miễn phí khác) |
| **3. Hình thức triển khai** | Triển khai tự động từ GitHub repo trên Vercel; đồng thời đóng gói Docker image tái lập qua `Dockerfile`, `docker-compose.yml` và `docker-entrypoint.sh` |
| **4. Runtime, phiên bản chính** | Node.js 22 LTS, Next.js 15, React 19, Prisma ORM v6, PostgreSQL 16 |
| **5. Biến môi trường cần cấu hình** | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DOMAIN_NAME`, `JWT_SECRET`, `ED25519_PRIVATE_KEY_B64`, `ED25519_PUBLIC_KEY_B64`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_VERIFIER_EMAIL`, `SEED_VERIFIER_PASSWORD` *(chỉ liệt kê tên biến, tuyệt đối không ghi giá trị bí mật vào repository)* |
| **6. Khởi tạo cơ sở dữ liệu** | Chạy `npm run prisma:push` để đồng bộ schema và `npm run prisma:seed` để nạp dữ liệu mẫu ban đầu (tự động chạy trong `docker-entrypoint.sh` khi dùng Docker) |
| **7. Giới hạn gói đang dùng & Cold start** | Vercel Hobby Free (serverless timeout 10s, băng thông 100GB/tháng); Neon Free (0.5GB lưu trữ, tự nghỉ sau 5 phút nhàn rỗi và đánh thức cold start dưới 5 giây, tổng thời gian phản hồi dưới 60 giây) |
| **8. Cách khôi phục dữ liệu demo** | Đăng nhập tài khoản `ADMIN` tại `/login` -> mở `/admin` -> bấm nút **"Khôi phục dữ liệu demo"** (hoặc gọi `POST /api/admin/reset` với cookie phiên Admin) |

---

## 6. Khai báo minh bạch công cụ AI & Thư viện bên thứ ba (Mục 9 & Phụ lục 2)
- **Công cụ AI hỗ trợ:** Trong quá trình phát triển, thí sinh sử dụng trợ lý lập trình AI (Antigravity / Gemini) ở vai trò hỗ trợ rà soát kiến trúc hệ thống, chuẩn hóa giao diện WCAG AA (Light/Dark), kiểm thử tự động các luồng API/responsive và biên tập cấu trúc tài liệu kỹ thuật. Toàn bộ định hướng ý tưởng, thông tin cá nhân, 3 dự án thực tế, quá trình kiểm chứng mã nguồn, cấu hình tên miền `.id.vn` và chịu trách nhiệm trước Hội đồng chấm thi do thí sinh **Phạm Nguyễn Hưng (MSSV `26115053126321`)** trực tiếp thực hiện.
- **Thư viện mã nguồn mở:** Next.js, React, Tailwind CSS, Prisma ORM, Recharts, `qrcode`, `bcryptjs`, `jose`, `zod` (theo giấy phép MIT / Apache-2.0).
- **Quy chuẩn tham chiếu:** W3C Decentralized Identifiers (`did:web`), W3C Verifiable Credentials / Open Badges 3.0, Khung năng lực số Thông tư `02/2025/TT-BGDĐT` và thể lệ cuộc thi Thiết kế e-Portfolio UTE Đà Nẵng × VNNIC 2026.
