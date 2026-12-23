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

export function createSeedBundle(): SeedBundle {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@phamhung08.id.vn";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@UTE2026!";
  const verifierEmail = process.env.SEED_VERIFIER_EMAIL || "verifier@ute.udn.vn";
  const verifierPassword = process.env.SEED_VERIFIER_PASSWORD || "Verifier@UTE2026!";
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
      "Sinh viên năm nhất lớp 26T3 (Khóa K26), Khoa Công nghệ số, ĐH Sư phạm Kỹ thuật Đà Nẵng. Mình theo hướng phát triển an toàn thông tin bằng cách tự dựng các ứng dụng web đầy đủ, rà soát kỹ luồng phân quyền và thử nghiệm thị giác máy tính chạy cục bộ trên trình duyệt.",
    summaryEn:
      "First-year student in Class 26T3 (Cohort K26) at UTE Danang focusing on Information Security Development. I learn by shipping complete web apps, checking access-control rules firsthand, and running client-side computer vision in the browser.",
    careerGoalVi:
      "Rèn chắc kiến thức lập trình web, mạng máy tính và kiểm thử bảo mật ứng dụng trong quá trình học đại học để làm kỹ sư phát triển phần mềm an toàn.",
    careerGoalEn:
      "Build solid fundamentals in web programming, networking, and application security throughout university toward a secure software engineering role.",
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
        "Tự phát triển 3 ứng dụng web bằng React, TypeScript, Next.js và tham gia cuộc thi e-Portfolio 2026 Bảng A để thực hành định danh .id.vn.",
      ],
      highlightsEn: [
        "Completing first-year coursework in programming, computer architecture, and networking fundamentals at the Faculty of Digital Technology.",
        "Built 3 web applications with React, TypeScript, and Next.js while entering e-Portfolio 2026 Track A to practice .id.vn digital identity.",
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
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
      evidenceNote:
        "Thiết kế 11 bảng PostgreSQL trên Neon kèm composite index cho e-Portfolio, mô hình Firestore ẩn danh và unit test quy tắc truy cập trong Web Tư vấn tâm lý học đường.",
      evidenceRef: "tu-van-tam-ly-hoc-duong",
      sortOrder: 1,
    },
    {
      id: "skill-d2",
      name: "Quản trị danh tính số (.id.vn, did:web) và đọc hiểu tài liệu kỹ thuật tiếng Anh",
      category: "Định danh số & Ngoại ngữ",
      domainCode: 2,
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
      evidenceNote:
        "Hoàn tất eKYC tên miền phamhung08.id.vn, công bố tài liệu W3C did:web + CV Số VNNIC và đọc hiểu trực tiếp tài liệu gốc tiếng Anh (Next.js, W3C DID, Prisma, Firebase, MediaPipe).",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 2,
    },
    {
      id: "skill-d2-soft",
      name: "Kỹ năng mềm: Làm việc nhóm Git/PR (UTE-26T3), viết tài liệu kỹ thuật và thuyết trình phản biện",
      category: "Kỹ năng mềm",
      domainCode: 2,
      proficiency: 5,
      levelLabel: "Bậc 5 (Nâng cao)",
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
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Tự dựng và đưa lên mạng 3 ứng dụng web chạy thực tế: e-Portfolio phamhung08.id.vn, Web Tư vấn tâm lý học đường và VisionArcade.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 4,
    },
    {
      id: "skill-d4",
      name: "Bảo mật ứng dụng web & Mật mã học ứng dụng (Ed25519, SHA-256, WebCrypto, OWASP, Firestore Rules)",
      category: "An toàn thông tin",
      domainCode: 4,
      proficiency: 7,
      levelLabel: "Bậc 7 (Chuyên sâu)",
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
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Giữ khung hình nhận diện cử chỉ ổn định trên WebGL2 trong VisionArcade và tự động hóa build Docker/GHCR, CI/CD, Vercel + Neon PostgreSQL cho e-Portfolio.",
      evidenceRef: "vision-arcade",
      sortOrder: 6,
    },
    {
      id: "skill-d6",
      name: "Ứng dụng Thị giác máy tính (MediaPipe), luồng tra cứu RAG và tích hợp AI vào sản phẩm",
      category: "Ứng dụng AI & CV",
      domainCode: 6,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Chạy mô hình nhận diện 21 khớp bàn tay @mediapipe/tasks-vision cục bộ trên trình duyệt cho VisionArcade và tích hợp tra cứu RAG trong Web Tư vấn tâm lý.",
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
        "Hồ sơ PDF hoặc trang giới thiệu tĩnh không cho người xem cách kiểm tra xem dự án hay chứng chỉ có bị chỉnh sửa sau khi công bố hay không.",
      problemEn:
        "Static PDF resumes offer no simple way for reviewers to verify if listed projects or credentials were edited after publication.",
      roleVi:
        "Thiết kế và lập trình ứng dụng Next.js phân quyền 3 vai trò (Khách, Quản trị, Người xác thực), công bố khóa công khai tại /.well-known/did.json và ký kiểm tra toàn vẹn dữ liệu bằng SHA-256 + Ed25519.",
      roleEn:
        "Built a Next.js app with 3-role RBAC (Guest, Admin, Verifier), published a did:web public key at /.well-known/did.json, and added SHA-256 + Ed25519 integrity verification.",
      tools: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Ed25519", "Docker"],
      resultVi:
        "Chạy ổn định trên tên miền quốc gia phamhung08.id.vn (HTTPS), có trang in CV A4 3 mẫu và cổng kiểm tra /verify kèm mã QR.",
      resultEn:
        "Live on phamhung08.id.vn over HTTPS with 3 printable CV templates, a /.well-known/did.json endpoint, and QR verification at /verify.",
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
        "Học sinh cần nơi chia sẻ tâm lý học đường không cần lộ danh tính, đồng thời giữ an toàn tuyệt đối cho mã khôi phục phiên để người lạ không thể đọc trộm.",
      problemEn:
        "Students need an anonymous counseling space with basic risk screening and strict session recovery protection.",
      roleVi:
        "Xây dựng giao diện React + Vite nối Firebase Firestore, ghép luồng sàng lọc RAG, viết lại Firestore Rules để tách và băm SHA-256 toàn bộ recovery token, rồi viết unit test kiểm tra quy tắc.",
      roleEn:
        "Built the React + Vite UI on Firebase Firestore, wired a RAG triage flow, refactored Firestore Rules to store SHA-256 recovery hashes in private docs, and wrote rule unit tests.",
      tools: ["React", "Vite", "Tailwind CSS", "Firebase Firestore", "Firestore Rules", "Node Test"],
      resultVi:
        "Đưa bản chạy thử lên du-an-tam-ly.vercel.app; chặn lỗ hổng đọc lén phiên qua recovery token thô và tự động kiểm thử quyền đọc ghi.",
      resultEn:
        "Deployed live at du-an-tam-ly.vercel.app; eliminated plaintext token exposure with SHA-256 hashes and automated Firestore rule checks.",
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
        "Tạo giao diện tương tác cử chỉ bàn tay mượt trên trình duyệt mà toàn bộ luồng camera chỉ xử lý cục bộ trên máy người dùng, không tải video lên máy chủ.",
      problemEn:
        "Run smooth hand-gesture visual interactions directly in the browser without uploading camera frames to a server.",
      roleVi:
        "Viết ứng dụng TypeScript + React dùng @mediapipe/tasks-vision theo dõi 21 khớp bàn tay theo thời gian thực và nối tọa độ sang Three.js (WebGL2) để đổi hiệu ứng hình ảnh.",
      roleEn:
        "Built a TypeScript + React app combining @mediapipe/tasks-vision hand landmark tracking with Three.js (WebGL2) shader effects.",
      tools: ["TypeScript", "React", "Vite", "MediaPipe Tasks Vision", "Three.js (WebGL2)", "Tailwind CSS"],
      resultVi:
        "Mở mã nguồn tại github.com/ognuh/VisionArcade và chạy trực tiếp trên visionarcade.vercel.app với toàn bộ bước nhận diện thực hiện trên thiết bị khách.",
      resultEn:
        "Open-sourced at github.com/ognuh/VisionArcade and live at visionarcade.vercel.app with all vision inference running client-side.",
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
      titleVi: "Định danh số quốc gia phamhung08.id.vn (Đã xác thực eKYC)",
      titleEn: "National Digital Identity phamhung08.id.vn (eKYC Verified)",
      issuer: "Trung tâm Internet Việt Nam (VNNIC) & Công ty CP Tập đoàn Tino",
      issuedDate: "2026-12",
      credentialUrl: "https://cvso.danhba.id.vn/cv/phamhung08",
      fileHash: null,
      descriptionVi:
        "Hoàn tất xác thực danh tính eKYC và kích hoạt tên miền quốc gia phamhung08.id.vn, gắn trực tiếp HTTPS và tài liệu định danh did:web.",
      descriptionEn:
        "Completed eKYC identity verification and activated national domain phamhung08.id.vn with HTTPS and W3C did:web identity document.",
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
        "Tham dự buổi hướng dẫn đăng ký tên miền quốc gia .id.vn (eKYC) và thiết kế hồ sơ năng lực số e-Portfolio 2026.",
      summaryEn:
        "Attended the VNNIC .id.vn eKYC registration workshop and e-Portfolio 2026 digital identity design guidelines.",
      evidenceUrl: null,
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-ACT-2026-01",
    },
    {
      id: "act-club-2",
      year: 2026,
      category: "Hoạt động lớp & Tự học",
      titleVi: "Sinh hoạt học thuật & Tự học Phát triển An toàn thông tin - Lớp 26T3",
      titleEn: "Academic Peer Study & Information Security Practice - Class 26T3",
      organization: "Lớp 26T3, Khoa Công nghệ số (ĐH SPKT Đà Nẵng)",
      roleVi: "Sinh viên Lớp 26T3",
      roleEn: "Student, Class 26T3",
      summaryVi:
        "Tham gia sinh hoạt tập thể lớp 26T3, tự thực hành lập trình web, quản trị mã nguồn Git và tìm hiểu bảo vệ dữ liệu trên ứng dụng web.",
      summaryEn:
        "Active student of Class 26T3, practicing web programming, Git workflows, and data protection fundamentals.",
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
        "Cách mình áp dụng băm SHA-256 và chữ ký số Ed25519 để người xem kiểm tra minh chứng trên e-Portfolio có bị sửa đổi sau khi duyệt hay không.",
      excerptEn:
        "How I apply SHA-256 hashing and Ed25519 signatures so reviewers can verify whether portfolio evidence changed after approval.",
      contentVi: `Khi bắt đầu làm e-Portfolio dự thi Bảng A, mình đặt câu hỏi: nếu dữ liệu dự án hay chứng chỉ lưu trong cơ sở dữ liệu bị chỉnh sửa sau khi đã xác thực thì làm sao người xem biết được?

1. Hạn chế của CV tĩnh
Một tệp PDF hoặc trang HTML tĩnh có thể sửa ngày tháng hay vai trò bất kỳ lúc nào mà không để lại dấu vết đối chiếu.

2. Kết hợp tên miền .id.vn với /.well-known/did.json
Tên miền phamhung08.id.vn đã xác thực danh tính chủ thể qua eKYC. Khi đặt khóa công khai Ed25519 tại đường dẫn /.well-known/did.json trên HTTPS, bất kỳ ai cũng có thể đọc đúng khóa công khai gắn với tên miền này.

3. Quy trình kiểm tra 3 bước
Mỗi bản ghi minh chứng được chuẩn hóa thành chuỗi JSON cố định rồi băm bằng SHA-256. Khi Người xác thực duyệt, hệ thống ký lên mã băm đó bằng khóa bí mật Ed25519. Lúc người xem mở trang /verify/[code], hệ thống tính lại SHA-256 hiện tại và đối chiếu chữ ký bằng khóa công khai: nếu nội dung bị sửa dù chỉ 1 ký tự, trang xác thực sẽ lập tức báo cảnh báo.`,
      contentEn: `While building my Track A e-Portfolio, I wanted a practical way for reviewers to check if an approved project or credential was modified afterward.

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
        "Thay vì chấm phần trăm kỹ năng theo cảm tính, mình đối chiếu từng miền năng lực số (bậc 5 đến 7) với các dự án thực tế đã triển khai.",
      excerptEn:
        "Instead of arbitrary skill percentages, mapping Circular 02/2025 levels (5 to 7) directly to real deployed projects.",
      contentVi: `Khi làm CV sinh viên, việc tự chấm "React 85%" hay "Security 70%" thường thiếu căn cứ đối chiếu.

Thông tư 02/2025/TT-BGDĐT chia năng lực số thành 6 miền gồm Dữ liệu và thông tin, Giao tiếp và hợp tác, Sáng tạo nội dung số, An toàn, Giải quyết vấn đề và Ứng dụng AI trên thang 8 bậc (1-2 Cơ bản, 3-4 Trung cấp, 5-6 Nâng cao, 7-8 Chuyên sâu).

Là sinh viên năm nhất K26 định hướng An toàn thông tin, mình gắn từng bậc đánh giá từ Bậc 5 đến Bậc 7 (nổi bật nhất ở miền An toàn 7/8) trực tiếp vào 3 dự án đã triển khai (e-Portfolio .id.vn, Web Tư vấn tâm lý học đường và VisionArcade) thay vì ghi phần trăm cảm tính.`,
      contentEn: `Writing "React 85%" on a student resume lacks a shared rubric.

Circular 02/2025/TT-BGDDT defines six digital domains across an 8-level scale (Data, Collaboration, Digital Creation, Safety, Problem Solving, and AI Use from Level 1 to 8).

As a first-year K26 student focusing on Information Security, I mapped levels 5 through 7 (peaking in Safety at 7/8) directly to three deployed projects (e-Portfolio .id.vn, Anonymous School Counseling Web App, and VisionArcade) so every rating points to concrete code rather than arbitrary percentages.`,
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
