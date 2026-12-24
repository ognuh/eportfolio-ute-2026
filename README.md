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
- **Dashboard động từ Neon PostgreSQL (M1 đến M7) theo kiến trúc Hướng A+:** Loại bỏ cột trái trùng lặp để nhường toàn bộ không gian cho bố cục 1 cột thoáng `max-w-[1240px]`, neo bằng **Floating Glass Dock (`M1`–`M7` + `⌘K`)** kính mờ ở đáy màn hình có viên chỉ báo trượt mượt (*sliding capsule*) và hiệu ứng phóng nhẹ kiểu macOS. Hỗ trợ song ngữ **Việt / Anh**, bảng lệnh `Ctrl+K` (tích hợp lệnh lật thẻ 3D, giả lập giả mạo SHA-256, đổi Light/Dark, đổi VI/EN) và chế độ **Sáng / Tối** đạt chuẩn tương phản WCAG AA (`>= 4.5:1`), không nháy trắng (FOUC-free).
- **Thẻ định danh `.id.vn` 3D lật 180° & Live Avalanche Matrix (`M1`):** Màn hình đầu gồm 2 mảng thoáng (bên trái là tên lớn + 2 nút *Magnetic CTA* chống rung; bên phải là **Thẻ định danh `.id.vn` 3D** nghiêng theo vật lý lò xo + lóe sáng phản chiếu). Nhấn vào thẻ để lật 180° xem `did:web`, 4 mắt xích *Chuỗi tin cậy* (`eKYC .id.vn` -> `TLS 1.3 HTTPS` -> `W3C did:web` -> `Ed25519`) và bấm **`Thử sửa 1 ký tự`** chạy **SHA-256 WebCrypto thật** để xem dải 32 ký tự hex đổi màu đỏ theo hiệu ứng tuyết lở bit (`~50%` / `256 bit`).
- **Biểu đồ Radar thuần SVG / Thanh ngang 6 miền liên thông sống M4 (Thông tư 02/2025/TT-BGDĐT):** Biểu đồ thuần SVG có nút chuyển **Radar | Thanh ngang**, bấm từng đỉnh để mở Ma trận truy vết (`4–6/8`) và nút **"Soi dự án miền này"** cuộn mượt xuống `M4`, tự trượt bộ lọc đúng miền và nháy sáng viền thẻ dự án đích.
- **Trưng bày Dự án `M4` gọn gàng & Thanh kéo X-Ray (`UI / JSON-LD`):** Lọc nhanh theo miền bằng thanh *sliding pill*, thu gọn nội dung dài thành 3 tab (**Kết quả** mở sẵn / **Bài toán** / **Thực hiện**). Dự án trọng tâm `#01` tích hợp **Thanh kéo X-Ray đối chiếu trực tiếp** (hỗ trợ kéo chuột, cảm ứng & bàn phím) giữa Giao diện Sáng công khai và lớp Bằng chứng mật mã `W3C JSON-LD` nền tối bên dưới.
- **Kiểm chứng Zero-Trust trên trình duyệt, Kéo-thả `.jsonld` & Tamper Sandbox (`/verify`, `/verify/[code]`):** Trang `/verify` tích hợp **Tự chẩn đoán hệ thống trực tiếp** (`/api/health` latency + JWK SHA-256 thumbprint từ `/.well-known/did.json`) và **Trình kiểm chứng kéo-thả tệp `.jsonld` ngoại tuyến** (Web Crypto API). Tại `/verify/[code]`, Hội đồng có thể bấm **"Thử sửa 1 ký tự (Simulate Tamper)"** để quan sát hiệu ứng tuyết lở SHA-256 và trạng thái chuyển `VALID -> TAMPERED` ngay trong bộ nhớ mà không cần đăng nhập hay thay đổi CSDL, kèm lệnh kiểm chứng Node.js CLI 1 dòng.
- **Phân quyền 3 vai trò (RBAC):** Khách công khai (`/`, `/blueprint`, `/verify`, `/cv`, `/posts/[slug]`), Quản trị (`/admin` thêm/sửa/xóa M1 đến M7, kiểm tra chuỗi băm `AuditLog` SHA-256 trực tiếp và Reset Demo) và Người xác thực (`/verifier` đối chiếu SHA-256, ký số Ed25519 / từ chối).
- **Trang Phác thảo Vòng 1 (`/blueprint`), Xuất CV PDF A4 + Hộ chiếu `.jsonld` + Thẻ `.id.vn` (`.svg`) (`/cv`):** Bản Phác thảo 1 trang chuẩn `K3`, 3 mẫu CV A4 (liên kết bấm được trên PDF, chế độ gọn 1 trang A4, bật/tắt ảnh chân dung & QR, cố định 2 cột khi in), nút tải **Hộ chiếu Năng lực số chuẩn W3C Open Badges 3.0 (`.jsonld`)** và **Thẻ định danh số `.id.vn` (`.svg`)**.
- **Tối ưu hiệu năng, Kiến trúc Feature-Sliced & Lộ trình 2027–2030:** Tách mã nguồn theo miền (`src/features/*`, `src/server/adapters/*`, `src/server/services/*`, `src/styles/*`), CSS + React thuần tuân thủ chặt CSP (0 thư viện 3D/biểu đồ ngoài), tối ưu ảnh AVIF/WebP (`next/image`), subset font `JetBrains Mono` (`latin`), composite index Prisma cho Neon PostgreSQL và đính kèm lộ trình duy trì 3 năm `.id.vn` (2027–2030).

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
- **Cơ sở dữ liệu & ORM:** PostgreSQL 16 (Neon Cloud Free trên production) + Prisma ORM v6 (qua tầng Repository/Adapter `PrismaPortfolioRepository` và `JsonFallbackRepository`)
- **Mật mã học & Bảo mật:**
  - Chữ ký số **Ed25519** + băm chuẩn hóa **SHA-256** (`Node.js crypto` phía server và **Web Crypto API** phía trình duyệt), tài liệu khóa công khai W3C `did:web`.
  - Xác thực phiên **JWT (`jose`, khóa cứng `HS256`, `iss`, `aud`, `jti`)** lưu trong cookie `__Host-eportfolio_session` (`HttpOnly`, `SameSite=Lax`, `Secure` trên HTTPS); thu hồi token ngay lập tức qua bảng `revoked_tokens` khi gọi `/api/auth/logout`.
  - Bảo vệ **CSRF theo `Origin`/`Referer`** và `Content-Type: application/json`, **Rate Limit đăng nhập (`429`)** chống brute-force theo cặp `(IP, Email)`, chống **Timing Enumeration** trong `authenticateUser`.
  - **Hash-chained `AuditLog`** nối chuỗi SHA-256 chống sửa xóa ngược lịch sử, kiểm chứng trực tiếp qua `/api/admin/audit-verify` và tab `Audit Log` trong `/admin`.
  - Kiểm tra đầu vào bằng `zod`, chặn SSRF URL nội bộ, tắt `productionBrowserSourceMaps` và áp đầy đủ Security Headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`).
- **Biểu đồ & QR:** Radar thuần SVG (0 thư viện biểu đồ ngoài), `qrcode` (nạp động theo nhu cầu)
- **Container hóa & Registry:** Docker (multi-stage standalone) + Docker Compose + GitHub Actions xuất bản image lên **GitHub Container Registry (`ghcr.io`)**

---

## 3. Sơ đồ kiến trúc, Cấu trúc mã nguồn & Cơ sở dữ liệu (11 bảng)
```text
[Trình duyệt: Khách / Admin / Verifier]
        |  HTTPS (phamhung08.id.vn) + CSP / HSTS / COOP / CORP
        v
[Next.js 15 App Router + Feature-Sliced Modules]
  |-- src/features/portfolio:    M1..M7, TrustChain, Pure-SVG Radar & M3 Evidence Matrix
  |-- src/features/verification: /verify (Live Probe + Drag-Drop .jsonld), /verify/[code] (Tamper Sandbox & CLI)
  |-- src/features/admin:        CRUD tabs M1..M7, AuditLog SHA-256 chain verifier, Reset Demo
  |-- src/features/cv|blueprint: 3 mẫu CV A4 + Hộ chiếu .jsonld + Thẻ .svg, Phác thảo K3
  |-- src/server/services:       portfolio, verification, audit, auth
  |-- src/server/adapters:       PortfolioRepository (Prisma / JSON Fallback)
        |
        v
[Prisma ORM v6] ---> [Neon PostgreSQL 16 (11 bảng: users, profile, educations,
                       skills, projects, achievements, activities, posts,
                       verifications, audit_logs, revoked_tokens)]
```

---

## 4. Kịch bản kiểm thử 3 vai trò dành cho Ban Giám khảo
1. **Vai trò Khách (Public):** Truy cập `https://phamhung08.id.vn`, bấm vào từng đỉnh biểu đồ Radar M3 để xem Ma trận truy vết, mở `/verify/UTE-PRJ-2026-01` để bấm **"Thử sửa 1 ký tự (Simulate Tamper)"** hoặc tải tệp `.jsonld`, sửa 1 ký tự rồi kéo thả vào `/verify` để kiểm chứng ngoại tuyến bằng Web Crypto API.
2. **Vai trò Thí sinh (`ADMIN`):** Đăng nhập tại `/login`, mở `/admin`, thêm/sửa một mục rồi tải lại trang chủ `/` để xác nhận dữ liệu lưu bền vững vào Neon PostgreSQL; kiểm tra chuỗi băm trong tab `Audit Log`.
3. **Vai trò Hội đồng (`VERIFIER`):** Đăng nhập tài khoản Verifier, vào `/verifier` — hai dự án `UTE-PRJ-2026-02` và `UTE-PRJ-2026-03` được để sẵn trạng thái **`PENDING`** trong hàng đợi để Hội đồng trực tiếp bấm **"Ký xác thực Ed25519"** và quan sát trạng thái chuyển sang `VALID`.
4. **Thử nghiệm chống giả mạo trên CSDL (`TAMPERED`) & Khôi phục:** Sau khi ký duyệt một bản ghi, dùng tài khoản `ADMIN` sửa 1 trường nội dung của chính bản ghi đó mà không ký lại -> quay về `/verify/[code]` sẽ thấy cảnh báo **`TAMPERED`** (lệch SHA-256). Cuối cùng bấm **"Khôi phục dữ liệu demo"** trong `/admin` để đưa toàn hệ thống về trạng thái chuẩn ban đầu.

---

## 5. Kiểm thử tự động, CI/CD & Hướng dẫn chạy Docker (`K11`)

### Kiểm thử tự động (`npm test` & GitHub Actions CI)
```bash
npm run typecheck   # Kiểm tra kiểu TypeScript nghiêm ngặt
npm run lint        # ESLint Next.js (0 errors, 0 warnings)
npm test            # 16 unit tests (SHA-256, Ed25519, WebCrypto Sandbox, Offline .jsonld Verifier, Avalanche Diff, Evidence Trace, Repository/AuditLog chain, SSRF, Rate-limit, Seed)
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
- **Thư viện mã nguồn mở & Tài nguyên bên thứ ba:** Next.js, React, Tailwind CSS, Prisma ORM, `@rive-app/react-canvas` (tự host `rive.wasm`), `qrcode`, `bcryptjs`, `jose`, `zod` (theo giấy phép MIT / Apache-2.0); nhân vật minh họa tương tác trang đăng nhập `teddy-login.riv` từ Rive Community (tác giả `JcToon / dexterc`, giấy phép **CC BY 4.0**).
- **Quy chuẩn tham chiếu:** W3C Decentralized Identifiers (`did:web`), W3C Verifiable Credentials / Open Badges 3.0, Khung năng lực số Thông tư `02/2025/TT-BGDĐT` và thể lệ cuộc thi Thiết kế e-Portfolio UTE Đà Nẵng × VNNIC 2026.
