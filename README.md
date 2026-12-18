# e-Portfolio 2026: Hồ sơ năng lực số định danh `.id.vn` có chứng thực mật mã (Bảng A)

> Sản phẩm dự thi Cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio năm 2026, chủ đề **"Dấu ấn UTE - Định danh số, kiến tạo năng lực"** (Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng và Trung tâm Internet Việt Nam VNNIC).

## 1. Giới thiệu sản phẩm
- **Tên nhóm dự thi:** **UTE-26T3** *(Bảng A — Tự phát triển Full-stack, hình thức Nhóm 2 thành viên)*
- **Thành viên 1 (Đại diện nhóm / Hiển thị hồ sơ chính):** Phạm Nguyễn Hưng (MSSV: `26115053126321`, Lớp `26T3`, Khóa `K26`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng, `phamnguyenhung.dev@gmail.com`)
- **Thành viên 2 (Đồng tác giả):** Phạm Trường Kiên (MSSV: `26115053126326`, Lớp `26T3`, Khóa `K26`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng, `truongkienpham170@gmail.com`)
- **Phân công vai trò:** Phạm Nguyễn Hưng phụ trách kiến trúc hệ thống Next.js/Prisma, tầng mật mã `did:web` + `Ed25519` và triển khai Vercel/Neon; Phạm Trường Kiên phụ trách kiểm thử phân quyền 3 vai trò (`ADMIN`/`VERIFIER`/`Khách`), rà soát trải nghiệm đa thiết bị, nội dung năng lực số M1–M7 và hoàn thiện hồ sơ/tài liệu dự thi.
- **Định hướng chuyên môn:** Phát triển An toàn thông tin
- **Tên miền public (`.id.vn`):** `https://phamhung08.id.vn` *(đã xác thực eKYC tại Tino / VNNIC và gắn HTTPS trên Vercel; đại diện cho nhóm `UTE-26T3` theo Mục 3 thể lệ)*
- **CV Số VNNIC:** `https://cvso.danhba.id.vn/cv/phamhung08`
- **Link Video thuyết minh (Vòng 2, 3–5 phút):** `[Chờ cập nhật sau kết quả Vòng 1 / trước hạn nộp Vòng 2]`
- **Hồ sơ tài liệu đính kèm:** Thư mục [`docs/submission/`](docs/submission/) chứa Bản mô tả sản phẩm PDF (`<= 5` trang), Kịch bản Video Vòng 2 (4 phút) và Bản in Phác thảo Vòng 1 (`K3`).

### Các tính năng trọng tâm
- **Dashboard động từ Neon PostgreSQL (M1 đến M7):** Đầy đủ ảnh chân dung thật (fallback monogram `PNH`), thông tin học vấn (M2), khung 6 miền năng lực số (M3), 3 dự án thật kèm ảnh chụp sản phẩm triển khai & sơ đồ kiến trúc vector (M4), sổ cái chứng chỉ (M5), hoạt động theo năm (M6) và nhật ký kỹ thuật (M7). Hỗ trợ song ngữ **Việt / Anh**, bảng lệnh `Ctrl+K` và chế độ **Sáng / Tối** đạt chuẩn tương phản WCAG AA (`>= 4.5:1`), không nháy trắng (FOUC-free) khi tải lại.
- **Biểu đồ Radar 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT):** Thang 8 bậc (Dữ liệu `3/8`, Giao tiếp `4/8`, Sáng tạo `6/8`, An toàn `6/8`, Giải quyết VĐ `6/8`, Ứng dụng AI `7/8`), hỗ trợ điều hướng bàn phím chuẩn ARIA `tablist` và liên kết trực tiếp với dự án minh chứng.
- **Định danh chuẩn W3C `did:web` (`/.well-known/did.json`) & Chữ ký số Ed25519 + SHA-256:** Chống làm giả hồ sơ; khi bản ghi đã ký bị chỉnh sửa sau thời điểm duyệt, cổng `/verify/[code]` lập tức phát hiện và bật cảnh báo **`TAMPERED`**.
- **Phân quyền 3 vai trò (RBAC):** Khách công khai (`/`, `/blueprint`, `/verify`, `/cv`, `/posts/[slug]`), Quản trị (`/admin` thêm/sửa/xóa M1–M7 + kiểm tra chuỗi Audit Log + Reset Demo) và Người xác thực (`/verifier` đối chiếu SHA-256, ký số Ed25519 / từ chối).
- **Trang Phác thảo Vòng 1 (`/blueprint`) & Xuất CV PDF động (`/cv`):** Bản Phác thảo 1 trang chuẩn `K3` kèm bản in 3 mẫu CV A4 có mã QR trỏ về `.id.vn`.
- **Tối ưu hiệu năng & Chuyển động GPU:** Dedupe truy vấn theo request bằng `React.cache`, hiệu ứng chuyển trang/Scroll-Driven Animations thuần compositor, `IntersectionObserver` Scrollspy không gây reflow, kèm `robots.txt` và `sitemap.xml` chuẩn SEO.

### Ảnh chụp màn hình thực tế trên Production (`https://phamhung08.id.vn`)

**Dashboard Monograph (Light Mode, 1440×900)**
![Dashboard Light Mode](docs/dashboard-light.png)

**Dashboard Monograph (Dark Mode, 1440×900)**
![Dashboard Dark Mode](docs/dashboard-dark.png)

**Cổng kiểm chứng toàn vẹn Ed25519 + SHA-256 (`/verify/UTE-PRJ-2026-01`)**
![Cổng xác thực Ed25519](docs/verify-ed25519.png)

**Phác thảo cấu trúc Vòng 1 (`/blueprint`, Tiêu chí K3)**
![Phác thảo cấu trúc Vòng 1](docs/blueprint-k3.png)

---

## 2. Công nghệ sử dụng & Lớp Bảo mật OWASP
- **Frontend & Backend:** Next.js 15 (App Router, TypeScript), React 19, Tailwind CSS v4
- **Cơ sở dữ liệu & ORM:** PostgreSQL 16 (Neon Cloud Free trên production) + Prisma ORM v6
- **Mật mã học & Bảo mật:**
  - Chữ ký số **Ed25519** + băm chuẩn hóa **SHA-256** (`Node.js crypto`), tài liệu khóa công khai W3C `did:web`.
  - Xác thực phiên **JWT (`jose`, khóa cứng `HS256`, `iss`, `aud`, `jti`)** lưu trong cookie `__Host-eportfolio_session` (`HttpOnly`, `SameSite=Lax`, `Secure` trên HTTPS); thu hồi token ngay lập tức qua bảng `revoked_tokens` khi gọi `/api/auth/logout`.
  - Bảo vệ **CSRF theo `Origin`/`Referer`** và `Content-Type: application/json`, **Rate Limit đăng nhập (`429`)** chống brute-force theo cặp `(IP, Email)`, chống **Timing Enumeration** trong `authenticateUser`.
  - **Hash-chained `AuditLog`** nối chuỗi SHA-256 chống sửa xóa ngược lịch sử, kiểm chứng qua `/api/admin/audit-verify`.
  - Kiểm tra đầu vào bằng `zod`, chặn SSRF URL nội bộ, tắt `productionBrowserSourceMaps` và áp đầy đủ Security Headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`).
- **Biểu đồ & QR:** Recharts, `qrcode`
- **Container hóa:** Docker (multi-stage standalone) + Docker Compose

---

## 3. Sơ đồ kiến trúc & Cơ sở dữ liệu (11 bảng)
```text
[Trình duyệt: Khách / Admin / Verifier]
        |  HTTPS (phamhung08.id.vn) + CSP / HSTS / COOP / CORP
        v
[Next.js 15 App Router + Route Handlers]
  |-- Public UI:  /, /blueprint, /verify/[code], /cv, /posts/[slug]
  |-- Discovery:  /robots.txt, /sitemap.xml, /.well-known/did.json
  |-- Auth RBAC:  /api/auth/* (JWT jti + RevokedToken + Rate-limit 429)
  |-- Admin API:  /api/admin/items, /api/admin/reset, /api/admin/audit-verify
  |-- Verify API: /api/verify, /api/verify/[code] (Ed25519 + SHA-256)
  |-- Health:     /api/health (storageEngine: "postgresql")
        |
        v
[Prisma ORM v6] ---> [Neon PostgreSQL 16 (11 bảng: users, profile, educations,
                       skills, projects, achievements, activities, posts,
                       verifications, audit_logs, revoked_tokens)]
```

---

## 4. Kịch bản kiểm thử 3 vai trò dành cho Ban Giám khảo
1. **Vai trò Khách (Public):** Truy cập `https://phamhung08.id.vn`, chuyển Light/Dark, VI/EN, xem `/blueprint`, `/cv`, và mở `/verify/UTE-PRJ-2026-01` để kiểm chứng trạng thái `VALID` bằng khóa công khai tại `/.well-known/did.json`.
2. **Vai trò Thí sinh (`ADMIN`):** Đăng nhập tại `/login`, mở `/admin`, thêm/sửa một mục rồi tải lại trang chủ `/` để xác nhận dữ liệu lưu bền vững vào Neon PostgreSQL.
3. **Vai trò Hội đồng (`VERIFIER`):** Đăng nhập tài khoản Verifier, vào `/verifier` — hai dự án `UTE-PRJ-2026-02` và `UTE-PRJ-2026-03` được để sẵn trạng thái **`PENDING`** trong hàng đợi để Hội đồng trực tiếp bấm **"Ký xác thực Ed25519"** và quan sát trạng thái chuyển sang `VALID`.
4. **Thử nghiệm chống giả mạo (`TAMPERED`) & Khôi phục:** Sau khi ký duyệt một bản ghi, dùng tài khoản `ADMIN` sửa 1 trường nội dung của chính bản ghi đó mà không ký lại -> quay về `/verify/[code]` sẽ thấy cảnh báo **`TAMPERED`** (lệch SHA-256). Cuối cùng bấm **"Khôi phục dữ liệu demo"** trong `/admin` để đưa toàn hệ thống về trạng thái chuẩn ban đầu.

---

## 5. Kiểm thử tự động, CI/CD & Hướng dẫn chạy Docker (`K11`)

### Kiểm thử tự động (`npm test` & GitHub Actions CI)
```bash
npm run typecheck   # Kiểm tra kiểu TypeScript nghiêm ngặt
npm run lint        # ESLint Next.js (0 errors, 0 warnings)
npm test            # 8 unit tests (SHA-256, Ed25519, TAMPERED, AuditLog chain, SSRF, Rate-limit, Seed)
npm run check       # Chạy gộp typecheck + lint + test
```
Pipeline CI tại [`.github/workflows/ci.yml`](.github/workflows/ci.yml) tự động chạy `prisma generate`, `typecheck`, `lint`, `test`, quét Anti-Slop, kiểm tra cú pháp `docker compose config -q` và `npm run build` trên mỗi lần push/PR vào `main`.

### Chạy trên máy cá nhân bằng Docker Compose (Tiêu chí K11)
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

## 6. Hồ sơ triển khai (Phụ lục 2)
| Hạng mục | Khai báo |
| :--- | :--- |
| **1. Nền tảng chạy ứng dụng** | Vercel (gói Hobby Free, tự động SSL/HTTPS cho tên miền `phamhung08.id.vn`) |
| **2. Nền tảng cơ sở dữ liệu** | Neon PostgreSQL (gói Free `free_v3`, region Singapore `sin1`, không tự pause sau 7 ngày) |
| **3. Hình thức triển khai** | Triển khai tự động từ GitHub repo trên Vercel; đóng gói Docker image tái lập qua `Dockerfile`, `docker-compose.yml` và `docker-entrypoint.sh`; kiểm tra tự động qua GitHub Actions CI |
| **4. Runtime, phiên bản chính** | Node.js 22 LTS, Next.js 15, React 19, Prisma ORM v6, PostgreSQL 16 |
| **5. Biến môi trường cần cấu hình** | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DOMAIN_NAME`, `JWT_SECRET`, `ED25519_PRIVATE_KEY_B64`, `ED25519_PUBLIC_KEY_B64`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_VERIFIER_EMAIL`, `SEED_VERIFIER_PASSWORD` *(chỉ liệt kê tên biến, tuyệt đối không ghi giá trị bí mật vào repository)* |
| **6. Khởi tạo cơ sở dữ liệu** | Chạy `npm run prisma:push` để đồng bộ schema 11 bảng và `npm run prisma:seed` để nạp dữ liệu mẫu ban đầu (tự động chạy trong `docker-entrypoint.sh` khi dùng Docker) |
| **7. Giới hạn gói đang dùng & Cold start** | Vercel Hobby Free (serverless timeout 10s, băng thông 100GB/tháng); Neon Free (0.5GB lưu trữ, tự nghỉ sau 5 phút nhàn rỗi và đánh thức cold start dưới 5 giây, tổng thời gian phản hồi dưới 60 giây) |
| **8. Cách khôi phục dữ liệu demo** | Đăng nhập tài khoản `ADMIN` tại `/login` -> mở `/admin` -> bấm nút **"Khôi phục dữ liệu demo"** (hoặc gọi `POST /api/admin/reset` với cookie phiên Admin) |

---

## 7. Khai báo minh bạch công cụ AI & Thư viện bên thứ ba (Mục 9 & Phụ lục 2)
- **Công cụ AI hỗ trợ:** Trong quá trình phát triển, nhóm sử dụng trợ lý lập trình AI (Antigravity / Gemini) ở vai trò hỗ trợ rà soát kiến trúc hệ thống, chuẩn hóa giao diện WCAG AA (Light/Dark), viết bộ kiểm thử tự động và biên tập cấu trúc tài liệu kỹ thuật. Toàn bộ định hướng ý tưởng, thông tin thành viên, 3 dự án thực tế, quá trình kiểm chứng mã nguồn, cấu hình tên miền `.id.vn` và chịu trách nhiệm trước Hội đồng chấm thi do 2 thành viên nhóm **UTE-26T3** (**Phạm Nguyễn Hưng** - `26115053126321` và **Phạm Trường Kiên** - `26115053126326`) trực tiếp thực hiện.
- **Thư viện mã nguồn mở:** Next.js, React, Tailwind CSS, Prisma ORM, Recharts, `qrcode`, `bcryptjs`, `jose`, `zod` (theo giấy phép MIT / Apache-2.0).
- **Quy chuẩn tham chiếu:** W3C Decentralized Identifiers (`did:web`), W3C Verifiable Credentials / Open Badges 3.0, Khung năng lực số Thông tư `02/2025/TT-BGDĐT` và thể lệ cuộc thi Thiết kế e-Portfolio UTE Đà Nẵng × VNNIC 2026.
