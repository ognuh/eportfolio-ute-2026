# KỊCH BẢN VIDEO THUYẾT MINH VÒNG 2 (4 PHÚT 15 GIÂY - TIÊU CHÍ K6*)

- **Tên tệp MP4 khuyến nghị khi nộp:** `26115053126321_PhamNguyenHung_BangA.mp4`
- **Thông số kỹ thuật:** Độ phân giải `1080p` (tối thiểu `720p`), bật webcam góc nhỏ (lộ mặt thí sinh) + thu âm giọng nói rõ ràng, không dùng giọng đọc AI.
- **Chuẩn bị trước khi bấm quay:**
  - Tab 1: `https://phamhung08.id.vn` (đăng xuất sẵn về chế độ Khách).
  - Tab 2: `https://phamhung08.id.vn/login` (chuẩn bị sẵn mật khẩu `ADMIN` và `VERIFIER` để đăng nhập nhanh).
  - Tab 3: `https://phamhung08.id.vn/.well-known/did.json`.

---

## Timeline Thuyết minh & Thao tác Màn hình

### [00:00 - 00:35] Giới thiệu bản thân & Định danh số `.id.vn`
- **Màn hình:** Đứng tại trang chủ `https://phamhung08.id.vn` (`M1`). Chỉ chuột vào URL HTTPS có ổ khóa, ảnh chân dung, `did:web:phamhung08.id.vn`, `CV Số VNNIC`.
- **Lời thoại gợi ý:**
  > "Em chào quý thầy cô Ban Giám khảo. Em là Phạm Nguyễn Hưng, sinh viên năm nhất lớp 26T3, Khoa Công nghệ số, Trường Đại học Sư phạm Kỹ thuật Đà Nẵng, thí sinh dự thi Bảng A Cá nhân.
  > Sản phẩm của em là hệ thống e-Portfolio tại tên miền quốc gia chính chủ `https://phamhung08.id.vn`, đã hoàn tất eKYC VNNIC và định danh theo chuẩn W3C `did:web`. Mục tiêu em đặt ra là xây dựng một hồ sơ năng lực số không chỉ đẹp, đầy đủ dữ liệu thật từ PostgreSQL mà còn có khả năng **chứng thực minh chứng bằng mật mã học** và phát hiện ngay lập tức nếu dữ liệu bị sửa đổi trái phép."

### [00:35 - 01:40] Trải nghiệm tổng thể M1 đến M7, Radar M3, Dự án thật M4 & Xuất CV PDF
- **Màn hình:** Cuộn mượt qua `M2 -> M3 -> M4 -> M5 -> M6 -> M7`.
  - Tại `M3`: bấm chuyển giữa các miền (`Dữ liệu 3/8`, `An toàn 6/8`, `Ứng dụng AI 7/8`) cho thấy Radar cập nhật đồng bộ.
  - Tại `M4`: dừng 5 giây ở dự án `#01`, `#02` (Tư vấn tâm lý), `#03` (VisionArcade) với ảnh chụp giao diện thực tế và sơ đồ kiến trúc.
  - Bấm chuyển nhanh **Dark Mode** rồi bấm sang trang **`/cv`** chọn mẫu và mở hộp thoại In PDF (`Esc` đóng), ghé qua **`/blueprint`** chỉ nút In Phác thảo Vòng 1.
- **Lời thoại gợi ý:**
  > "Cấu trúc trang chính bám sát thứ tự M1 đến M7 của thể lệ. Ở mục M3, em áp dụng Khung năng lực số theo Thông tư 02/2025 thang 8 bậc; mỗi miền khi chọn đều liên kết thẳng tới các dự án minh chứng ở M4. Phần M4 gồm 3 dự án thật em tự làm, đính kèm ảnh giao diện thực tế, sơ đồ luồng hệ thống, mã QR và mã xác thực. Giao diện đạt chuẩn tương phản WCAG AA trên cả nền sáng và nền tối, hỗ trợ song ngữ Việt Anh, phím tắt `Ctrl+K` và xuất trực tiếp ra 3 mẫu CV chuẩn giấy A4 kèm QR."

### [01:40 - 02:30] Demo Vai trò 1 & 2: CRUD từ `ADMIN` lưu thật vào Neon PostgreSQL
- **Màn hình:** Chuyển sang `/login`, đăng nhập tài khoản `ADMIN` -> vào `/admin`.
  - Mở tab M6 hoặc M4, sửa/thêm nhanh 1 ghi chú test hoặc mở xem Audit Log chuỗi băm (`Audit Integrity`).
  - Quay về `/` reload trang để chứng minh dữ liệu đọc trực tiếp từ Neon PostgreSQL (`storageEngine: "postgresql"`).
- **Lời thoại gợi ý:**
  > "Hệ thống phân tách rõ 3 vai trò. Khi đăng nhập với quyền Thí sinh (`ADMIN`), em có thể thêm, sửa, xóa toàn bộ dữ liệu M1 đến M7 và lưu thẳng xuống cơ sở dữ liệu Neon PostgreSQL trên cloud. Mọi thao tác quản trị đều được ghi lại trong nhật ký Audit Log nối chuỗi SHA-256 chống xóa sửa lịch sử."

### [02:30 - 03:45] Điểm nhấn Bảo mật & Mật mã học: Ký Ed25519 -> Giả mạo (`TAMPERED`) -> Reset Demo
- **Màn hình:**
  1. Đăng xuất `ADMIN`, đăng nhập tài khoản `VERIFIER`, vào `/verifier`. Chỉ 2 minh chứng đang ở trạng thái `PENDING` (`UTE-PRJ-2026-02` và `UTE-PRJ-2026-03`), bấm **"Ký xác thực Ed25519"** cho `UTE-PRJ-2026-02`.
  2. Mở `/verify/UTE-PRJ-2026-02` -> chỉ rõ trạng thái **`VALID`**, khớp SHA-256 và chữ ký Ed25519 đối chiếu qua `/.well-known/did.json`.
  3. Quay lại đăng nhập `ADMIN` -> sửa 1 chữ trong trường "Kết quả" của dự án vừa ký (`UTE-PRJ-2026-02`) rồi lưu lại.
  4. Reload lại `/verify/UTE-PRJ-2026-02` -> **chỉ thẳng vào khung cảnh báo đỏ `TAMPERED` (SHA-256 không khớp!)**.
  5. Vào lại `/admin` bấm **"Khôi phục dữ liệu demo"** -> reload `/verify/UTE-PRJ-2026-02` thấy hệ thống trở lại trạng thái ban đầu sạch sẽ.
- **Lời thoại gợi ý:**
  > "Đây là phần cốt lõi về An toàn thông tin của sản phẩm. Tài khoản `VERIFIER` đại diện cho giảng viên hoặc hội đồng đối chiếu mã băm SHA-256 rồi ký duyệt bằng khóa riêng Ed25519. Khi chuyển sang trang công khai, bất kỳ nhà tuyển dụng nào cũng kiểm chứng được trạng thái `VALID` và tải tệp W3C Verifiable Credential JSON-LD.
  > Bây giờ em thử giả lập kịch bản bị sửa đổi dữ liệu: chỉ cần thay đổi 1 ký tự trong CSDL mà không có chữ ký của Verifier, hệ thống ngay lập tức phát hiện sai lệch mã băm và bật cảnh báo đỏ `TAMPERED`. Cuối cùng, em dùng nút Khôi phục dữ liệu demo để trả hệ thống về trạng thái chuẩn cho Ban Giám khảo chấm điểm."

### [03:45 - 04:15] Tổng kết kỹ thuật & Lời chào
- **Màn hình:** Mở nhanh `/api/health` (`storageEngine: "postgresql"`) và màn hình chính `https://phamhung08.id.vn`.
- **Lời thoại gợi ý:**
  > "Toàn bộ dự án đã vượt qua kiểm tra TypeScript, ESLint 0 lỗi, 8 bài kiểm thử tự động về mật mã và chống tấn công web trên GitHub Actions, đồng thời hỗ trợ chạy tái lập bằng một lệnh `docker compose up --build`. Em xin chân thành cảm ơn quý thầy cô đã lắng nghe và rất mong được trình bày sâu hơn ở Vòng Chung kết."
