import crypto from "crypto";
import bcrypt from "bcryptjs";
import type {
  AchievementRecord,
  ActivityRecord,
  AuditLogRecord,
  EducationRecord,
  PostRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
  UserRecord,
  VerificationRecord,
} from "@/types/portfolio";
import {
  canonicalPayloadForAchievement,
  canonicalPayloadForActivity,
  canonicalPayloadForProject,
  computeAuditEntryHash,
  computeCanonicalHash,
  signDigestEd25519,
} from "@/lib/crypto-core";

export interface SeedBundle {
  users: UserRecord[];
  profile: ProfileRecord;
  educations: EducationRecord[];
  skills: SkillRecord[];
  projects: ProjectRecord[];
  achievements: AchievementRecord[];
  activities: ActivityRecord[];
  posts: PostRecord[];
  verifications: VerificationRecord[];
  auditLogs: AuditLogRecord[];
}

function resolveSeedPassword(
  envKey: "SEED_ADMIN_PASSWORD" | "SEED_VERIFIER_PASSWORD"
): string {
  const value = process.env[envKey]?.trim();
  if (value) return value;
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEV_FALLBACK_SECRETS !== "true"
  ) {
    throw new Error(
      `Missing ${envKey} in production environment. Configure it in runtime environment variables.`
    );
  }
  return crypto.randomBytes(18).toString("base64url");
}

export function createSeedBundle(): SeedBundle {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim() || "phamnguyenhung.dev@gmail.com";
  const adminPassword = resolveSeedPassword("SEED_ADMIN_PASSWORD");
  const verifierEmail = process.env.SEED_VERIFIER_EMAIL?.trim() || "verifier@ute.udn.vn";
  const verifierPassword = resolveSeedPassword("SEED_VERIFIER_PASSWORD");
  const domainName = process.env.NEXT_PUBLIC_DOMAIN_NAME || "phamhung08.id.vn";

  const users: UserRecord[] = [
    {
      id: "user-admin-1",
      email: adminEmail,
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      fullName: "Phạm Nguyễn Hưng",
      title: "Chủ hồ sơ e-Portfolio (Admin)",
      role: "ADMIN",
    },
    {
      id: "user-verifier-1",
      email: verifierEmail,
      passwordHash: bcrypt.hashSync(verifierPassword, 10),
      fullName: "Giảng viên Xác thực (Khoa Công nghệ số)",
      title: "Người xác thực minh chứng (Verifier)",
      role: "VERIFIER",
    },
  ];

  const profile: ProfileRecord = {
    id: "primary",
    fullName: "Phạm Nguyễn Hưng",
    studentId: "26115053126321",
    className: "26T3",
    university: "Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng",
    faculty: "Khoa Công nghệ số",
    major: "Công nghệ thông tin",
    specialization: "Định hướng Phát triển An toàn thông tin",
    domainName,
    summaryVi:
      "Tập trung vào lập trình web Full-stack và kiểm thử bảo mật ứng dụng. Quan tâm đến bài toán xác thực dữ liệu bằng mật mã (SHA-256, Ed25519), kiểm soát phân quyền cơ sở dữ liệu và xử lý thị giác máy tính trực tiếp trên trình duyệt.",
    summaryEn:
      "Focused on full-stack web engineering and application security testing. Interested in cryptographic data verification (SHA-256, Ed25519), database access control, and browser-side computer vision.",
    careerGoalVi:
      "Rèn vững nền tảng lập trình web, mạng máy tính và kiểm thử bảo mật theo chuẩn OWASP trong quá trình học đại học, hướng tới vị trí thực tập và Kỹ sư Phát triển Phần mềm An toàn.",
    careerGoalEn:
      "Strengthen web development, networking, and OWASP security testing fundamentals throughout university toward an internship and Secure Software Engineer role.",
    email: "phamnguyenhung.dev@gmail.com",
    githubUrl: "https://github.com/ognuh",
    linkedinUrl: "https://cvso.danhba.id.vn/cv/phamhung08",
    location: "Đà Nẵng, Việt Nam",
    avatarLabel: "PNH",
    avatarUrl: "/avatar.jpg",
    isPlaceholder: false,
  };

  const educations: EducationRecord[] = [
    {
      id: "edu-ute-1",
      school: "Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng",
      program: "Kỹ sư Công nghệ thông tin (Lớp 26T3)",
      period: "2026 - Nay (Khóa K26)",
      gpaNote: "Sinh viên năm nhất Khóa K26 (Lớp 26T3), Khoa Công nghệ số",
      highlightsVi: [
        "Theo học các học phần nền tảng năm nhất về lập trình, cấu trúc máy tính và mạng căn bản tại Khoa Công nghệ số.",
        "Tự phát triển và triển khai 3 ứng dụng web bằng React, TypeScript, Next.js; tham gia Cuộc thi e-Portfolio 2026 Bảng A để thực hành định danh .id.vn và chứng thực Ed25519.",
      ],
      highlightsEn: [
        "Completing first-year coursework in programming, computer architecture, and networking fundamentals at the Faculty of Digital Technology.",
        "Built and deployed 3 web applications with React, TypeScript, and Next.js while entering e-Portfolio 2026 Track A to practice .id.vn digital identity and Ed25519 verification.",
      ],
      sortOrder: 1,
    },
  ];

  const skills: SkillRecord[] = [
    {
      id: "skill-d1",
      name: "Thiết kế lược đồ CSDL (PostgreSQL/Prisma, Firestore) và kiểm thử quy tắc truy cập dữ liệu",
      category: "Dữ liệu & CSDL",
      domainCode: 1,
      proficiency: 4,
      levelLabel: "Bậc 4 (Trung cấp)",
      evidenceNote:
        "Thiết kế 11 bảng PostgreSQL trên Neon kèm composite index cho e-Portfolio, mô hình Firestore ẩn danh và kiểm thử tự động quy tắc truy cập trong Web Tư vấn tâm lý học đường.",
      evidenceRef: "tu-van-tam-ly-hoc-duong",
      sortOrder: 1,
    },
    {
      id: "skill-d2",
      name: "Quản trị danh tính số (.id.vn, did:web) và đọc hiểu tài liệu kỹ thuật tiếng Anh",
      category: "Định danh số & Ngoại ngữ",
      domainCode: 2,
      proficiency: 4,
      levelLabel: "Bậc 4 (Trung cấp)",
      evidenceNote:
        "Hoàn tất eKYC tên miền phamhung08.id.vn, công bố tài liệu W3C did:web + CV Số VNNIC; đọc hiểu tài liệu kỹ thuật gốc tiếng Anh (Next.js, W3C DID, Prisma, Firebase, MediaPipe) và viết tài liệu mã nguồn song ngữ.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 2,
    },
    {
      id: "skill-d2-soft",
      name: "Kỹ năng mềm: Làm việc nhóm Git/PR (UTE-26T3), viết tài liệu kỹ thuật và thuyết trình phản biện",
      category: "Kỹ năng mềm",
      domainCode: 2,
      proficiency: 4,
      levelLabel: "Bậc 4 (Trung cấp)",
      evidenceNote:
        "Phân công rõ vai trò nhóm 2 thành viên UTE-26T3, kiểm thử chéo 3 vai trò RBAC, biên soạn bản mô tả kỹ thuật và kịch bản trình diễn trước Hội đồng.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 3,
    },
    {
      id: "skill-d3",
      name: "Phát triển ứng dụng Web Full-stack (Next.js, React, TypeScript, Tailwind CSS)",
      category: "Phát triển Web",
      domainCode: 3,
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
      evidenceNote:
        "Tự dựng và triển khai 3 ứng dụng web chạy thực tế: e-Portfolio phamhung08.id.vn, Web Tư vấn tâm lý học đường và VisionArcade (0 lỗi TypeScript/ESLint).",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 4,
    },
    {
      id: "skill-d4",
      name: "Bảo mật ứng dụng web & Mật mã học ứng dụng (Ed25519, SHA-256, WebCrypto, OWASP, Firestore Rules)",
      category: "An toàn thông tin",
      domainCode: 4,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Xây dựng tầng chứng thực Ed25519 + SHA-256 + WebCrypto Tamper Sandbox + AuditLog nối băm + JWT Revocation/CSP/HSTS trên e-Portfolio và băm SHA-256 recovery token + Firestore Rules trên Web Tư vấn tâm lý.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 5,
    },
    {
      id: "skill-d5",
      name: "Xử lý bài toán thời gian thực trên trình duyệt, Docker hóa và gỡ lỗi triển khai hệ thống",
      category: "Giải quyết vấn đề",
      domainCode: 5,
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
      evidenceNote:
        "Xử lý nhận diện cử chỉ cục bộ trên WebGL2 trong VisionArcade và tự động hóa build Docker/GHCR, GitHub Actions CI (16 unit test), triển khai Vercel + Neon PostgreSQL cho e-Portfolio.",
      evidenceRef: "vision-arcade",
      sortOrder: 6,
    },
    {
      id: "skill-d6",
      name: "Ứng dụng Thị giác máy tính (MediaPipe), luồng tra cứu RAG và tích hợp AI vào sản phẩm",
      category: "Ứng dụng AI & CV",
      domainCode: 6,
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
      evidenceNote:
        "Chạy mô hình nhận diện 21 khớp bàn tay @mediapipe/tasks-vision cục bộ trên trình duyệt cho VisionArcade, tích hợp tra cứu RAG trong Web Tư vấn tâm lý và kiểm chứng mã nguồn hỗ trợ bởi AI qua bộ test tự động.",
      evidenceRef: "vision-arcade",
      sortOrder: 7,
    },
  ];

  const projects: ProjectRecord[] = [
    {
      id: "proj-eportfolio-1",
      slug: "eportfolio-verifiable-identity",
      titleVi: "e-Portfolio Định danh số có Chữ ký Mật mã (.id.vn)",
      titleEn: "Cryptographically Signed e-Portfolio (.id.vn + Ed25519)",
      featured: true,
      period: "12/2026 - Nay",
      problemVi:
        "CV dạng PDF hay trang tĩnh rất khó đối chiếu khi người xem muốn biết dự án hoặc chứng chỉ có bị chỉnh sửa sau lúc công bố hay không.",
      problemEn:
        "Static PDF resumes offer no reliable way to check whether listed projects or credentials were edited after publication.",
      roleVi:
        "Phát triển ứng dụng Next.js phân quyền 3 vai trò (Khách, Quản trị, Người xác thực), công bố khóa công khai tại /.well-known/did.json và ký kiểm tra toàn vẹn bằng SHA-256 + Ed25519.",
      roleEn:
        "Built a Next.js app with 3-role RBAC (Guest, Admin, Verifier), served the did:web public key at /.well-known/did.json, and added SHA-256 + Ed25519 integrity signing.",
      tools: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Ed25519", "Docker"],
      resultVi:
        "Triển khai tại phamhung08.id.vn (HTTPS) trên 11 bảng PostgreSQL/Prisma; 16/16 unit test mật mã và bảo mật đạt trên GitHub Actions, 0 lỗi TypeScript/ESLint, 3 mẫu CV A4 và cổng /verify kèm mã QR.",
      resultEn:
        "Live at phamhung08.id.vn (HTTPS) on 11 PostgreSQL/Prisma tables; 16/16 crypto and security tests passing in CI, 0 TypeScript/ESLint errors, 3 A4 CV layouts, and QR verification at /verify.",
      repoUrl: "https://github.com/ognuh/eportfolio-ute-2026",
      demoUrl: `https://${domainName}`,
      evidenceUrl: `https://${domainName}/.well-known/did.json`,
      domainCodes: [2, 3, 4],
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-PRJ-2026-01",
    },
    {
      id: "proj-tam-ly-2",
      slug: "tu-van-tam-ly-hoc-duong",
      titleVi: "Kênh Tư vấn Tâm lý Học đường Ẩn danh",
      titleEn: "Anonymous School Counseling Web App",
      featured: false,
      period: "11/2026 - 12/2026",
      problemVi:
        "Học sinh cần kênh chia sẻ tâm lý ẩn danh nhưng mã khôi phục phiên phải được bảo vệ chặt để ngăn truy cập trái phép.",
      problemEn:
        "Students need an anonymous counseling space with basic risk screening and strict session recovery protection.",
      roleVi:
        "Dựng giao diện React + Vite kết nối Firebase Firestore, tích hợp luồng sàng lọc RAG, viết lại Firestore Rules để tách và băm SHA-256 mã khôi phục phiên kèm bộ unit test tự động.",
      roleEn:
        "Built the React + Vite frontend on Firebase Firestore, integrated a RAG triage workflow, and refactored Firestore Rules with automated tests to isolate SHA-256 hashed recovery tokens.",
      tools: ["React", "Vite", "Tailwind CSS", "Firebase Firestore", "Firestore Rules", "Node Test"],
      resultVi:
        "Triển khai trực tuyến tại du-an-tam-ly.vercel.app với 2 phân hệ (cổng học sinh mã HS-* và trang điều phối AI/RAG theo RBAC); loại bỏ hoàn toàn mã khôi phục dạng văn bản thô nhờ băm SHA-256 tách tài liệu riêng.",
      resultEn:
        "Deployed at du-an-tam-ly.vercel.app with 2 modules (anonymous HS-* student chat and RBAC AI/RAG triage desk); eliminated plaintext recovery tokens via isolated SHA-256 hashes.",
      repoUrl: null,
      demoUrl: "https://du-an-tam-ly.vercel.app",
      evidenceUrl: "https://du-an-tam-ly.vercel.app",
      domainCodes: [1, 3, 4, 6],
      isPlaceholder: false,
      verifyStatus: "PENDING",
      verifyCode: "UTE-PRJ-2026-02",
    },
    {
      id: "proj-vision-arcade-3",
      slug: "vision-arcade",
      titleVi: "VisionArcade: Điều khiển Đồ họa WebGL2 bằng Cử chỉ Bàn tay",
      titleEn: "VisionArcade: Browser Hand Tracking & WebGL2",
      featured: false,
      period: "11/2026",
      problemVi:
        "Xây dựng tương tác cử chỉ bàn tay mượt trên trình duyệt mà toàn bộ hình ảnh webcam chỉ xử lý tại máy người dùng, không gửi dữ liệu lên máy chủ.",
      problemEn:
        "Run smooth hand-gesture visual interactions directly in the browser without uploading camera frames to a server.",
      roleVi:
        "Lập trình ứng dụng TypeScript + React dùng @mediapipe/tasks-vision nhận diện 21 điểm khớp bàn tay thời gian thực và truyền tọa độ vào shader Three.js (WebGL2).",
      roleEn:
        "Built a TypeScript + React app pairing @mediapipe/tasks-vision 21-point hand tracking with real-time Three.js (WebGL2) shaders.",
      tools: ["TypeScript", "React", "Vite", "MediaPipe Tasks Vision", "Three.js (WebGL2)", "Tailwind CSS"],
      resultVi:
        "Công khai mã nguồn tại github.com/ognuh/VisionArcade và chạy trực tiếp tại visionarcade.vercel.app; theo dõi 21 khớp bàn tay cục bộ 100% trên WebGL2, không tải khung hình camera ra ngoài.",
      resultEn:
        "Open-sourced at github.com/ognuh/VisionArcade and live at visionarcade.vercel.app; runs 21-landmark tracking 100% client-side in WebGL2 with zero webcam uploads.",
      repoUrl: "https://github.com/ognuh/VisionArcade",
      demoUrl: "https://visionarcade.vercel.app",
      evidenceUrl: "https://visionarcade.vercel.app",
      domainCodes: [3, 4, 5, 6],
      isPlaceholder: false,
      verifyStatus: "PENDING",
      verifyCode: "UTE-PRJ-2026-03",
    },
  ];

  const achievements: AchievementRecord[] = [
    {
      id: "ach-domain-1",
      titleVi: "Chứng thực Định danh số quốc gia phamhung08.id.vn (eKYC VNNIC)",
      titleEn: "Verified National Digital Identity phamhung08.id.vn (VNNIC eKYC)",
      issuer: "Trung tâm Internet Việt Nam (VNNIC) & Công ty CP Tập đoàn Tino",
      issuedDate: "2026-12",
      credentialUrl: "https://cvso.danhba.id.vn/cv/phamhung08",
      fileHash: null,
      descriptionVi:
        "Hoàn tất xác thực danh tính chủ thể eKYC qua nhà đăng ký Tino/VNNIC, kích hoạt tên miền quốc gia phamhung08.id.vn gắn HTTPS, CV Số VNNIC và tài liệu khóa công khai W3C did:web.",
      descriptionEn:
        "Completed eKYC holder verification via Tino/VNNIC, activating national domain phamhung08.id.vn with HTTPS, VNNIC Digital CV, and W3C did:web public key document.",
      domainCode: 2,
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-CRT-2026-01",
    },
  ];

  const activities: ActivityRecord[] = [
    {
      id: "act-workshop-1",
      year: 2026,
      category: "Học thuật & Chuyên môn",
      titleVi: "Workshop Cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio 2026",
      titleEn: "e-Portfolio 2026 Digital Identity Workshop",
      organization: "Khoa Công nghệ số (ĐH SPKT Đà Nẵng) & VNNIC",
      roleVi: "Sinh viên tham dự và đăng ký định danh .id.vn",
      roleEn: "Student participant and .id.vn identity registrant",
      summaryVi:
        "Tham dự buổi hướng dẫn đăng ký tên miền quốc gia .id.vn (eKYC) và thiết kế hồ sơ năng lực số e-Portfolio 2026 theo Khung năng lực số Thông tư 02/2025/TT-BGDĐT.",
      summaryEn:
        "Attended the VNNIC .id.vn eKYC registration workshop and e-Portfolio 2026 digital identity guidelines aligned with Circular 02/2025/TT-BGDDT.",
      evidenceUrl: null,
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-ACT-2026-01",
    },
    {
      id: "act-club-2",
      year: 2026,
      category: "Dự án nhóm & Thực hành kỹ thuật",
      titleVi: "Phát triển sản phẩm dự thi e-Portfolio Bảng A (Nhóm UTE-26T3)",
      titleEn: "Track A Full-Stack Team Engineering (Team UTE-26T3)",
      organization: "Nhóm UTE-26T3, Khoa Công nghệ số (ĐH SPKT Đà Nẵng)",
      roleVi: "Đại diện nhóm / Kiến trúc hệ thống & Bảo mật",
      roleEn: "Team Lead / System Architecture & Security",
      summaryVi:
        "Phối hợp nhóm 2 thành viên (Phạm Nguyễn Hưng & Phạm Trường Kiên) qua quy trình Git/GitHub, kiểm thử chéo 3 vai trò RBAC (ADMIN/VERIFIER/Khách), rà soát hiển thị đa thiết bị và hoàn thiện bộ hồ sơ triển khai Vòng 1-3.",
      summaryEn:
        "Collaborated in a 2-member team (Pham Nguyen Hung & Pham Truong Kien) via Git/GitHub, cross-testing 3 RBAC roles (ADMIN/VERIFIER/Guest), auditing cross-device responsiveness, and preparing Rounds 1-3 deliverables.",
      evidenceUrl: null,
      isPlaceholder: false,
      verifyStatus: "UNVERIFIED",
      verifyCode: null,
    },
  ];

  const posts: PostRecord[] = [
    {
      id: "post-did-web-1",
      slug: "vi-sao-dung-did-web-va-ed25519-cho-eportfolio",
      titleVi: "Ghi chép tự học: Gắn khóa công khai did:web và Ed25519 lên tên miền .id.vn",
      titleEn: "Study note: Anchoring did:web and Ed25519 verification on a .id.vn domain",
      excerptVi:
        "Cách áp dụng băm SHA-256 và chữ ký số Ed25519 để người xem kiểm tra minh chứng trên e-Portfolio có bị sửa đổi sau khi duyệt hay không.",
      excerptEn:
        "How SHA-256 hashing and Ed25519 signatures let reviewers verify whether portfolio evidence changed after approval.",
      contentVi: `Khi bắt đầu làm e-Portfolio dự thi Bảng A, câu hỏi đặt ra là: nếu dữ liệu dự án hay chứng chỉ lưu trong cơ sở dữ liệu bị chỉnh sửa sau khi đã xác thực thì làm sao người xem biết được?

1. Hạn chế của CV tĩnh
Một tệp PDF hoặc trang HTML tĩnh có thể sửa ngày tháng hay vai trò bất kỳ lúc nào mà không để lại dấu vết đối chiếu.

2. Kết hợp tên miền .id.vn với /.well-known/did.json
Tên miền phamhung08.id.vn đã xác thực danh tính chủ thể qua eKYC. Khi đặt khóa công khai Ed25519 tại đường dẫn /.well-known/did.json trên HTTPS, bất kỳ ai cũng có thể đọc đúng khóa công khai gắn với tên miền này.

3. Quy trình kiểm tra 3 bước
Mỗi bản ghi minh chứng được chuẩn hóa thành chuỗi JSON cố định rồi băm bằng SHA-256. Khi Người xác thực duyệt, hệ thống ký lên mã băm đó bằng khóa bí mật Ed25519. Lúc người xem mở trang /verify/[code], hệ thống tính lại SHA-256 hiện tại và đối chiếu chữ ký bằng khóa công khai: nếu nội dung bị sửa dù chỉ 1 ký tự, trang xác thực sẽ lập tức báo cảnh báo.`,
      contentEn: `While building a Track A e-Portfolio, a practical question comes up: how can reviewers verify if an approved project or credential was modified afterward?

1. Limits of static resumes
A static PDF or web page can be edited at any time with no verifiable trail.

2. Pairing .id.vn with /.well-known/did.json
The domain phamhung08.id.vn is eKYC-verified. Serving an Ed25519 public key at /.well-known/did.json over HTTPS binds that public key directly to the domain.

3. Three-step verification flow
Each evidence record is serialized deterministically and hashed with SHA-256. Upon approval, the Verifier signs that digest with Ed25519. When anyone opens /verify/[code], the app recomputes the live SHA-256 hash and checks the signature; even a single-character edit triggers a tamper warning.`,
      tags: ["An toàn thông tin", "did:web", "Ed25519", ".id.vn"],
      publishedAt: "2026-12-17",
      isPlaceholder: false,
    },
    {
      id: "post-tt02-2",
      slug: "ap-dung-6-mien-nang-luc-so-thong-tu-02-2025",
      titleVi: "Tự đánh giá 6 miền năng lực số Thông tư 02/2025 từ góc nhìn sinh viên năm nhất",
      titleEn: "Self-assessing the 6 Circular 02/2025 digital domains as a first-year student",
      excerptVi:
        "Thay vì chấm phần trăm kỹ năng theo cảm tính, đối chiếu từng miền năng lực số (bậc 4 đến 6) với 3 dự án thực tế và giữ dư địa phát triển bậc 7-8 cho năm 3-4.",
      excerptEn:
        "Instead of arbitrary skill percentages, mapping Circular 02/2025 levels (4 to 6) directly to 3 deployed projects while reserving levels 7-8 for upper-year and industry growth.",
      contentVi: `Khi làm CV sinh viên, việc tự chấm "React 85%" hay "Security 70%" thường thiếu căn cứ đối chiếu.

Thông tư 02/2025/TT-BGDĐT chia năng lực số thành 6 miền gồm Dữ liệu và thông tin, Giao tiếp và hợp tác, Sáng tạo nội dung số, An toàn, Giải quyết vấn đề và Ứng dụng AI trên thang 8 bậc (1-2 Cơ bản, 3-4 Trung cấp, 5-6 Nâng cao, 7-8 Chuyên sâu).

Là sinh viên năm nhất K26 định hướng An toàn thông tin, bộ đánh giá hiện tại được giữ ở mức trung thực từ Bậc 4 đến Bậc 6 (mũi nhọn ở miền An toàn 6/8 dựa trên 3 dự án thực tế: e-Portfolio .id.vn, Web Tư vấn tâm lý học đường và VisionArcade), đồng thời dành rõ dư địa Bậc 7-8 (Chuyên sâu) cho giai đoạn thực tập doanh nghiệp và đồ án chuyên ngành năm 3-4.`,
      contentEn: `Writing "React 85%" on a student resume lacks a shared rubric.

Circular 02/2025/TT-BGDDT defines six digital domains across an 8-level scale (Data, Collaboration, Digital Creation, Safety, Problem Solving, and AI Use from Level 1 to 8).

As a first-year K26 student focusing on Information Security, current ratings are calibrated conservatively between Levels 4 and 6 (peaking in Safety at 6/8 across three deployed projects: e-Portfolio .id.vn, Anonymous School Counseling Web App, and VisionArcade), deliberately reserving Levels 7-8 (Expert) for upper-year research and industry internships.`,
      tags: ["Thông tư 02/2025", "Năng lực số", "K26"],
      publishedAt: "2026-12-17",
      isPlaceholder: false,
    },
  ];

  // Build real cryptographically signed Verification records for verified items
  const verifiedAtIso = "2026-12-17T03:00:00.000Z";
  const verifier = users[1];

  const proj1Hash = computeCanonicalHash(canonicalPayloadForProject(projects[0]));
  const proj1Sig = signDigestEd25519(
    proj1Hash,
    projects[0].verifyCode!,
    verifier.fullName,
    verifiedAtIso
  );

  const proj2Hash = computeCanonicalHash(canonicalPayloadForProject(projects[1]));
  const proj3Hash = computeCanonicalHash(canonicalPayloadForProject(projects[2]));

  const ach1Hash = computeCanonicalHash(canonicalPayloadForAchievement(achievements[0]));
  const ach1Sig = signDigestEd25519(
    ach1Hash,
    achievements[0].verifyCode!,
    verifier.fullName,
    verifiedAtIso
  );

  const act1Hash = computeCanonicalHash(canonicalPayloadForActivity(activities[0]));
  const act1Sig = signDigestEd25519(
    act1Hash,
    activities[0].verifyCode!,
    verifier.fullName,
    verifiedAtIso
  );

  const verifications: VerificationRecord[] = [
    {
      id: "ver-1",
      verifyCode: projects[0].verifyCode!,
      targetType: "PROJECT",
      targetId: projects[0].id,
      targetTitle: projects[0].titleVi,
      status: "VERIFIED",
      payloadHash: proj1Hash,
      signature: proj1Sig.signature,
      publicKeyId: proj1Sig.publicKeyId,
      verifierId: verifier.id,
      verifierName: verifier.fullName,
      verifierTitle: verifier.title,
      note: "Đã đối chiếu mã nguồn, kiến trúc did:web và cơ chế ký số Ed25519.",
      verifiedAt: verifiedAtIso,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-2",
      verifyCode: projects[1].verifyCode!,
      targetType: "PROJECT",
      targetId: projects[1].id,
      targetTitle: projects[1].titleVi,
      status: "PENDING",
      payloadHash: proj2Hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Đang chờ Người xác thực đối chiếu bản chạy trực tiếp tại du-an-tam-ly.vercel.app.",
      verifiedAt: null,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-3",
      verifyCode: projects[2].verifyCode!,
      targetType: "PROJECT",
      targetId: projects[2].id,
      targetTitle: projects[2].titleVi,
      status: "PENDING",
      payloadHash: proj3Hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Đang chờ Người xác thực đối chiếu mã nguồn GitHub (ognuh/VisionArcade) và bản demo trực tuyến.",
      verifiedAt: null,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-4",
      verifyCode: achievements[0].verifyCode!,
      targetType: "ACHIEVEMENT",
      targetId: achievements[0].id,
      targetTitle: achievements[0].titleVi,
      status: "VERIFIED",
      payloadHash: ach1Hash,
      signature: ach1Sig.signature,
      publicKeyId: ach1Sig.publicKeyId,
      verifierId: verifier.id,
      verifierName: verifier.fullName,
      verifierTitle: verifier.title,
      note: "Đã đối chiếu trạng thái kích hoạt và xác thực eKYC tên miền phamhung08.id.vn trên hệ thống VNNIC / Tino.",
      verifiedAt: verifiedAtIso,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-5",
      verifyCode: activities[0].verifyCode!,
      targetType: "ACTIVITY",
      targetId: activities[0].id,
      targetTitle: activities[0].titleVi,
      status: "VERIFIED",
      payloadHash: act1Hash,
      signature: act1Sig.signature,
      publicKeyId: act1Sig.publicKeyId,
      verifierId: verifier.id,
      verifierName: verifier.fullName,
      verifierTitle: verifier.title,
      note: "Xác nhận tham gia hoạt động Workshop e-Portfolio 2026.",
      verifiedAt: verifiedAtIso,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
  ];

  const audit1Input = {
    prevHash: "GENESIS",
    action: "SEED_INITIALIZED",
    actorRole: "ADMIN",
    actorName: users[0].fullName,
    target: "Hệ thống e-Portfolio 2026",
    detail: "Khởi tạo dữ liệu hồ sơ M1-M7 và cấu hình tài liệu định danh did:web.",
    createdAtIso: verifiedAtIso,
  };
  const audit1Hash = computeAuditEntryHash(audit1Input);

  const audit2Input = {
    prevHash: audit1Hash,
    action: "EVIDENCE_SIGNED",
    actorRole: "VERIFIER",
    actorName: verifier.fullName,
    target: "UTE-PRJ-2026-01",
    detail: `Ký xác thực Ed25519 cho dự án với SHA-256 ${proj1Hash.slice(0, 12)}...`,
    createdAtIso: verifiedAtIso,
  };
  const audit2Hash = computeAuditEntryHash(audit2Input);

  const auditLogs: AuditLogRecord[] = [
    {
      id: "audit-1",
      actorId: users[0].id,
      actorName: audit1Input.actorName,
      actorRole: audit1Input.actorRole,
      action: audit1Input.action,
      target: audit1Input.target,
      detail: audit1Input.detail,
      prevHash: audit1Input.prevHash,
      entryHash: audit1Hash,
      createdAt: verifiedAtIso,
    },
    {
      id: "audit-2",
      actorId: verifier.id,
      actorName: audit2Input.actorName,
      actorRole: audit2Input.actorRole,
      action: audit2Input.action,
      target: audit2Input.target,
      detail: audit2Input.detail,
      prevHash: audit2Input.prevHash,
      entryHash: audit2Hash,
      createdAt: verifiedAtIso,
    },
  ];

  return {
    users,
    profile,
    educations,
    skills,
    projects,
    achievements,
    activities,
    posts,
    verifications,
    auditLogs,
  };
}
