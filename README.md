# e-Portfolio 2026: Hồ sơ năng lực số định danh .id.vn có chứng thực mật mã (Bảng A)

> Sản phẩm dự thi Cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio năm 2026, chủ đề **"Dấu ấn UTE - Định danh số, kiến tạo năng lực"** (Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng và Trung tâm Internet Việt Nam VNNIC).

## 1. Giới thiệu sản phẩm
- **Thí sinh:** Phạm Nguyễn Hưng (MSSV: `26115053126321`, Lớp `26T3`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng)
- **Bảng thi:** Bảng A (Tự phát triển Full-stack, thi cá nhân)
- **Định hướng chuyên môn:** An toàn thông tin (Information Security)
- **Tên miền public (.id.vn):** `https://phamhung08.id.vn` *(đã xác thực eKYC tại Tino / VNNIC và gắn HTTPS trên Vercel)*
- **Link Video thuyết minh (Vòng 2):** *(cập nhật trước hạn nộp Vòng 2 ngày 25/01/2027)*
- **Các tính năng trọng tâm:**
  - Dashboard sinh động từ cơ sở dữ liệu PostgreSQL đầy đủ 7 mục **M1 đến M7** (M1-M6 bắt buộc, M7 Nhật ký An toàn thông tin khuyến khích), hỗ trợ song ngữ **Việt / Anh** và chế độ **Sáng / Tối** đạt chuẩn tương phản WCAG AA.
  - Biểu đồ Radar **6 miền năng lực số** tham chiếu đúng **Thông tư 02/2025/TT-BGDĐT** (thang 8 bậc, liên kết trực tiếp với dự án minh chứng).
  - **Định danh số chuẩn W3C `did:web` (`/.well-known/did.json`)** gắn với tên miền `.id.vn` và **luồng chứng thực chống làm giả Ed25519 + SHA-256** theo mô hình W3C Verifiable Credentials / Open Badges 3.0.
  - **Phân quyền 3 vai trò (RBAC):** Khách công khai (`/` , `/verify`, `/blueprint`, `/cv`), Quản trị (`/admin` CRUD M1-M7 + Audit Log + Reset Demo), và Người xác thực (`/verifier` ký số Ed25519 / từ chối).
  - **Trang Phác thảo Vòng 1 (`/blueprint`)** có chế độ in PDF 1 trang chuẩn tiêu chí K3, và **Xuất CV PDF động (`/cv`)** gắn mã QR.

## 2. Công nghệ sử dụng
- **Frontend & Backend:** Next.js 15 (App Router, TypeScript), React 19, Tailwind CSS v4
- **Cơ sở dữ liệu & ORM:** PostgreSQL 16 + Prisma ORM v6
- **Mật mã học & Bảo mật:** Node.js `crypto` (Ed25519 + SHA-256), `bcryptjs` (băm mật khẩu), `jose` (JWT HttpOnly Cookie), `zod` (kiểm tra đầu vào), Security Headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`)
- **Biểu đồ & QR:** Recharts, `qrcode`
- **Container hóa:** Docker (multi-stage standalone) + Docker Compose

## 3. Sơ đồ kiến trúc & Cơ sở dữ liệu
```text
[Trình duyệt: Khách / Admin / Verifier]
        |  HTTPS (.id.vn)
        v
[Next.js 15 App Router + Route Handlers]
  |-- Public UI: /, /blueprint, /verify/[code], /cv, /posts/[slug]
  |-- W3C DID:   /.well-known/did.json (Ed25519 Public Key JWK)
  |-- Auth RBAC: /api/auth/* (JWT HttpOnly + bcryptjs)
  |-- Admin API: /api/admin/items, /api/admin/reset (Role: ADMIN)
  |-- Verify API:/api/verify, /api/verify/[code] (Ed25519 + SHA-256)
        |
        v
[Prisma ORM] ---> [PostgreSQL 16 (10 bảng: users, profile, educations,
                   skills, projects, achievements, activities, posts,
                   verifications, audit_logs)]
```

## 4. Hướng dẫn chạy trên máy cá nhân (Docker Compose - Tiêu chí K11)
Yêu cầu cài đặt: Docker Desktop (hoặc Docker Engine + Docker Compose v2).

```bash
# 1. Sao chép tệp cấu hình mẫu và điền giá trị môi trường
cp .env.example .env

# 2. Khởi chạy toàn bộ ứng dụng và cơ sở dữ liệu PostgreSQL
docker compose up --build
```

Sau khi container khởi động (tự động áp dụng schema Prisma và nạp dữ liệu mẫu qua `docker-entrypoint.sh`):
- Trang công khai Dashboard: `http://localhost:3000`
- Trang Phác thảo Vòng 1: `http://localhost:3000/blueprint`
- Tài liệu định danh DID: `http://localhost:3000/.well-known/did.json`
- Kiểm tra sức khỏe hệ thống: `http://localhost:3000/api/health`

### Chạy phát triển không cần Docker (Node.js 22+)
```bash
npm install
npx prisma generate
npm run dev
```
*(Nếu biến `DATABASE_URL` chưa cấu hình trong môi trường phát triển cục bộ, hệ thống tự động sử dụng tệp dữ liệu cục bộ `.data/eportfolio-dev.json` để kiểm thử nhanh đầy đủ CRUD và ký số Ed25519.)*

## 5. Hồ sơ triển khai (Phụ lục 2)
| Hạng mục | Khai báo |
| :--- | :--- |
| **Nền tảng chạy ứng dụng** | Vercel (gói Free, tự động HTTPS cho tên miền `.id.vn`, không bị cold start chậm) |
| **Nền tảng cơ sở dữ liệu** | Neon / Supabase PostgreSQL (gói Free) |
| **Hình thức triển khai** | Build trực tiếp từ GitHub repo trên cloud; hỗ trợ đóng gói Docker image qua `Dockerfile` và `docker-compose.yml` |
| **Runtime, phiên bản chính** | Node.js 22 LTS, Next.js 15, PostgreSQL 16 |
| **Biến môi trường** | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DOMAIN_NAME`, `JWT_SECRET`, `ED25519_PRIVATE_KEY_B64`, `ED25519_PUBLIC_KEY_B64`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_VERIFIER_EMAIL`, `SEED_VERIFIER_PASSWORD` *(chỉ liệt kê tên biến, không ghi giá trị bí mật)* |
| **Khởi tạo cơ sở dữ liệu** | `npx prisma db push` và `npm run prisma:seed` (tự động chạy trong `docker-entrypoint.sh`) |
| **Giới hạn gói đang dùng** | Vercel Hobby Free (serverless function timeout 10s, băng thông 100GB/tháng); Neon Free PostgreSQL (0.5GB dung lượng, auto-suspend sau 5 phút không hoạt động và tự đánh thức dưới 3 giây) |
| **Khôi phục dữ liệu demo** | Đăng nhập tài khoản Admin tại `/login` -> vào `/admin` -> bấm nút **"Khôi phục dữ liệu demo"** (hoặc gọi `POST /api/admin/reset` với phiên Admin) |

## 6. Khai báo sử dụng công cụ AI và nguồn bên thứ ba
- **Thư viện mã nguồn mở:** Next.js, React, Tailwind CSS, Prisma, Recharts, `qrcode`, `bcryptjs`, `jose`, `zod` (giấy phép MIT/Apache-2.0).
- **Hỗ trợ từ công cụ AI:** Sử dụng trợ lý lập trình AI (Antigravity / Gemini) hỗ trợ rà soát kiến trúc chuẩn W3C `did:web`, tạo cấu trúc mã nguồn ban đầu, kiểm tra độ tương phản màu WCAG AA và hoàn thiện tài liệu kỹ thuật. Toàn bộ cấu trúc, dữ liệu cá nhân, kiểm thử và triển khai đều do thí sinh rà soát và chịu trách nhiệm.
