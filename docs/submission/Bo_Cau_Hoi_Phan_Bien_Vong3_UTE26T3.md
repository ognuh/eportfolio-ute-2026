# BỘ CÂU HỎI PHẢN BIỆN KỸ THUẬT VÒNG 3 (CHUNG KẾT — 70% ĐIỂM XẾP GIẢI)
**Nhóm UTE-26T3 (Bảng A):** Phạm Nguyễn Hưng (`26115053126321`) & Phạm Trường Kiên (`26115053126326`)  
**Sản phẩm:** `https://phamhung08.id.vn` | **Cấu trúc Vòng 3:** Thuyết trình 5 phút + Demo trực tiếp 3 phút + Phản biện 5 phút

---

## PHẦN A: 12 CÂU HỎI KHÓ NHẤT BGK CHẮC CHẮN SẼ HỎI & CÁCH TRẢ LỜI RÀNH MẠCH

### 1. "Các em là sinh viên năm nhất nhưng hệ thống có Ed25519, did:web, WebCrypto, Docker, CI... AI viết hộ bao nhiêu phần trăm? Em có thật sự hiểu không?"
- **Cách trả lời trung thực & ghi điểm cao:**
  - Thẳng thắn thừa nhận ngay theo đúng Mục 9 Thể lệ: nhóm có dùng AI (Antigravity / Gemini) như **cặp lập trình (pair programmer)** để rà soát cú pháp TypeScript/Next.js, tối ưu giao diện và viết khung unit test.
  - **Nhấn mạnh phần nhóm làm chủ 100%:** (1) Ý tưởng kết hợp `.id.vn` eKYC với `did:web` + `Ed25519` chống sửa dữ liệu; (2) Tự triển khai thực tế lên Vercel, Neon PostgreSQL, cấu hình DNS tên miền `.id.vn`, biến môi trường bí mật; (3) Kiểm thử thực tế 3 vai trò RBAC (`ADMIN` / `VERIFIER` / Khách) và hiểu rõ luồng hoạt động từng thành phần — **mời BGK hỏi sâu bất kỳ cơ chế nào ngay bây giờ để kiểm chứng**.

### 2. "Tại sao các em chấm M3 ở mức 4–6/8 (mũi nhọn An toàn 6/8) mà không chấm 7–8/8?"
- **Cách trả lời (ghi điểm trưởng thành & trung thực):**
  - Theo Thông tư `02/2025/TT-BGDĐT`, thang 8 bậc chia làm 4 mức: `1–2` Cơ bản, `3–4` Trung cấp, `5–6` Nâng cao, `7–8` Chuyên sâu (tạo giải pháp mới, dẫn dắt/đánh giá chuẩn cho tổ chức lớn).
  - Là sinh viên năm nhất K26 mới hoàn thành 3 dự án cá nhân/nhóm nhỏ, nhóm cố ý giới hạn mức cao nhất là **`6/8` (An toàn)** dựa trên minh chứng chạy thật (`Ed25519`, OWASP, `Firestore Rules`), và **giữ dư địa `7–8/8` cho năm 3–4 và thực tập doanh nghiệp**.

### 3. "Tại sao chọn chữ ký số Ed25519 mà không dùng RSA-2048 hay HMAC-SHA256?"
- **So sánh ngắn gọn 3 ý:**
  - **Không dùng HMAC-SHA256** vì HMAC dùng **1 khóa bí mật chung** (đối xứng): muốn cho khách/BGK tự xác minh trên trình duyệt thì phải lộ khóa bí mật -> mất an toàn.
  - **Chọn Ed25519 (bất đối xứng)** vì khóa riêng giữ kín trên server (biến môi trường `ED25519_PRIVATE_KEY_B64`), còn khóa công khai đăng công khai tại `/.well-known/did.json` để ai cũng kiểm chứng được mà không giả mạo chữ ký được.
  - **Hơn RSA-2048:** Khóa Ed25519 chỉ 32 byte, chữ ký 64 byte (rất gọn cho JSON-LD & QR), tốc độ ký/xác minh nhanh hơn, và tránh được nhiều lỗi cấu hình padding của RSA.

### 4. "Canonical JSON là gì? Nếu không chuẩn hóa JSON trước khi băm SHA-256 thì sao?"
- **Trả lời đúng bản chất:**
  - Trong JavaScript/PostgreSQL, cùng một đối tượng dữ liệu nhưng thứ tự các key (`{a:1, b:2}` vs `{b:2, a:1}`) hoặc khoảng trắng khác nhau sẽ sinh ra **chuỗi JSON khác nhau -> mã băm SHA-256 khác nhau hoàn toàn** (hiệu ứng tuyết lở).
  - Hàm `canonicalizeJson` trong `src/lib/crypto-core.ts` sắp xếp đệ quy toàn bộ key theo thứ tự từ điển cố định rồi mới `JSON.stringify` và băm SHA-256. Nhờ vậy server Node.js và trình duyệt WebCrypto luôn tính ra mã băm **khớp từng byte**.

### 5. "Chuỗi tin cậy `did:web` hoạt động thế nào? Nếu hacker chiếm được tài khoản Vercel thì sao?"
- **Trả lời thẳng thắn về Threat Model (BGK cực thích sự hiểu biết giới hạn hệ thống):**
  - `did:web:phamhung08.id.vn` neo niềm tin vào 2 lớp: (1) eKYC chủ thể tên miền `.id.vn` tại VNNIC/Tino, và (2) HTTPS TLS 1.3 đảm bảo file `/.well-known/did.json` trả về đúng từ tên miền đó.
  - **Giới hạn trung thực:** Nếu hacker chiếm quyền quản trị Vercel/DNS, họ có thể thay cả khóa công khai trên `did.json`. Để giảm thiểu rủi ro đó trong thực tế, hệ thống cung cấp nút **Tải Gói đối chiếu ngoại tuyến (`.jsonld`)** để BGK/nhà tuyển dụng lưu lại bản chụp có dấu vân tay khóa (JWK thumbprint) tại thời điểm ký, giúp phát hiện nếu khóa bị tráo đổi về sau.

### 6. "Làm sao biết WebCrypto Tamper Sandbox trên `/verify/[code]` chạy thật trên trình duyệt chứ không phải hardcode?"
- **Cách chứng minh trực tiếp (30 giây):**
  - Mở DevTools -> tab **Network** trên `/verify/UTE-PRJ-2026-01`, bấm **"Thử sửa 1 ký tự (Simulate Tamper)"**: không có bất kỳ request mạng nào gửi lên server!
  - Toàn bộ bước tính lại SHA-256 (`crypto.subtle.digest`) và xác minh chữ ký Ed25519 (`crypto.subtle.verify`) chạy bằng **Web Crypto API gốc của trình duyệt**, đếm chính xác số bit bị đảo trong 256 bit (hiệu ứng tuyết lở ~50%).
  - Ngoài ra, ở `/verify`, BGK có thể tải tệp `.jsonld` về máy, dùng Notepad sửa 1 ký tự rồi kéo thả vào trình kiểm chứng ngoại tuyến để thấy cảnh báo giả mạo ngay lập tức.

### 7. "Tiền tố cookie `__Host-eportfolio_session` có ý nghĩa gì? Bắt buộc 3 điều kiện nào?"
- **3 điều kiện bắt buộc theo chuẩn trình duyệt:**
  1. Phải có cờ `Secure` (chỉ gửi qua HTTPS).
  2. Phải có `Path=/`.
  3. **Không được đặt thuộc tính `Domain`** (khóa cứng cookie vào đúng host `phamhung08.id.vn`, ngăn subdomain lạ ghi đè cookie — chống Session Fixation).
  - Kết hợp thêm `HttpOnly` (chống JS đọc trộm khi có XSS) và `SameSite=Lax` + kiểm tra header `Origin` (chống CSRF).

### 8. "JWT là stateless — làm sao hệ thống hủy phiên ngay lập tức khi bấm Đăng xuất?"
- **Trả lời gọn:**
  - Mỗi JWT phát hành đều có mã định danh duy nhất `jti` (`UUID`) và thời hạn ngắn, khóa cứng thuật toán `HS256` (chống tấn công đổi thuật toán `alg: none`).
  - Khi người dùng gọi `/api/auth/logout`, server ghi `jti` vào bảng **`revoked_tokens`** trong PostgreSQL (kèm thời điểm hết hạn để dọn rác). Ở mọi API bảo vệ, middleware xác thực kiểm tra chữ ký JWT **và** tra cứu `revoked_tokens`: nếu `jti` đã bị thu hồi thì từ chối ngay (`401`).

### 9. "Chuỗi nhật ký `AuditLog` nối băm hoạt động thế nào?"
- **Trả lời theo cấu trúc blockchain thu gọn:**
  - Mỗi dòng nhật ký `audit_logs` lưu `prevHash` (mã băm của bản ghi ngay trước nó, bản ghi đầu là `GENESIS`) và tính `entryHash = SHA-256(prevHash + action + actor + target + detail + timestamp)`.
  - Nếu ai đó truy cập thẳng vào CSDL sửa hoặc xóa 1 dòng log ở giữa, toàn bộ `entryHash` từ dòng đó trở về sau sẽ đứt gãy; nút kiểm tra chuỗi trong `/admin` (`/api/admin/audit-verify`) sẽ phát hiện lập tức.

### 10. "Tại sao Dự án 2 (Tư vấn tâm lý học đường) không mở mã nguồn công khai và cách xử lý bảo mật ở đó là gì?"
- **Trả lời rõ ràng:**
  - Dự án liên quan đến trò chuyện tâm lý học sinh ẩn danh nên nhóm giữ repo ở chế độ riêng tư để tránh lộ cấu trúc quy tắc và dữ liệu thử nghiệm nội bộ, đồng thời vẫn cung cấp **bản demo chạy thực tế** (`du-an-tam-ly.vercel.app`) và ảnh chụp quản trị đã che mờ nội dung tin nhắn.
  - Điểm bảo mật nổi bật: thay vì lưu `recovery token` dạng chữ thường dễ bị đọc lén, hệ thống tách sang document riêng và chỉ lưu **mã băm SHA-256**, kết hợp Firestore Security Rules kiểm soát quyền đọc/ghi.

### 11. "Nếu Neon PostgreSQL ngủ (cold start) hoặc cloud gặp sự cố lúc chấm thi thì sao?"
- **2 lớp dự phòng theo đúng Tiêu chí K1 & K11:**
  - **Trên cloud:** Dùng Neon PostgreSQL gói Free (`sin1` Singapore — gần Việt Nam, không tự pause sau 7 ngày, đánh thức `< 5 giây`, thấp hơn rất nhiều so với giới hạn `60 giây` của BTC).
  - **Dự phòng cục bộ:** Repo đóng gói sẵn `Dockerfile` + `docker-compose.yml` + `docker-entrypoint.sh` tự chạy `prisma db push` & `prisma seed` chỉ với 1 lệnh `docker compose up --build`; ngoài ra tầng Adapter còn có `JsonFallbackRepository` để chạy thử nghiệm cục bộ không cần CSDL.

### 12. "Lộ trình duy trì `phamhung08.id.vn` 3 năm sau cuộc thi (2027–2030) có thực tế không?"
- **Trả lời ngắn, thiết thực:**
  - Toàn bộ hạ tầng đang dùng đều **chi phí 0 đồng** (tên miền `.id.vn` miễn phí 2–3 năm cho sinh viên qua VNNIC, Vercel Hobby Free, Neon Free).
  - Hệ thống có sẵn trang `/admin` CRUD đầy đủ M1–M7 và `/cv` xuất CV A4 ATS:
    - **2027 (Năm 2):** Ghi lại đồ án Mạng máy tính / Hệ điều hành, thực hành xoay vòng khóa Ed25519.
    - **2028 (Năm 3):** Dùng trực tiếp `/cv` (mẫu ATS) + `phamhung08.id.vn` để nộp đơn thực tập An toàn thông tin.
    - **2029–2030:** Lưu đồ án tốt nghiệp và chứng chỉ chuyên ngành thành hồ sơ năng lực xuyên suốt 4 năm đại học.

---

## PHẦN B: KỊCH BẢN DEMO TRỰC TIẾP 3 PHÚT TẠI VÒNG 3 (CHỐT ĐIỂM TỐI ĐA)

| Thời gian | Thao tác trực tiếp trên `https://phamhung08.id.vn` | Điểm ăn tiền với BGK |
| :--- | :--- | :--- |
| **0:00 – 0:45** | Mở trang chủ `/`: giới thiệu nhanh Hero M1, chuỗi tin cậy 4 mắt xích (`did.json`, `/api/health`), chuyển Sáng/Tối & song ngữ VI/EN, bấm vào đỉnh **An toàn (6/8)** trên Radar M3 để hiện Ma trận truy vết. | Giao diện sạch, nhanh, chuẩn WCAG AA, M3 nối thẳng minh chứng thật. |
| **0:45 – 1:45** | Mở `/verify/UTE-PRJ-2026-01`: bấm **"Thử sửa 1 ký tự (Simulate Tamper)"** để BGK thấy hiệu ứng tuyết lở SHA-256 và chữ ký Ed25519 lập tức báo **`TAMPERED`** ngay trên trình duyệt. | Demo trực quan nhất, không phụ thuộc mạng hay đăng nhập. |
| **1:45 – 2:30** | Mở `/login` (gấu Rive tương tác nhẹ tạo thiện cảm) -> đăng nhập `VERIFIER` -> ký duyệt dự án `UTE-PRJ-2026-02` tại `/verifier` -> quay lại `/verify/UTE-PRJ-2026-02` thấy đổi sang **`VALID`** ngay lập tức. | Chứng minh luồng RBAC 3 vai trò + PostgreSQL + Ed25519 thật 100%. |
| **2:30 – 3:00** | Mở `/cv`: chuyển nhanh 3 mẫu A4 (Tối giản / ATS / Chia cột), chỉ link bấm được & QR `.id.vn`, kết thúc bằng nút khôi phục dữ liệu demo trong `/admin` (nếu cần). | Chứng minh tính ứng dụng ngay khi đi xin thực tập. |
