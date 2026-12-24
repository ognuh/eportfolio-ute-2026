# BẢN MÔ TẢ SẢN PHẨM & HỒ SƠ TRIỂN KHAI (VÒNG 2 - BẢNG A NHÓM)
**Cuộc thi Thiết kế Hồ sơ năng lực số e-Portfolio 2026 ("Dấu ấn UTE - Định danh số, kiến tạo năng lực")**

---

## 1. Thông tin Nhóm dự thi & Định danh số
- **Tên nhóm:** **UTE-26T3** *(Bảng A — Tự phát triển Full-stack, hình thức Nhóm 02 thành viên; chọn hiển thị 01 hồ sơ cá nhân đại diện nhóm theo Mục 3 Thể lệ)*
- **Thành viên 1 (Đại diện nhóm):** **Phạm Nguyễn Hưng** | MSSV: `26115053126321` | Lớp: `26T3` (Khóa `K26`) | Email: `phamnguyenhung.dev@gmail.com`
- **Thành viên 2 (Đồng tác giả):** **Phạm Trường Kiên** | MSSV: `26115053126326` | Lớp: `26T3` (Khóa `K26`) | Email: `truongkienpham170@gmail.com`
- **Đơn vị đào tạo:** Khoa Công nghệ số, Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng
- **Phân công đóng góp thực tế:**
  - *Phạm Nguyễn Hưng:* Thiết kế kiến trúc Next.js 15 / Prisma / PostgreSQL, tầng mật mã học `did:web` + chữ ký số `Ed25519` + `SHA-256`, cấu hình tên miền `.id.vn` và triển khai Vercel + Neon PostgreSQL.
  - *Phạm Trường Kiên:* Kiểm thử bảo mật và luồng phân quyền 3 vai trò (`ADMIN`, `VERIFIER`, `Khách`), đánh giá khả năng hiển thị trên thiết bị di động/trình duyệt, rà soát nội dung chuẩn năng lực số M1–M7 và phối hợp xây dựng tài liệu kỹ thuật/video thuyết minh.
- **Tên miền quốc gia `.id.vn`:** `https://phamhung08.id.vn` *(đã xác thực eKYC tại Tino / VNNIC, chạy HTTPS trên Vercel)*
- **CV Số VNNIC:** `https://cvso.danhba.id.vn/cv/phamhung08`
- **Mã nguồn công khai:** `https://github.com/ognuh/eportfolio-ute-2026`

---

## 2. Mục tiêu thiết kế & Giá trị cốt lõi của sản phẩm
Sản phẩm giải quyết trực tiếp bài toán **"Làm sao chứng minh năng lực và minh chứng trên e-Portfolio sinh viên là thật và không bị chỉnh sửa tùy tiện?"**. Thay vì chỉ dừng lại ở một trang web giới thiệu tĩnh, hệ thống kết hợp **định danh tên miền quốc gia `.id.vn`** với **chứng thực mật mã học chuẩn W3C (`did:web` + `SHA-256` + `Ed25519`)** trên nền kiến trúc full-stack PostgreSQL:
1. **Trang công khai tuần tự M1 đến M7 (`/`)**: Hiển thị chân dung thật, định danh số, thông tin nhóm `UTE-26T3`, học vấn K26, Radar 6 miền năng lực số (Thông tư `02/2025/TT-BGDĐT`), 3 dự án thật kèm ảnh chụp sản phẩm và sơ đồ kiến trúc, sổ cái chứng chỉ, hoạt động theo năm và nhật ký kỹ thuật. Hỗ trợ song ngữ Việt/Anh, Light/Dark mode chuẩn WCAG AA (`>= 4.5:1`), bảng lệnh nhanh `Ctrl+K` và responsive không tràn ngang ở mọi kích thước màn hình.
2. **Phác thảo Vòng 1 (`/blueprint`) & Xuất CV PDF (`/cv`)**: Trang `/blueprint` cho phép in 1 chạm bản phác thảo Vòng 1 (`K3`); trang `/cv` hỗ trợ 3 mẫu CV chuẩn giấy A4 kèm mã QR trỏ trực tiếp về tên miền `.id.vn`.
3. **Hệ thống phân quyền 3 vai trò (RBAC) & Chống làm giả (`TAMPERED`)**:
   - **Khách:** Xem hồ sơ, xuất CV, kiểm tra toàn vẹn bất kỳ mã minh chứng nào tại `/verify/[code]` hoặc đối chiếu khóa công khai tại `/.well-known/did.json`.
   - **Quản trị (`ADMIN`):** Quản trị CRUD M1 đến M7 tại `/admin`, kiểm tra chuỗi băm Audit Log và khôi phục dữ liệu demo (`/api/admin/reset`).
   - **Người xác thực (`VERIFIER`):** Kiểm tra mã băm SHA-256 tính trực tiếp từ CSDL tại `/verifier`, ký duyệt minh chứng bằng khóa riêng Ed25519 và phát hành chứng chỉ số JSON-LD (`Open Badges 3.0`). Nếu bản ghi bị sửa sau khi ký, `/verify/[code]` tự động phát hiện và hiển thị cảnh báo **`TAMPERED`**.

---

## 3. Bản đồ Năng lực số M3 (Thông tư 02/2025/TT-BGDĐT) & 3 Dự án thật M4
Hồ sơ đại diện đánh giá trung thực, khiêm tốn theo thực tế sinh viên năm nhất K26 trên thang 8 bậc (chủ đích giữ dư địa Bậc 7-8 cho năm 3-4 và thực tập doanh nghiệp):
- **Miền 1 (Khai thác dữ liệu và thông tin):** `4/8` (Trung cấp) - Lọc tài liệu kỹ thuật, thiết kế 11 bảng PostgreSQL/Prisma kèm composite index và kiểm thử Firestore Rules.
- **Miền 2 (Giao tiếp và hợp tác số):** `4/8` (Trung cấp) - Làm việc nhóm Git/PR (`UTE-26T3`), quản trị định danh `.id.vn` + `did:web`, đọc hiểu tài liệu kỹ thuật tiếng Anh & viết tài liệu mã nguồn.
- **Miền 3 (Sáng tạo nội dung số):** `5/8` (Nâng cao) - Xây dựng và triển khai hoàn chỉnh 3 ứng dụng web Next.js 15, React, TypeScript, Tailwind CSS (`0` lỗi lint/TS).
- **Miền 4 (An toàn - Mũi nhọn):** `6/8` (Nâng cao) - Thiết kế luồng JWT thu hồi phiên (`RevokedToken`), cookie `__Host-`, chống CSRF `Origin`, rate-limit `429`, bảo vệ CSP, chữ ký số Ed25519 + WebCrypto Sandbox và băm SHA-256 recovery token.
- **Miền 5 (Giải quyết vấn đề):** `5/8` (Nâng cao) - Xử lý luồng đồng bộ PostgreSQL/Fallback JSON, Docker/CI, phân tích lỗi CSP/hydration và tối ưu WebGL2 thời gian thực.
- **Miền 6 (Ứng dụng AI):** `5/8` (Nâng cao) - Tích hợp mô hình nhận diện 21 khớp bàn tay MediaPipe chạy cục bộ trên trình duyệt (`VisionArcade`), luồng RAG và ứng dụng AI hỗ trợ kỹ thuật kèm kiểm chứng bằng `16` unit test tự động.

**Ba dự án thật trong M4:**
1. **`UTE-PRJ-2026-01` (Đã ký Ed25519):** *e-Portfolio Định danh số có Chữ ký Mật mã (`.id.vn`)* — Nền tảng dự thi hiện tại (`https://phamhung08.id.vn`, 11 bảng PostgreSQL, 16/16 unit test CI).
2. **`UTE-PRJ-2026-02` (Chờ BGK thử ký):** *Kênh Tư vấn Tâm lý Học đường Ẩn danh* (`https://du-an-tam-ly.vercel.app`, mã nguồn riêng tư để bảo vệ quy tắc dữ liệu học sinh) — 2 phân hệ Cổng học sinh `HS-*` & Bảng điều phối AI/RAG với token khôi phục băm SHA-256 và kiểm thử Firestore Rules.
3. **`UTE-PRJ-2026-03` (Chờ BGK thử ký):** *VisionArcade - Trò chơi Tương tác Cử chỉ Cục bộ* (`https://visionarcade.vercel.app`, mã nguồn công khai `github.com/ognuh/VisionArcade`) — Theo dõi 21 khớp tay cục bộ 100% trên trình duyệt bằng MediaPipe kết hợp WebGL2 Three.js.

*(Ghi chú: Hai dự án `02` và `03` được chủ đích giữ trạng thái `PENDING` để Hội đồng trực tiếp kiểm thử thao tác ký duyệt Ed25519 tại `/verifier` mà không làm mất minh chứng đối chiếu.)*

---

## 4. Kiến trúc kỹ thuật, Cơ sở dữ liệu 11 bảng & Bảo mật OWASP
- **Cơ sở dữ liệu PostgreSQL 16 (Prisma v6, 11 thực thể):** 7 bảng hồ sơ (`profile`, `educations`, `skills`, `projects`, `achievements`, `activities`, `posts`) và 4 bảng định danh/bảo mật (`users`, `verifications`, `audit_logs`, `revoked_tokens`).
- **Kiểm soát an toàn thông tin (`K9`, `K13`):**
  - Toàn bộ khóa bí mật (`JWT_SECRET`, `ED25519_PRIVATE_KEY_B64`, `DATABASE_URL`) nằm trong biến môi trường runtime; bật fail-closed trên production nếu thiếu cấu hình.
  - Chuỗi nhật ký `audit_logs` nối băm `prevHash -> entryHash` (SHA-256) ngăn chỉnh sửa ngược.
  - Không hiển thị số CCCD, địa chỉ nhà riêng hay mật khẩu người dùng thật.
- **Kiểm thử tự động & CI/CD:** Tích hợp `npm test` (16 unit test mật mã Ed25519/WebCrypto, kiểm chứng `.jsonld` ngoại tuyến, chống SSRF, rate-limit, truy vết M3 và toàn vẹn dữ liệu mẫu) cùng workflow `.github/workflows/ci.yml` kiểm tra `typecheck`, `lint` (`0` warnings), `test`, anti-slop, `docker compose config` và `next build` ở mỗi commit.

---

## 5. Hồ sơ triển khai (Theo Phụ lục 2 Thể lệ)
| Hạng mục | Thông tin triển khai thực tế |
| :--- | :--- |
| **1. Nền tảng chạy ứng dụng** | Vercel Hobby Free (`https://phamhung08.id.vn`, region `sin1`, HTTPS tự động) |
| **2. Nền tảng cơ sở dữ liệu** | Neon PostgreSQL Free (`free_v3`, region Singapore `sin1`, không tự pause sau 7 ngày) |
| **3. Hình thức triển khai** | Tự động deploy từ GitHub lên Vercel; đóng gói Docker tái lập (`Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh`); CI GitHub Actions |
| **4. Runtime & Phiên bản** | Node.js 22 LTS, Next.js 15, React 19, Prisma ORM v6, PostgreSQL 16 |
| **5. Biến môi trường cần thiết** | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DOMAIN_NAME`, `JWT_SECRET`, `ED25519_PRIVATE_KEY_B64`, `ED25519_PUBLIC_KEY_B64`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_VERIFIER_EMAIL`, `SEED_VERIFIER_PASSWORD` *(chỉ liệt kê tên biến, không ghi giá trị thật)* |
| **6. Khởi tạo CSDL** | `npm run prisma:push` & `npm run prisma:seed` (tự động trong `docker-entrypoint.sh`) |
| **7. Giới hạn & Cold start** | Vercel Hobby (timeout 10s, 100GB/tháng); Neon Free (0.5GB, wake < 5s, tải trang < 60s) |
| **8. Khôi phục dữ liệu demo** | Đăng nhập `ADMIN` tại `/login` -> vào `/admin` -> bấm **"Khôi phục dữ liệu demo"** (`POST /api/admin/reset`) |

---

## 6. Cam kết Bản quyền, Trung thực Dữ liệu & Minh bạch AI (Mục 9 & Tiêu chí K7)
Nhóm dự thi **UTE-26T3** xin cam kết trước Ban Tổ chức và Ban Giám khảo Cuộc thi e-Portfolio UTE Đà Nẵng × VNNIC 2026:
1. Toàn bộ thông tin thành viên, bậc năng lực số M3, 3 dự án kỹ thuật M4, chứng thực tên miền `.id.vn` và kết quả kiểm thử đều là sự thật, không ngụy tạo chứng chỉ hoặc dữ liệu giả.
2. Mã nguồn và tài liệu dự án do 2 thành viên nhóm **UTE-26T3** trực tiếp xây dựng, phối hợp kiểm thử và triển khai hoàn chỉnh cho Bảng A (Nhóm). Các thư viện mã nguồn mở (Next.js, React, Tailwind CSS, Prisma, `@rive-app/react-canvas`, `qrcode`, `bcryptjs`, `jose`, `zod`) và nhân vật minh họa tương tác trang đăng nhập `teddy-login.riv` (tác giả `JcToon / dexterc`, giấy phép **CC BY 4.0** trên Rive Community) đều được sử dụng đúng giấy phép và ghi rõ nguồn.
3. Trong quá trình phát triển, nhóm có sử dụng công cụ AI (Antigravity / Gemini) để hỗ trợ rà soát kiến trúc, chuẩn hóa giao diện WCAG AA, viết unit test tự động và rà soát tài liệu; mọi mã nguồn và kết quả đầu ra đều được thành viên nhóm trực tiếp kiểm tra, chạy thử và chịu trách nhiệm hoàn toàn.

*Đà Nẵng, ngày 24 tháng 12 năm 2026*  
**Đại diện Nhóm UTE-26T3:** **Phạm Nguyễn Hưng** (`26115053126321` - Lớp `26T3`)  
**Thành viên Nhóm UTE-26T3:** **Phạm Trường Kiên** (`26115053126326` - Lớp `26T3`)
