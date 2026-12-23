export type LayerFilter = "all" | "sitemap" | "crypto" | "erd";

export const SITEMAP_ROUTES = [
  {
    route: "/",
    access: "Khách",
    purpose: "Trang chủ định danh và hồ sơ tuần tự M1 đến M7",
  },
  {
    route: "/blueprint",
    access: "Khách",
    purpose: "Phác thảo cấu trúc Vòng 1 và kiến trúc mật mã (in 1 trang A4)",
  },
  {
    route: "/verify/[code]",
    access: "Khách",
    purpose: "Cổng kiểm chứng toàn vẹn SHA-256 + Ed25519, Sandbox giả mạo và tải JSON-LD",
  },
  {
    route: "/.well-known/did.json",
    access: "W3C DID",
    purpose: "Tài liệu khóa công khai JsonWebKey2020 (Ed25519) theo did:web",
  },
  {
    route: "/cv",
    access: "Khách",
    purpose: "Xuất CV 3 mẫu chuẩn A4 song ngữ VI/EN kèm mã QR và Hộ chiếu JSON-LD",
  },
  {
    route: "/admin",
    access: "ADMIN",
    purpose: "Quản trị CRUD toàn bộ M1 đến M7 và kiểm tra chuỗi Audit Log",
  },
  {
    route: "/verifier",
    access: "VERIFIER",
    purpose: "Phê duyệt minh chứng và đóng dấu chữ ký số Ed25519",
  },
];

export const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Admin khai báo",
    actor: "Thí sinh (ADMIN)",
    detail:
      "Thêm hoặc cập nhật học vấn, dự án, thành tích trên /admin. Ghi nhật ký AuditLog nối chuỗi SHA-256 và đặt trạng thái PENDING.",
  },
  {
    step: "02",
    title: "Chuẩn hóa SHA-256",
    actor: "Canonical JSON",
    detail:
      "Sắp xếp từ điển khóa JSON bất biến rồi băm SHA-256 tạo dấu vân tay duy nhất cho từng dự án, chứng chỉ hoặc hoạt động.",
  },
  {
    step: "03",
    title: "Verifier ký Ed25519",
    actor: "Hội đồng (VERIFIER)",
    detail:
      "Đối chiếu minh chứng gốc tại /verifier rồi ký khóa riêng Ed25519 trong biến môi trường server, phát hành gói W3C Credential.",
  },
  {
    step: "04",
    title: "Kiểm chứng Zero-Trust",
    actor: "Khách / Ban Giám khảo",
    detail:
      "Trình duyệt tự tải did.json và tái tính SHA-256 + Ed25519 qua Web Crypto API; báo VALID hoặc cảnh báo TAMPERED tức thì.",
  },
];

export const SCHEMA_PROFILE_TABLES = [
  { name: "profile", desc: "M1: Định danh, MSSV 26115053126321, lớp 26T3, avatar" },
  { name: "educations", desc: "M2: Quá trình học tập và mốc đào tạo K26" },
  { name: "skills", desc: "M3: 6 miền Thông tư 02/2025 (thang 8 bậc)" },
  { name: "projects", desc: "M4: Dự án công nghệ thật, vấn đề, giải pháp, kết quả" },
  { name: "achievements", desc: "M5: Thành tích học thuật và chứng nhận xác thực" },
  { name: "activities", desc: "M6: Hoạt động cộng đồng, câu lạc bộ, cuộc thi" },
  { name: "posts", desc: "M7: Nhật ký học tập và ghi chép kỹ thuật song ngữ" },
];

export const SCHEMA_SECURITY_TABLES = [
  { name: "users", desc: "Tài khoản RBAC 2 vai trò ADMIN / VERIFIER (bcryptjs)" },
  { name: "verifications", desc: "Bản ghi SHA-256, chữ ký Ed25519 và trạng thái VERIFIED" },
  { name: "audit_logs", desc: "Nhật ký thao tác nối chuỗi băm chống sửa xóa ngược" },
  { name: "revoked_tokens", desc: "Danh sách jti bị thu hồi ngay khi gọi /api/auth/logout" },
];

export const DEPLOY_LEDGER = [
  {
    key: "Vercel Hobby Free",
    val: "Next.js 15 App Router, Node.js 22, CSP chặt, COOP/CORP và __Host- cookie.",
  },
  {
    key: "Neon PostgreSQL Free (sin1)",
    val: "PostgreSQL 16 trên vùng Singapore qua Prisma ORM v6, không tự ngủ sau 7 ngày.",
  },
  {
    key: "Docker K11",
    val: "Đóng gói chuẩn multi-stage kèm PostgreSQL cục bộ cho docker compose up --build.",
  },
  {
    key: "An toàn thông tin K9/K13",
    val: "Chống CSRF theo Origin, rate limit đăng nhập 429, ẩn CCCD và thông tin nhạy cảm.",
  },
];
