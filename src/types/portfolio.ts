export type UserRole = "ADMIN" | "VERIFIER";
export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
export type EvidenceTargetType = "PROJECT" | "ACHIEVEMENT" | "ACTIVITY";
export type Locale = "vi" | "en";

export interface DigitalDomainMeta {
  code: number;
  shortLabelVi: string;
  shortLabelEn: string;
  titleVi: string;
  titleEn: string;
  componentsVi: string[];
  componentsEn: string[];
}

// 6 Digital Competency Domains per Circular 02/2025/TT-BGDDT (24/01/2025)
export const DIGITAL_DOMAINS: DigitalDomainMeta[] = [
  {
    code: 1,
    shortLabelVi: "1. Dữ liệu",
    shortLabelEn: "1. Data",
    titleVi: "Khai thác dữ liệu và thông tin",
    titleEn: "Information and data literacy",
    componentsVi: [
      "Duyệt, tìm kiếm và lọc dữ liệu, thông tin số",
      "Đánh giá độ tin cậy của dữ liệu và nguồn tin",
      "Quản lý, lưu trữ và truy xuất thông tin số",
    ],
    componentsEn: [
      "Browsing, searching, and filtering digital data",
      "Evaluating reliability of digital sources",
      "Managing and retrieving digital information",
    ],
  },
  {
    code: 2,
    shortLabelVi: "2. Giao tiếp",
    shortLabelEn: "2. Comms",
    titleVi: "Giao tiếp và hợp tác trong môi trường số",
    titleEn: "Communication and collaboration",
    componentsVi: [
      "Tương tác và chia sẻ nội dung số an toàn",
      "Hợp tác qua công cụ quản lý mã nguồn và tài liệu",
      "Quản lý danh tính số chính chủ (.id.vn)",
    ],
    componentsEn: [
      "Interacting and sharing digital content safely",
      "Collaborating via version control and shared docs",
      "Managing verified digital identity (.id.vn)",
    ],
  },
  {
    code: 3,
    shortLabelVi: "3. Sáng tạo",
    shortLabelEn: "3. Creation",
    titleVi: "Sáng tạo nội dung số",
    titleEn: "Digital content creation",
    componentsVi: [
      "Phát triển phần mềm, giao diện và tài liệu kỹ thuật",
      "Tích hợp và tái cấu trúc nội dung số",
      "Thực thi bản quyền, giấy phép mã nguồn mở và lập trình",
    ],
    componentsEn: [
      "Developing software, interfaces, and technical docs",
      "Integrating and re-elaborating digital content",
      "Respecting copyright, open-source licenses, and coding",
    ],
  },
  {
    code: 4,
    shortLabelVi: "4. An toàn",
    shortLabelEn: "4. Safety",
    titleVi: "An toàn",
    titleEn: "Safety and security",
    componentsVi: [
      "Bảo vệ thiết bị, hệ thống và ứng dụng web",
      "Bảo vệ dữ liệu cá nhân, quyền riêng tư và mật khẩu",
      "Xác thực toàn vẹn minh chứng bằng mật mã học",
    ],
    componentsEn: [
      "Protecting devices, systems, and web applications",
      "Protecting personal data, privacy, and credentials",
      "Verifying evidence integrity with cryptography",
    ],
  },
  {
    code: 5,
    shortLabelVi: "5. Giải quyết VĐ",
    shortLabelEn: "5. Problem",
    titleVi: "Giải quyết vấn đề",
    titleEn: "Problem solving",
    componentsVi: [
      "Phân tích sự cố kỹ thuật và lỗ hổng hệ thống",
      "Lựa chọn giải pháp công nghệ phù hợp bài toán thực tế",
      "Xác định khoảng trống năng lực số cần cải thiện",
    ],
    componentsEn: [
      "Troubleshooting technical incidents and vulnerabilities",
      "Selecting appropriate technology for real problems",
      "Identifying digital competency gaps to improve",
    ],
  },
  {
    code: 6,
    shortLabelVi: "6. Ứng dụng AI",
    shortLabelEn: "6. AI Use",
    titleVi: "Ứng dụng trí tuệ nhân tạo (AI)",
    titleEn: "Artificial intelligence application",
    componentsVi: [
      "Ứng dụng AI hỗ trợ phân tích log, học tập và lập trình",
      "Đánh giá, kiểm chứng kết quả do AI sinh ra",
      "Khai báo minh bạch và tuân thủ đạo đức khi dùng AI",
    ],
    componentsEn: [
      "Applying AI to assist log analysis, study, and coding",
      "Evaluating and verifying AI-generated outputs",
      "Transparent disclosure and ethical AI usage",
    ],
  },
];

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  title: string;
  role: UserRole;
}

export interface ProfileRecord {
  id: string;
  fullName: string;
  studentId: string;
  className: string;
  university: string;
  faculty: string;
  major: string;
  specialization: string;
  domainName: string;
  summaryVi: string;
  summaryEn: string;
  careerGoalVi: string;
  careerGoalEn: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  location: string;
  avatarLabel: string;
  avatarUrl: string | null;
  isPlaceholder: boolean;
}

export interface EducationRecord {
  id: string;
  school: string;
  program: string;
  period: string;
  gpaNote: string | null;
  highlightsVi: string[];
  highlightsEn: string[];
  sortOrder: number;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: string;
  domainCode: number;
  proficiency: number; // 1..8 scale per TT 02/2025/TT-BGDDT
  levelLabel: string;
  evidenceNote: string;
  evidenceRef: string | null;
  sortOrder: number;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  featured: boolean;
  period: string;
  problemVi: string;
  problemEn: string;
  roleVi: string;
  roleEn: string;
  tools: string[];
  resultVi: string;
  resultEn: string;
  repoUrl: string | null;
  demoUrl: string | null;
  evidenceUrl: string | null;
  domainCodes: number[];
  isPlaceholder: boolean;
  verifyStatus: VerificationStatus;
  verifyCode: string | null;
}

export interface AchievementRecord {
  id: string;
  titleVi: string;
  titleEn: string;
  issuer: string;
  issuedDate: string;
  credentialUrl: string | null;
  fileHash: string | null;
  descriptionVi: string;
  descriptionEn: string;
  domainCode: number;
  isPlaceholder: boolean;
  verifyStatus: VerificationStatus;
  verifyCode: string | null;
}

export interface ActivityRecord {
  id: string;
  year: number;
  category: string;
  titleVi: string;
  titleEn: string;
  organization: string;
  roleVi: string;
  roleEn: string;
  summaryVi: string;
  summaryEn: string;
  evidenceUrl: string | null;
  isPlaceholder: boolean;
  verifyStatus: VerificationStatus;
  verifyCode: string | null;
}

export interface PostRecord {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  contentVi: string;
  contentEn: string;
  tags: string[];
  publishedAt: string;
  isPlaceholder: boolean;
}

export interface VerificationRecord {
  id: string;
  verifyCode: string;
  targetType: EvidenceTargetType;
  targetId: string;
  targetTitle: string;
  status: VerificationStatus;
  payloadHash: string;
  signature: string | null;
  publicKeyId: string | null;
  verifierId: string | null;
  verifierName: string | null;
  verifierTitle: string | null;
  note: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  detail: string;
  prevHash?: string | null;
  entryHash?: string | null;
  createdAt: string;
}

export interface PortfolioSnapshot {
  profile: ProfileRecord;
  educations: EducationRecord[];
  skills: SkillRecord[];
  projects: ProjectRecord[];
  achievements: AchievementRecord[];
  activities: ActivityRecord[];
  posts: PostRecord[];
  verifications: VerificationRecord[];
  auditLogs: AuditLogRecord[];
  storageEngine: "postgresql" | "local-dev-json";
}
