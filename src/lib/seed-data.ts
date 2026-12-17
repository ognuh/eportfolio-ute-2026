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
  computeCanonicalHash,
  signDigestEd25519,
} from "@/lib/crypto";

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
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@phamhung.id.vn";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@UTE2026!";
  const verifierEmail = process.env.SEED_VERIFIER_EMAIL || "verifier@ute.udn.vn";
  const verifierPassword = process.env.SEED_VERIFIER_PASSWORD || "Verifier@UTE2026!";
  const domainName = process.env.NEXT_PUBLIC_DOMAIN_NAME || "phamhung.id.vn";

  const users: UserRecord[] = [
    {
      id: "user-admin-1",
      email: adminEmail,
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      fullName: "Phạm Hưng",
      title: "Chủ hồ sơ e-Portfolio (Admin)",
      role: "ADMIN",
    },
    {
      id: "user-verifier-1",
      email: verifierEmail,
      passwordHash: bcrypt.hashSync(verifierPassword, 10),
      fullName: "Giảng viên Xác thực UTE (Tài khoản test BGK)",
      title: "Người xác thực minh chứng (Verifier)",
      role: "VERIFIER",
    },
  ];

  const profile: ProfileRecord = {
    id: "primary",
    fullName: "Phạm Hưng",
    studentId: "[Cập nhật MSSV thật trong Admin]",
    className: "CNTT_Khóa 26_2",
    university: "Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng",
    faculty: "Khoa Công nghệ số",
    major: "Công nghệ thông tin",
    specialization: "Định hướng An toàn thông tin (Information Security)",
    domainName,
    summaryVi:
      "Sinh viên ngành Công nghệ thông tin định hướng An toàn thông tin. Tập trung vào bảo mật ứng dụng web, mật mã học ứng dụng cho định danh số, và xây dựng hệ thống phần mềm an toàn từ thiết kế.",
    summaryEn:
      "Information Technology undergraduate focused on Information Security. Concentrating on web application security, applied cryptography for digital identity, and secure-by-design software engineering.",
    careerGoalVi:
      "Mục tiêu thực tập tốt nghiệp học kỳ 226 ở vị trí Security Engineer Intern hoặc AppSec Analyst, sau đó phát triển theo hướng kiểm thử xâm nhập web và kiến trúc định danh số.",
    careerGoalEn:
      "Targeting a Semester 226 graduation internship as a Security Engineer Intern or AppSec Analyst, advancing toward web security assessment and digital identity architecture.",
    email: "lienhe@phamhung.id.vn",
    githubUrl: "https://github.com/phamhung-sec",
    linkedinUrl: "https://linkedin.com/in/phamhung-ute",
    location: "Đà Nẵng, Việt Nam",
    avatarLabel: "PH",
    isPlaceholder: true,
  };

  const educations: EducationRecord[] = [
    {
      id: "edu-ute-1",
      school: "Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng",
      program: "Kỹ sư Công nghệ thông tin (Lớp CNTT_Khóa 26_2)",
      period: "2022 - 2027 (Dự kiến)",
      gpaNote: "Đang chuẩn bị học phần Thực tập tốt nghiệp HK 226",
      highlightsVi: [
        "Các học phần trọng tâm: An toàn thông tin, Mạng máy tính, Công nghệ Web, Hệ quản trị Cơ sở dữ liệu.",
        "Tham gia Workshop và cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio 2026 do Khoa Công nghệ số và VNNIC phối hợp tổ chức.",
        "[Mẫu khởi tạo] Bổ sung tên đồ án môn học thật của bạn tại trang Quản trị trước Vòng 2.",
      ],
      highlightsEn: [
        "Core coursework: Information Security, Computer Networks, Web Engineering, Database Management Systems.",
        "Participating in e-Portfolio 2026 organized by Faculty of Digital Technology (UTE) and VNNIC.",
        "[Initial sample] Replace with your verified course projects in Admin before Round 2.",
      ],
      sortOrder: 1,
    },
  ];

  const skills: SkillRecord[] = [
    {
      id: "skill-d1",
      name: "Phân tích log hệ thống và tìm kiếm lỗ hổng (OSINT / CVE)",
      category: "An toàn thông tin",
      domainCode: 1,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote: "Tra cứu, lọc dữ liệu CVE và phân tích access log trên lab kiểm thử web.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 1,
    },
    {
      id: "skill-d2",
      name: "Quản trị danh tính số (.id.vn, did:web) và làm việc nhóm Git",
      category: "Định danh & Hợp tác",
      domainCode: 2,
      proficiency: 7,
      levelLabel: "Bậc 7 (Chuyên sâu)",
      evidenceNote: "Cấu hình tên miền quốc gia .id.vn, HTTPS, tài liệu DID công khai và quy trình Git tag/branch.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 2,
    },
    {
      id: "skill-d3",
      name: "Phát triển ứng dụng Web Full-stack (Next.js, TypeScript, PostgreSQL)",
      category: "Lập trình & Hệ thống",
      domainCode: 3,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote: "Xây dựng ứng dụng có cơ sở dữ liệu quan hệ, phân quyền RBAC và container hóa Docker.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 3,
    },
    {
      id: "skill-d4",
      name: "Bảo mật ứng dụng Web (OWASP Top 10) và Chữ ký số Ed25519 / SHA-256",
      category: "An toàn thông tin",
      domainCode: 4,
      proficiency: 7,
      levelLabel: "Bậc 7 (Chuyên sâu)",
      evidenceNote: "Triển khai băm mật khẩu bcrypt, cookie HttpOnly, chữ ký số Ed25519 và kiểm tra chống làm giả minh chứng.",
      evidenceRef: "web-security-audit-lab",
      sortOrder: 4,
    },
    {
      id: "skill-d5",
      name: "Kiểm thử xâm nhập cơ bản và chẩn đoán sự cố mạng",
      category: "Giải quyết sự cố",
      domainCode: 5,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote: "Tái hiện và vá lỗi cấu hình header bảo mật, kiểm soát truy cập hỏng (IDOR) trong môi trường thực hành.",
      evidenceRef: "web-security-audit-lab",
      sortOrder: 5,
    },
    {
      id: "skill-d6",
      name: "Ứng dụng AI kiểm tra mã nguồn và tóm tắt tài liệu bảo mật có kiểm chứng",
      category: "Ứng dụng AI có trách nhiệm",
      domainCode: 6,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote: "Sử dụng công cụ AI hỗ trợ rà soát mã và thiết kế, luôn kiểm chứng đầu ra và khai báo minh bạch trong Cam kết.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 6,
    },
  ];

  const projects: ProjectRecord[] = [
    {
      id: "proj-eportfolio-1",
      slug: "eportfolio-verifiable-identity",
      titleVi: "Hệ thống e-Portfolio Định danh số có Chứng thực Mật mã (did:web + Ed25519)",
      titleEn: "Cryptographically Verifiable e-Portfolio System (did:web + Ed25519)",
      featured: true,
      period: "12/2026 - 01/2027",
      problemVi:
        "Hồ sơ năng lực cá nhân dạng PDF hoặc trang web tĩnh rất khó để nhà tuyển dụng kiểm chứng tính trung thực của dự án và chứng chỉ, dễ bị chỉnh sửa sau khi công bố.",
      problemEn:
        "Traditional PDF resumes and static portfolios offer no reliable way for recruiters to verify whether projects or certificates were altered after publication.",
      roleVi:
        "Thiết kế kiến trúc Full-stack, xây dựng mô hình phân quyền 3 vai trò (Khách, Quản trị, Người xác thực), triển khai cơ chế băm SHA-256 và ký số Ed25519 gắn trực tiếp với tên miền .id.vn.",
      roleEn:
        "Full-stack architect: designed 3-role RBAC (Guest, Admin, Verifier), implemented SHA-256 canonical hashing and Ed25519 signing anchored to the .id.vn domain.",
      tools: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Node Crypto (Ed25519)", "Docker"],
      resultVi:
        "Cung cấp tài liệu định danh /.well-known/did.json chuẩn W3C, trang kiểm tra toàn vẹn /verify có mã QR và phát hiện ngay lập tức khi dữ liệu minh chứng bị chỉnh sửa.",
      resultEn:
        "Publishes a W3C /.well-known/did.json identity document, a public /verify portal with QR codes, and immediate tamper detection if evidence records change.",
      repoUrl: "https://github.com/phamhung-sec/eportfolio-ute-2026",
      demoUrl: `https://${domainName}`,
      evidenceUrl: `https://${domainName}/.well-known/did.json`,
      domainCodes: [2, 3, 4, 6],
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-PRJ-2026-01",
    },
    {
      id: "proj-sec-lab-2",
      slug: "web-security-audit-lab",
      titleVi: "[Mẫu khởi tạo] Bộ bài thực hành rà soát OWASP Top 10 và cấu hình phòng thủ HTTP",
      titleEn: "[Initial sample] OWASP Top 10 Audit Lab and HTTP Security Hardening",
      featured: false,
      period: "09/2026 - 11/2026",
      problemVi:
        "Các ứng dụng web sinh viên thường bỏ sót cơ chế chống XSS, IDOR và thiếu cấu hình security headers khi đưa lên môi trường công khai.",
      problemEn:
        "Student web applications frequently miss XSS and IDOR protections and deploy without baseline HTTP security headers.",
      roleVi:
        "Thực hiện kiểm tra mã nguồn, tái hiện lỗ hổng trong môi trường lab cô lập và viết tài liệu hướng dẫn khắc phục cho từng nhóm lỗi.",
      roleEn:
        "Audited source code, reproduced vulnerabilities in an isolated lab environment, and documented remediation checklists per vulnerability class.",
      tools: ["OWASP ZAP", "Burp Suite Community", "Next.js Headers", "Docker"],
      resultVi:
        "Hoàn thiện bộ checklist kiểm tra bảo mật 12 điểm áp dụng trực tiếp vào dự án e-Portfolio 2026. [Thay bằng dự án thật của bạn trước Vòng 2]",
      resultEn:
        "Produced a 12-point security verification checklist directly applied to this e-Portfolio. [Replace with your own project before Round 2]",
      repoUrl: "https://github.com/phamhung-sec",
      demoUrl: null,
      evidenceUrl: "https://owasp.org/www-project-top-ten/",
      domainCodes: [1, 4, 5],
      isPlaceholder: true,
      verifyStatus: "PENDING",
      verifyCode: "UTE-PRJ-2026-02",
    },
  ];

  const achievements: AchievementRecord[] = [
    {
      id: "ach-domain-1",
      titleVi: "Định danh số quốc gia .id.vn (Chờ hoàn tất eKYC tại Workshop 17/12/2026)",
      titleEn: "National Digital Identity .id.vn (Pending eKYC completion at 17/12/2026 Workshop)",
      issuer: "Trung tâm Internet Việt Nam (VNNIC) & Khoa Công nghệ số UTE",
      issuedDate: "2026-12",
      credentialUrl: "https://id.vn/",
      fileHash: null,
      descriptionVi:
        "Tham gia chương trình phổ cập tên miền quốc gia .id.vn cho sinh viên UTE, gắn trực tiếp HTTPS và tài liệu định danh did:web.",
      descriptionEn:
        "Participating in the VNNIC national .id.vn identity program for UTE students, configured with HTTPS and did:web.",
      domainCode: 2,
      isPlaceholder: true,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-CRT-2026-01",
    },
    {
      id: "ach-sec-2",
      titleVi: "[Mẫu khởi tạo] Chứng chỉ An toàn thông tin / Thành tích học tập",
      titleEn: "[Initial sample] Information Security Certificate / Academic Award",
      issuer: "[Cập nhật đơn vị cấp chứng chỉ thật trong Admin]",
      issuedDate: "2026-10",
      credentialUrl: null,
      fileHash: null,
      descriptionVi:
        "Mục mẫu để minh họa luồng Người xác thực (Verifier) duyệt chứng chỉ, sinh mã QR và đối chiếu SHA-256. Vui lòng cập nhật chứng chỉ thật kèm link xác minh chính thức trước Vòng 2.",
      descriptionEn:
        "Sample entry demonstrating the Verifier approval workflow, QR generation, and SHA-256 matching. Replace with your real certificate and official verification URL before Round 2.",
      domainCode: 4,
      isPlaceholder: true,
      verifyStatus: "PENDING",
      verifyCode: "UTE-CRT-2026-02",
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
        "Tham dự buổi hướng dẫn đăng ký tên miền quốc gia .id.vn (eKYC) và thiết kế hồ sơ năng lực số phục vụ học phần Thực tập tốt nghiệp HK 226.",
      summaryEn:
        "Attended the VNNIC .id.vn eKYC registration workshop and digital portfolio guidelines for Semester 226 graduation internship.",
      evidenceUrl: null,
      isPlaceholder: false,
      verifyStatus: "VERIFIED",
      verifyCode: "UTE-ACT-2026-01",
    },
    {
      id: "act-club-2",
      year: 2026,
      category: "Hoạt động Đoàn - Hội / CLB",
      titleVi: "[Mẫu khởi tạo] Hoạt động CLB học thuật / Tình nguyện / Việc làm thêm",
      titleEn: "[Initial sample] Student Club / Volunteering / Part-time Experience",
      organization: "Lớp CNTT_Khóa 26_2, Trường ĐH Sư phạm Kỹ thuật Đà Nẵng",
      roleVi: "Thành viên [Cập nhật vai trò thật tại trang Quản trị]",
      roleEn: "Member [Update with your real role in Admin]",
      summaryVi:
        "Mục khung M6 theo thể lệ. Bạn có thể thêm thực tập, việc làm thêm, hoạt động CLB hoặc Đoàn - Hội thật của mình qua trang /admin.",
      summaryEn:
        "M6 structural placeholder. Add your real internship, part-time work, club, or student union activities via /admin.",
      evidenceUrl: null,
      isPlaceholder: true,
      verifyStatus: "UNVERIFIED",
      verifyCode: null,
    },
  ];

  const posts: PostRecord[] = [
    {
      id: "post-did-web-1",
      slug: "vi-sao-dung-did-web-va-ed25519-cho-eportfolio",
      titleVi: "Vì sao mình dùng did:web và Ed25519 để chứng thực minh chứng trên tên miền .id.vn",
      titleEn: "Why I use did:web and Ed25519 to verify evidence on a .id.vn domain",
      excerptVi:
        "Phân tích bài toán chống làm giả chứng chỉ trong hồ sơ sinh viên và cách biến tên miền .id.vn thành gốc tin cậy mật mã học mà không cần hạ tầng blockchain phức tạp.",
      excerptEn:
        "Analyzing evidence tampering in student portfolios and how a .id.vn domain serves as a cryptographic trust anchor without blockchain overhead.",
      contentVi: `Khi nộp hồ sơ thực tập ngành An toàn thông tin, vấn đề không chỉ là liệt kê bạn đã làm gì, mà là làm sao để người đọc kiểm chứng được những gì bạn viết.

1. Hạn chế của CV tĩnh và portfolio truyền thống
Một file PDF hoặc trang HTML tĩnh rất dễ bị sửa lại ngày tháng, vai trò hoặc ảnh chụp chứng chỉ. Nhà tuyển dụng phải tốn công liên hệ lại trường hoặc đơn vị cấp để đối chiếu.

2. Tên miền .id.vn kết hợp chuẩn did:web
Tên miền quốc gia .id.vn đã được xác thực danh tính chủ thể qua eKYC. Khi công bố khóa công khai Ed25519 tại đường dẫn /.well-known/did.json trên HTTPS, tên miền này trở thành một định danh phi tập trung (did:web).

3. Quy trình băm SHA-256 và ký số Ed25519
Mỗi minh chứng (dự án, chứng chỉ, hoạt động) được chuẩn hóa dữ liệu thành JSON theo thứ tự khóa cố định, băm bằng SHA-256, rồi Người xác thực (Verifier) ký số bằng khóa bí mật Ed25519. Khi ai đó quét mã QR để mở trang /verify/[code], hệ thống tính lại hash của dữ liệu hiện tại trong cơ sở dữ liệu và kiểm tra chữ ký. Nếu bất kỳ ký tự nào bị sửa sau khi duyệt, hệ thống lập tức phát cảnh báo bị thay đổi.`,
      contentEn: `When applying for an Information Security internship, listing achievements is only half the task. The harder question is how a reviewer can verify what is written.

1. Limits of static resumes
A static PDF or HTML page can be edited at any time without leaving a trace. Recruiters have to contact issuers manually to confirm authenticity.

2. Combining .id.vn with did:web
A national .id.vn domain is eKYC-verified to the individual. Publishing an Ed25519 public key at /.well-known/did.json over HTTPS turns that domain into a verifiable did:web anchor.

3. Canonical SHA-256 hashing and Ed25519 signing
Each evidence item is canonicalized into deterministic JSON, hashed with SHA-256, and signed by a Verifier with Ed25519. On /verify/[code], the system recomputes the live record hash and checks the signature. Any post-approval edit immediately triggers a tampered warning.`,
      tags: ["An toàn thông tin", "did:web", "Ed25519", ".id.vn"],
      publishedAt: "2026-12-17",
      isPlaceholder: false,
    },
    {
      id: "post-tt02-2",
      slug: "ap-dung-6-mien-nang-luc-so-thong-tu-02-2025",
      titleVi: "Áp dụng 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT) vào hồ sơ sinh viên CNTT",
      titleEn: "Mapping the 6 digital competency domains (Circular 02/2025) to an IT student portfolio",
      excerptVi:
        "Cách gắn từng dự án và kỹ năng An toàn thông tin vào 6 miền năng lực số thay vì tự đánh giá phần trăm cảm tính.",
      excerptEn:
        "Linking concrete security projects and skills to the 6 national digital competency domains instead of arbitrary percentage bars.",
      contentVi: `Nhiều hồ sơ kỹ thuật thường tự chấm kỹ năng kiểu "Python 85%" hay "Networking 70%" mà không có thước đo chung.

Thông tư 02/2025/TT-BGDĐT (ban hành ngày 24/01/2025) đưa ra Khung năng lực số cho người học gồm 6 miền năng lực và 4 trình độ tương ứng 8 bậc:
- Miền 1: Khai thác dữ liệu và thông tin
- Miền 2: Giao tiếp và hợp tác trong môi trường số
- Miền 3: Sáng tạo nội dung số
- Miền 4: An toàn
- Miền 5: Giải quyết vấn đề
- Miền 6: Ứng dụng trí tuệ nhân tạo (AI)

Trong e-Portfolio này, mỗi điểm số trên biểu đồ Radar đều đi kèm bậc năng lực cụ thể (1 đến 8) và đường dẫn trực tiếp tới dự án hoặc chứng chỉ minh chứng.`,
      contentEn: `Many technical portfolios display arbitrary skill bars like "85% Python" without a shared rubric.

Circular 02/2025/TT-BGDDT defines 6 digital competency domains across 8 proficiency levels:
- Domain 1: Information and data literacy
- Domain 2: Communication and collaboration
- Domain 3: Digital content creation
- Domain 4: Safety and security
- Domain 5: Problem solving
- Domain 6: Artificial intelligence application

In this e-Portfolio, each domain score maps to the 1-8 scale and links directly to verifiable projects or certificates.`,
      tags: ["Thông tư 02/2025", "Năng lực số", "e-Portfolio"],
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

  const ach1Hash = computeCanonicalHash(canonicalPayloadForAchievement(achievements[0]));
  const ach1Sig = signDigestEd25519(
    ach1Hash,
    achievements[0].verifyCode!,
    verifier.fullName,
    verifiedAtIso
  );

  const ach2Hash = computeCanonicalHash(canonicalPayloadForAchievement(achievements[1]));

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
      note: "Đang chờ Người xác thực (Verifier) kiểm tra và ký xác nhận.",
      verifiedAt: null,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-3",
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
      note: "Xác nhận mẫu khởi tạo định danh .id.vn, sẽ đối chiếu lại sau khi hoàn tất eKYC.",
      verifiedAt: verifiedAtIso,
      createdAt: verifiedAtIso,
      updatedAt: verifiedAtIso,
    },
    {
      id: "ver-4",
      verifyCode: achievements[1].verifyCode!,
      targetType: "ACHIEVEMENT",
      targetId: achievements[1].id,
      targetTitle: achievements[1].titleVi,
      status: "PENDING",
      payloadHash: ach2Hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Mục mẫu đang chờ duyệt để BGK thử nghiệm luồng ký xác thực Ed25519.",
      verifiedAt: null,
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

  const auditLogs: AuditLogRecord[] = [
    {
      id: "audit-1",
      actorId: users[0].id,
      actorName: users[0].fullName,
      actorRole: "ADMIN",
      action: "SEED_INITIALIZED",
      target: "Hệ thống e-Portfolio 2026",
      detail: "Khởi tạo cấu trúc dữ liệu M1-M7 và tài liệu định danh did:web cho Vòng 1.",
      createdAt: verifiedAtIso,
    },
    {
      id: "audit-2",
      actorId: verifier.id,
      actorName: verifier.fullName,
      actorRole: "VERIFIER",
      action: "EVIDENCE_SIGNED",
      target: "UTE-PRJ-2026-01",
      detail: `Ký xác thực Ed25519 cho dự án với SHA-256 ${proj1Hash.slice(0, 12)}...`,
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
