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
      "Sinh viên năm nhất ngành Công nghệ thông tin (Lớp 26T3, Khóa K26), định hướng Phát triển An toàn thông tin. Tập trung xây dựng các ứng dụng web thực tế, rèn luyện tư duy bảo vệ dữ liệu người dùng và thử nghiệm thị giác máy tính chạy cục bộ trên trình duyệt.",
    summaryEn:
      "First-year Information Technology student (Class 26T3, Cohort K26) focusing on Information Security Development. Building practical web applications, practicing client-side privacy and access-control rules, and experimenting with browser-based computer vision.",
    careerGoalVi:
      "Xây dựng nền tảng vững chắc về lập trình web, mạng máy tính và bảo mật ứng dụng trong quá trình học đại học, từng bước hướng tới vai trò kỹ sư phát triển phần mềm an toàn.",
    careerGoalEn:
      "Building strong fundamentals in web development, computer networks, and application security during university, progressing toward secure software engineering.",
    email: "phamnguyenhung.dev@gmail.com",
    githubUrl: "https://github.com/ognuh",
    linkedinUrl: "https://cvso.danhba.id.vn/cv/phamhung08",
    location: "Đà Nẵng, Việt Nam",
    avatarLabel: "PNH",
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
        "Học tập các học phần nền tảng năm nhất về Công nghệ thông tin, lập trình cơ sở và hệ thống máy tính.",
        "Tự thực hành phát triển ứng dụng web (React, TypeScript, Next.js), rà soát quy tắc bảo mật dữ liệu (Firestore Rules, SHA-256) và thị giác máy tính trên trình duyệt.",
        "Tham gia Cuộc thi Thiết kế hồ sơ năng lực số e-Portfolio 2026 (Bảng A - Tự phát triển) do Khoa Công nghệ số và VNNIC tổ chức.",
      ],
      highlightsEn: [
        "Studying first-year IT fundamentals, programming basics, and computer systems.",
        "Hands-on practice in web development (React, TypeScript, Next.js), data security rules (Firestore Rules, SHA-256), and browser-based computer vision.",
        "Participating in e-Portfolio 2026 (Track A) organized by Faculty of Digital Technology (UTE) and VNNIC.",
      ],
      sortOrder: 1,
    },
  ];

  const skills: SkillRecord[] = [
    {
      id: "skill-d1",
      name: "Khai thác tài liệu kỹ thuật, tổ chức dữ liệu phiên và kiểm thử quy tắc truy cập",
      category: "Dữ liệu & Kiểm thử",
      domainCode: 1,
      proficiency: 3,
      levelLabel: "Bậc 3 (Trung cấp)",
      evidenceNote:
        "Thiết kế cấu trúc dữ liệu Firestore ẩn danh và viết bài kiểm thử cho quy tắc truy cập trong dự án Tư vấn tâm lý học đường.",
      evidenceRef: "tu-van-tam-ly-hoc-duong",
      sortOrder: 1,
    },
    {
      id: "skill-d2",
      name: "Quản trị danh tính số (.id.vn, did:web) và quản lý mã nguồn trên GitHub",
      category: "Định danh & Hợp tác",
      domainCode: 2,
      proficiency: 4,
      levelLabel: "Bậc 4 (Trung cấp)",
      evidenceNote:
        "Hoàn tất eKYC tên miền phamhung08.id.vn, cấu hình DNS/HTTPS trên Vercel và quản lý mã nguồn các dự án qua GitHub.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 2,
    },
    {
      id: "skill-d3",
      name: "Phát triển ứng dụng Web (React, TypeScript, Next.js, Tailwind CSS)",
      category: "Phát triển Web",
      domainCode: 3,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Trực tiếp triển khai 03 sản phẩm web chạy thực tế: e-Portfolio phamhung08.id.vn, Web Tư vấn tâm lý học đường và VisionArcade.",
      evidenceRef: "eportfolio-verifiable-identity",
      sortOrder: 3,
    },
    {
      id: "skill-d4",
      name: "Bảo mật cơ bản cho ứng dụng web (Firestore Rules, SHA-256, Ed25519, HttpOnly Cookie)",
      category: "An toàn thông tin",
      domainCode: 4,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Rà soát và vá lỗi lộ recovery token bằng mã băm SHA-256 trong dự án Tư vấn tâm lý; áp dụng băm mật khẩu bcrypt và ký số Ed25519 trên e-Portfolio.",
      evidenceRef: "tu-van-tam-ly-hoc-duong",
      sortOrder: 4,
    },
    {
      id: "skill-d5",
      name: "Xử lý bài toán thời gian thực trên trình duyệt và gỡ lỗi triển khai hệ thống",
      category: "Giải quyết vấn đề",
      domainCode: 5,
      proficiency: 6,
      levelLabel: "Bậc 6 (Nâng cao)",
      evidenceNote:
        "Tối ưu luồng nhận diện cử chỉ trên WebGL2 trong VisionArcade và thiết lập môi trường triển khai Vercel / Docker cho e-Portfolio.",
      evidenceRef: "vision-arcade",
      sortOrder: 5,
    },
    {
      id: "skill-d6",
      name: "Ứng dụng Thị giác máy tính (MediaPipe), luồng tra cứu RAG và tích hợp AI vào sản phẩm",
      category: "Ứng dụng AI & CV",
      domainCode: 6,
      proficiency: 7,
      levelLabel: "Bậc 7 (Chuyên sâu)",
      evidenceNote:
        "Tích hợp mô hình nhận diện bàn tay @mediapipe/tasks-vision chạy trực tiếp trên trình duyệt trong VisionArcade, luồng sàng lọc RAG trong dự án Tâm lý và ứng dụng AI tăng tốc phát triển phần mềm có kiểm chứng.",
      evidenceRef: "vision-arcade",
      sortOrder: 6,
    },
  ];

  const projects: ProjectRecord[] = [
    {
      id: "proj-eportfolio-1",
      slug: "eportfolio-verifiable-identity",
      titleVi: "Hệ thống e-Portfolio Định danh số có Chứng thực Mật mã (.id.vn + Ed25519)",
      titleEn: "Cryptographically Verifiable e-Portfolio System (.id.vn + Ed25519)",
      featured: true,
      period: "12/2026 - Nay",
      problemVi:
        "Hồ sơ năng lực cá nhân dạng PDF hoặc trang tĩnh khó giúp người xem kiểm chứng tính nguyên vẹn của dự án và minh chứng sau khi công bố.",
      problemEn:
        "Static resumes and web pages offer no simple way for reviewers to confirm whether listed projects or evidence were altered after publication.",
      roleVi:
        "Xây dựng ứng dụng web Full-stack với phân quyền 3 vai trò (Khách, Quản trị, Người xác thực), công bố khóa công khai theo chuẩn did:web và kiểm tra toàn vẹn minh chứng bằng SHA-256 + Ed25519.",
      roleEn:
        "Built a full-stack web app with 3-role RBAC (Guest, Admin, Verifier), published a did:web public key document, and implemented SHA-256 + Ed25519 evidence verification.",
      tools: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Node Crypto (Ed25519)", "Docker"],
      resultVi:
        "Vận hành trực tiếp trên tên miền quốc gia https://phamhung08.id.vn (HTTPS), cung cấp trang xuất CV PDF 3 mẫu, tài liệu /.well-known/did.json và cổng kiểm tra /verify có mã QR.",
      resultEn:
        "Deployed live at https://phamhung08.id.vn with HTTPS, 3 printable CV templates, /.well-known/did.json, and a public QR /verify portal.",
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
      titleVi: "Kênh Tư vấn Tâm lý Học đường Ẩn danh (Web & Bảo mật Phiên Firestore)",
      titleEn: "Anonymous School Counseling Web App (React & Firestore Security)",
      featured: false,
      period: "11/2026 - 12/2026",
      problemVi:
        "Học sinh cần một kênh chia sẻ tâm lý học đường ẩn danh, có phân loại mức độ rủi ro ban đầu và đảm bảo phiên trao đổi không bị lộ thông tin hay chiếm quyền trái phép.",
      problemEn:
        "Students need an anonymous school counseling channel with initial risk screening and strict session privacy protection against unauthorized takeover.",
      roleVi:
        "Phát triển giao diện web React + Vite kết nối Firebase Firestore, xây dựng luồng sàng lọc/tra cứu RAG cơ bản, thực hiện rà soát bảo mật Firestore Rules (chuyển recovery token sang lưu hash SHA-256 trong tài liệu riêng) và viết unit test kiểm tra quy tắc truy cập.",
      roleEn:
        "Developed the React + Vite frontend on Firebase Firestore, built risk-screening and RAG support flows, audited Firestore Rules (migrating recovery tokens to SHA-256 hashes in private documents), and added rule unit tests.",
      tools: ["React", "Vite", "Tailwind CSS", "Firebase Firestore", "Firestore Rules", "Node Test"],
      resultVi:
        "Triển khai bản web chạy trực tiếp tại du-an-tam-ly.vercel.app; khắc phục lỗi chiếm phiên bằng SHA-256 recovery hash và tự động hóa kiểm thử luồng rủi ro cùng quy tắc Firestore.",
      resultEn:
        "Deployed live at du-an-tam-ly.vercel.app; patched session takeover risk using SHA-256 recovery hashes and automated risk-flow and Firestore rule tests.",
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
      titleVi: "VisionArcade: Nhận diện Cử chỉ Bàn tay & Đồ họa Thời gian thực (MediaPipe + WebGL2)",
      titleEn: "VisionArcade: Real-Time Hand Gesture Vision & WebGL2 Visual Effects",
      featured: false,
      period: "11/2026",
      problemVi:
        "Xây dựng trải nghiệm thị giác máy tính tương tác bằng cử chỉ bàn tay trực tiếp trên trình duyệt với tốc độ mượt mà, đồng thời xử lý toàn bộ hình ảnh camera cục bộ trên máy người dùng để giữ quyền riêng tư.",
      problemEn:
        "Build a smooth real-time hand-gesture computer vision experience in the browser while keeping all camera frames processed locally on-device for privacy.",
      roleVi:
        "Lập trình ứng dụng TypeScript + React tích hợp @mediapipe/tasks-vision nhận diện khớp bàn tay theo thời gian thực và kết hợp Three.js (WebGL2) để điều khiển hiệu ứng lăng kính, ảnh nhiệt và VFX.",
      roleEn:
        "Built a TypeScript + React web app integrating @mediapipe/tasks-vision for real-time hand landmark tracking with Three.js (WebGL2) prism, thermal, and VFX shaders.",
      tools: ["TypeScript", "React", "Vite", "MediaPipe Tasks Vision", "Three.js (WebGL2)", "Tailwind CSS"],
      resultVi:
        "Công khai mã nguồn trên GitHub và triển khai trực tiếp tại visionarcade.vercel.app, cho phép tương tác cử chỉ thời gian thực ngay trên trình duyệt không cần gửi dữ liệu camera về máy chủ.",
      resultEn:
        "Published open-source on GitHub and deployed live at visionarcade.vercel.app, running client-side gesture tracking without uploading camera frames to any server.",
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
        "Thay vì chấm phần trăm kỹ năng theo cảm tính, mình đối chiếu từng miền năng lực số (bậc 3 đến 7) với các dự án thực tế đã triển khai.",
      excerptEn:
        "Instead of arbitrary skill percentages, mapping Circular 02/2025 levels (3 to 7) directly to real deployed projects.",
      contentVi: `Khi làm CV sinh viên, việc tự chấm "React 85%" hay "Security 70%" thường thiếu căn cứ rõ ràng.

Thông tư 02/2025/TT-BGDĐT đưa ra Khung năng lực số gồm 6 miền và thang 8 bậc (1-2 Cơ bản, 3-4 Trung cấp, 5-6 Nâng cao, 7-8 Chuyên sâu):
- Miền 1: Khai thác dữ liệu và thông tin
- Miền 2: Giao tiếp và hợp tác trong môi trường số
- Miền 3: Sáng tạo nội dung số
- Miền 4: An toàn
- Miền 5: Giải quyết vấn đề
- Miền 6: Ứng dụng trí tuệ nhân tạo (AI)

Là sinh viên năm nhất K26, mình tự đánh giá năng lực theo từng miền từ Bậc 3 đến Bậc 7 dựa trên kết quả sản phẩm thực tế (nổi bật ở nhóm Ứng dụng AI, Sáng tạo nội dung số, Giải quyết vấn đề và An toàn), gắn trực tiếp với 3 dự án đã làm (e-Portfolio .id.vn, Web Tư vấn tâm lý học đường và VisionArcade) để tiếp tục hoàn thiện trong các học kỳ tới.`,
      contentEn: `Writing "React 85%" on a student resume lacks a shared rubric.

Circular 02/2025/TT-BGDDT defines 6 digital competency domains across an 8-level scale (1-2 Foundation, 3-4 Intermediate, 5-6 Advanced, 7-8 Specialized):
- Domain 1: Information and data literacy
- Domain 2: Communication and collaboration
- Domain 3: Digital content creation
- Domain 4: Safety and security
- Domain 5: Problem solving
- Domain 6: Artificial intelligence application

As a first-year K26 student, I mapped my competency across Level 3 to Level 7 based on delivered projects (strongest in AI Application, Digital Content Creation, Problem Solving, and Security), linking each domain to my three real web projects (e-Portfolio .id.vn, Anonymous School Counseling Web App, and VisionArcade).`,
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

  const auditLogs: AuditLogRecord[] = [
    {
      id: "audit-1",
      actorId: users[0].id,
      actorName: users[0].fullName,
      actorRole: "ADMIN",
      action: "SEED_INITIALIZED",
      target: "Hệ thống e-Portfolio 2026",
      detail: "Khởi tạo dữ liệu hồ sơ M1-M7 và cấu hình tài liệu định danh did:web.",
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
