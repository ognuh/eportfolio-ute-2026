# KỊCH BẢN VIDEO THUYẾT MINH VÒNG 2 — NHÓM UTE-26T3 (4 PHÚT 15 GIÂY - TIÊU CHÍ K6*)

- **Tên tệp MP4 khuyến nghị khi nộp:** `UTE26T3_PNH_PTK_BangA.mp4` *(đúng quy cách `TenNhom_HoTenVietTatSV1_SV2_BangA` ở trang 5 thể lệ)*
- **Thành viên tham gia:** **Phạm Nguyễn Hưng** (`26115053126321`) & **Phạm Trường Kiên** (`26115053126326`), Lớp `26T3`, Khoa Công nghệ số, UTE Đà Nẵng.
- **Thông số kỹ thuật:** Độ phân giải `1080p` (tối thiểu `720p`), hiển thị khuôn mặt 2 thành viên + giọng nói rõ ràng (trao đổi luân phiên theo phân công, không dùng giọng đọc AI).
- **Chuẩn bị trước khi bấm quay:**
  - Tab 1: `https://phamhung08.id.vn` (đăng xuất sẵn về chế độ Khách).
  - Tab 2: `https://phamhung08.id.vn/login` (chuẩn bị sẵn mật khẩu `ADMIN` và `VERIFIER` để đăng nhập nhanh).
  - Tab 3: `https://phamhung08.id.vn/.well-known/did.json`.

---

## Timeline Thuyết minh & Phân công 2 Thành viên

### [00:00 - 00:40] Giới thiệu Nhóm UTE-26T3 & Thẻ định danh 3D `.id.vn` *(Hưng + Kiên cùng chào, Hưng trình bày chính)*
- **Màn hình:** Đứng tại trang chủ `https://phamhung08.id.vn` (`M1`). Rê chuột nghiêng **Thẻ định danh 3D `.id.vn`**, nhấn **lật 180°** sang mặt sau `W3C DID / TRUST` và bấm **`Thử sửa 1 ký tự`** để giám khảo thấy ngay hiệu ứng tuyết lở bit SHA-256 thật (`TAMPER DETECTED`). Chỉ nhẹ vào Floating Glass Dock đáy màn hình.
- **Lời thoại gợi ý:**
  > **Hưng:** "Em chào quý thầy cô Ban Giám khảo. Chúng em là nhóm **UTE-26T3**, sinh viên lớp 26T3, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật Đà Nẵng, dự thi Bảng A theo hình thức nhóm 2 thành viên. Em là Phạm Nguyễn Hưng..."
  > **Kiên:** "...còn em là Phạm Trường Kiên. Nhóm lựa chọn hiển thị 1 hồ sơ cá nhân đại diện trên tên miền quốc gia chính chủ `https://phamhung08.id.vn` theo đúng thể lệ Mục 3, gắn thẻ định danh 3D kết hợp chuẩn W3C `did:web` và chữ ký số `Ed25519` — ngay mặt sau thẻ có thể thử sửa 1 ký tự để kiểm chứng trực tiếp bằng SHA-256 WebCrypto."

### [00:40 - 01:45] Trải nghiệm M1 đến M7, Radar M3 liên thông M4, X-Ray Slider & Xuất CV PDF *(Kiên trình bày chính)*
- **Màn hình:** Dùng **Floating Glass Dock** nhảy qua `M2 -> M3 -> M4 -> M5 -> M6 -> M7`.
  - Tại `M3`: bấm đỉnh `An toàn (6/8)` rồi bấm **"Soi dự án miền này ->"** để thanh lọc ở `M4` tự trượt mượt đúng miền.
  - Tại `M4`: kéo thanh trượt **X-Ray: UI / JSON-LD** ở dự án `#01`, bấm chuyển tab `Kết quả / Bài toán / Thực hiện` và lướt nhanh dự án `#02`, `#03`.
  - Bấm `⌘K` trên Dock (hoặc `Ctrl+K`) để đổi nhanh **Dark Mode**, sang **`/cv`** chọn mẫu in A4, rồi ghé qua **`/blueprint`** chỉ bố cục nhóm & nút in Phác thảo Vòng 1.
- **Lời thoại gợi ý (Kiên):**
  > "Cấu trúc trang chính bám sát thứ tự M1 đến M7 qua thanh Floating Glass Dock. Ở mục M3, nhóm đánh giá trung thực theo Khung năng lực số Thông tư 02/2025 thang 8 bậc và liên thông trực tiếp xuống bộ lọc dự án M4. Phần M4 gồm 3 dự án thật có thanh kéo X-Ray đối chiếu giao diện với lớp bằng chứng JSON-LD, sơ đồ kiến trúc, mã QR và mã xác thực. Em phụ trách rà soát responsive trên điện thoại không tràn ngang, độ tương phản Light/Dark đạt chuẩn WCAG AA, song ngữ Việt Anh, bảng lệnh `Ctrl+K` và 3 mẫu xuất CV giấy A4."

### [01:45 - 02:35] Demo Quản trị `ADMIN` lưu thật vào Neon PostgreSQL *(Hưng trình bày)*
- **Màn hình:** Chuyển sang `/login`, đăng nhập tài khoản `ADMIN` -> vào `/admin`.
  - Mở tab M6 hoặc M4, sửa/thêm nhanh 1 ghi chú test hoặc mở xem Audit Log chuỗi băm (`Audit Integrity`).
  - Quay về `/` reload trang để chứng minh dữ liệu đọc trực tiếp từ Neon PostgreSQL (`storageEngine: "postgresql"`).
- **Lời thoại gợi ý (Hưng):**
  > "Hệ thống phân tách rõ 3 vai trò. Khi đăng nhập quyền `ADMIN`, toàn bộ dữ liệu M1 đến M7 thêm, sửa, xóa trên giao diện đều lưu thẳng xuống cơ sở dữ liệu Neon PostgreSQL vùng Singapore và ghi vào nhật ký `AuditLog` nối chuỗi SHA-256 chống chỉnh sửa ngược lịch sử."

### [02:35 - 03:50] Demo Chống Giả Mạo: Ký Ed25519 -> Sửa trộm (`TAMPERED`) -> Reset Demo *(Hưng thao tác, Kiên giải thích luồng kiểm chứng)*
- **Màn hình:**
  1. Đăng xuất `ADMIN`, đăng nhập `VERIFIER`, vào `/verifier`. Chọn `UTE-PRJ-2026-02` đang `PENDING`, bấm **"Ký xác thực Ed25519"**.
  2. Mở `/verify/UTE-PRJ-2026-02` -> chỉ rõ trạng thái **`VALID`**, khớp SHA-256 + Ed25519 theo `/.well-known/did.json`.
  3. Quay lại `ADMIN` -> sửa 1 chữ trong trường "Kết quả" của `UTE-PRJ-2026-02` rồi lưu.
  4. Reload `/verify/UTE-PRJ-2026-02` -> **chỉ thẳng vào cảnh báo đỏ `TAMPERED`**.
  5. Bấm **"Khôi phục dữ liệu demo"** trong `/admin` -> khôi phục sạch sẽ trạng thái chuẩn.
- **Lời thoại gợi ý:**
  > **Hưng:** "Tài khoản `VERIFIER` đối chiếu mã băm SHA-256 và ký duyệt bằng khóa riêng Ed25519, phát hành chứng chỉ số Open Badges 3.0 để Khách kiểm tra trạng thái `VALID` công khai."
  > **Kiên:** "Và đây là kịch bản nhóm em kiểm thử khả năng chống làm giả: chỉ cần thay đổi 1 ký tự trong CSDL mà không ký lại, cổng công khai lập tức phát hiện sai lệch mã băm và bật cảnh báo đỏ `TAMPERED`. Cuối cùng, nhóm dùng nút Khôi phục dữ liệu demo để đưa hệ thống về trạng thái chuẩn cho Hội đồng chấm điểm."

### [03:50 - 04:15] Tổng kết kỹ thuật & Lời chào *(Cả 2 thành viên)*
- **Màn hình:** Mở nhanh `/api/health` (`storageEngine: "postgresql"`) và màn hình chính `https://phamhung08.id.vn`.
- **Lời thoại gợi ý:**
  > **Hưng & Kiên:** "Toàn bộ mã nguồn đã qua kiểm tra TypeScript, ESLint, 16 unit test mật mã/bảo mật trên GitHub Actions và hỗ trợ chạy tái lập bằng `docker compose up --build`. Nhóm **UTE-26T3** xin cảm ơn quý thầy cô đã lắng nghe và rất mong được trình bày tại Vòng Chung kết."
