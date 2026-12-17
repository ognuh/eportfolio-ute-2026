"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type {
  AchievementRecord,
  ActivityRecord,
  EducationRecord,
  PortfolioSnapshot,
  PostRecord,
  ProjectRecord,
  SkillRecord,
} from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import { CandidateAvatar } from "@/components/CandidateAvatar";

type AdminTab = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "AUDIT";

const LEVEL_LABELS: Record<number, string> = {
  1: "Bậc 1 (Cơ bản)",
  2: "Bậc 2 (Cơ bản)",
  3: "Bậc 3 (Trung cấp)",
  4: "Bậc 4 (Trung cấp)",
  5: "Bậc 5 (Nâng cao)",
  6: "Bậc 6 (Nâng cao)",
  7: "Bậc 7 (Chuyên sâu)",
  8: "Bậc 8 (Chuyên sâu)",
};

export function AdminClient({ initialSnapshot }: { initialSnapshot: PortfolioSnapshot }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot);
  const [tab, setTab] = useState<AdminTab>("M4");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [busy, setBusy] = useState(false);

  // M1 form state
  const [profileForm, setProfileForm] = useState(initialSnapshot.profile);

  // M2 form state
  const [eduEditId, setEduEditId] = useState<string | null>(null);
  const [eduSchool, setEduSchool] = useState("");
  const [eduProgram, setEduProgram] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduGpaNote, setEduGpaNote] = useState("");
  const [eduHighlight, setEduHighlight] = useState("");

  // M3 form state
  const [skillEditId, setSkillEditId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("An toàn thông tin");
  const [skillDomain, setSkillDomain] = useState(4);
  const [skillLevel, setSkillLevel] = useState(6);
  const [skillEvidence, setSkillEvidence] = useState("");

  // M4 form state
  const [projEditId, setProjEditId] = useState<string | null>(null);
  const [projSlug, setProjSlug] = useState("");
  const [projFeatured, setProjFeatured] = useState(false);
  const [projTitleVi, setProjTitleVi] = useState("");
  const [projPeriod, setProjPeriod] = useState("12/2026 - 01/2027");
  const [projProblemVi, setProjProblemVi] = useState("");
  const [projRoleVi, setProjRoleVi] = useState("");
  const [projTools, setProjTools] = useState("Next.js, PostgreSQL, Docker");
  const [projResultVi, setProjResultVi] = useState("");
  const [projRepoUrl, setProjRepoUrl] = useState("");
  const [projDemoUrl, setProjDemoUrl] = useState("");
  const [projEvidenceUrl, setProjEvidenceUrl] = useState("");
  const [projDomainCodes, setProjDomainCodes] = useState("3, 4");
  const [projRequestVerify, setProjRequestVerify] = useState(true);

  // M5 form state
  const [achEditId, setAchEditId] = useState<string | null>(null);
  const [achTitleVi, setAchTitleVi] = useState("");
  const [achIssuer, setAchIssuer] = useState("");
  const [achDate, setAchDate] = useState("2026-12");
  const [achUrl, setAchUrl] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achDomainCode, setAchDomainCode] = useState(4);
  const [achRequestVerify, setAchRequestVerify] = useState(true);

  // M6 form state
  const [actEditId, setActEditId] = useState<string | null>(null);
  const [actYear, setActYear] = useState(2026);
  const [actCategory, setActCategory] = useState("Học thuật");
  const [actTitle, setActTitle] = useState("");
  const [actOrg, setActOrg] = useState("");
  const [actRole, setActRole] = useState("");
  const [actSummary, setActSummary] = useState("");
  const [actRequestVerify, setActRequestVerify] = useState(true);

  // M7 form state
  const [postEditId, setPostEditId] = useState<string | null>(null);
  const [postSlug, setPostSlug] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postTags, setPostTags] = useState("An toàn thông tin, e-Portfolio");

  const clearEduForm = () => {
    setEduEditId(null);
    setEduSchool("");
    setEduProgram("");
    setEduPeriod("");
    setEduGpaNote("");
    setEduHighlight("");
  };

  const clearSkillForm = () => {
    setSkillEditId(null);
    setSkillName("");
    setSkillCategory("An toàn thông tin");
    setSkillDomain(4);
    setSkillLevel(6);
    setSkillEvidence("");
  };

  const clearProjectForm = () => {
    setProjEditId(null);
    setProjSlug("");
    setProjFeatured(false);
    setProjTitleVi("");
    setProjPeriod("12/2026 - 01/2027");
    setProjProblemVi("");
    setProjRoleVi("");
    setProjTools("Next.js, PostgreSQL, Docker");
    setProjResultVi("");
    setProjRepoUrl("");
    setProjDemoUrl("");
    setProjEvidenceUrl("");
    setProjDomainCodes("3, 4");
    setProjRequestVerify(true);
  };

  const clearAchForm = () => {
    setAchEditId(null);
    setAchTitleVi("");
    setAchIssuer("");
    setAchDate("2026-12");
    setAchUrl("");
    setAchDesc("");
    setAchDomainCode(4);
    setAchRequestVerify(true);
  };

  const clearActForm = () => {
    setActEditId(null);
    setActYear(2026);
    setActCategory("Học thuật");
    setActTitle("");
    setActOrg("");
    setActRole("");
    setActSummary("");
    setActRequestVerify(true);
  };

  const clearPostForm = () => {
    setPostEditId(null);
    setPostSlug("");
    setPostTitle("");
    setPostExcerpt("");
    setPostContent("");
    setPostTags("An toàn thông tin, e-Portfolio");
  };

  const startEditEducation = (item: EducationRecord) => {
    setEduEditId(item.id);
    setEduSchool(item.school);
    setEduProgram(item.program);
    setEduPeriod(item.period);
    setEduGpaNote(item.gpaNote || "");
    setEduHighlight(item.highlightsVi.join("\n"));
    setStatusMsg("");
    setErrorMsg("");
  };

  const startEditSkill = (item: SkillRecord) => {
    setSkillEditId(item.id);
    setSkillName(item.name);
    setSkillCategory(item.category);
    setSkillDomain(item.domainCode);
    setSkillLevel(item.proficiency);
    setSkillEvidence(item.evidenceNote);
    setStatusMsg("");
    setErrorMsg("");
  };

  const startEditProject = (item: ProjectRecord) => {
    setProjEditId(item.id);
    setProjSlug(item.slug);
    setProjFeatured(item.featured);
    setProjTitleVi(item.titleVi);
    setProjPeriod(item.period);
    setProjProblemVi(item.problemVi);
    setProjRoleVi(item.roleVi);
    setProjTools(item.tools.join(", "));
    setProjResultVi(item.resultVi);
    setProjRepoUrl(item.repoUrl || "");
    setProjDemoUrl(item.demoUrl || "");
    setProjEvidenceUrl(item.evidenceUrl || "");
    setProjDomainCodes(item.domainCodes.join(", "));
    setProjRequestVerify(item.verifyStatus !== "VERIFIED");
    setStatusMsg("");
    setErrorMsg("");
  };

  const startEditAchievement = (item: AchievementRecord) => {
    setAchEditId(item.id);
    setAchTitleVi(item.titleVi);
    setAchIssuer(item.issuer);
    setAchDate(item.issuedDate);
    setAchUrl(item.credentialUrl || "");
    setAchDesc(item.descriptionVi);
    setAchDomainCode(item.domainCode);
    setAchRequestVerify(item.verifyStatus !== "VERIFIED");
    setStatusMsg("");
    setErrorMsg("");
  };

  const startEditActivity = (item: ActivityRecord) => {
    setActEditId(item.id);
    setActYear(item.year);
    setActCategory(item.category);
    setActTitle(item.titleVi);
    setActOrg(item.organization);
    setActRole(item.roleVi);
    setActSummary(item.summaryVi);
    setActRequestVerify(item.verifyStatus !== "VERIFIED");
    setStatusMsg("");
    setErrorMsg("");
  };

  const startEditPost = (item: PostRecord) => {
    setPostEditId(item.id);
    setPostSlug(item.slug);
    setPostTitle(item.titleVi);
    setPostExcerpt(item.excerptVi);
    setPostContent(item.contentVi);
    setPostTags(item.tags.join(", "));
    setStatusMsg("");
    setErrorMsg("");
  };

  const reloadSnapshot = async () => {
    const res = await fetch("/api/portfolio", { cache: "no-store" });
    if (res.ok) {
      const next = await res.json();
      setSnapshot(next);
      setProfileForm(next.profile);
    }
    router.refresh();
  };

  const saveEntity = async (entity: string, data: Record<string, unknown>, successText: string) => {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, data }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Không thể lưu dữ liệu.");
        return false;
      }
      await reloadSnapshot();
      setStatusMsg(successText);
      return true;
    } catch {
      setErrorMsg("Lỗi kết nối khi lưu dữ liệu.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const deleteEntity = async (entity: string, id: string) => {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id }),
      });
      if (!res.ok) {
        const json = await res.json();
        setErrorMsg(json.error || "Không thể xóa mục.");
        return;
      }
      await reloadSnapshot();
      setStatusMsg("Đã xóa mục và đồng bộ trang công khai.");
    } catch {
      setErrorMsg("Lỗi kết nối khi xóa mục.");
    } finally {
      setBusy(false);
    }
  };

  const handleResetDemo = async () => {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Không thể khôi phục dữ liệu demo.");
        return;
      }
      clearEduForm();
      clearSkillForm();
      clearProjectForm();
      clearAchForm();
      clearActForm();
      clearPostForm();
      await reloadSnapshot();
      setStatusMsg("Đã khôi phục toàn bộ dữ liệu demo mặc định.");
    } catch {
      setErrorMsg("Lỗi kết nối khi khôi phục dữ liệu demo.");
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: "M1", label: "M1 Định danh" },
    { id: "M2", label: "M2 Học vấn", count: snapshot.educations.length },
    { id: "M3", label: "M3 Năng lực số", count: snapshot.skills.length },
    { id: "M4", label: "M4 Dự án", count: snapshot.projects.length },
    { id: "M5", label: "M5 Chứng chỉ", count: snapshot.achievements.length },
    { id: "M6", label: "M6 Hoạt động", count: snapshot.activities.length },
    { id: "M7", label: "M7 Nhật ký", count: snapshot.posts.length },
    { id: "AUDIT", label: "Audit Log", count: snapshot.auditLogs.length },
  ];

  const monogram = profileForm.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <header
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              ADMIN CONSOLE / RBAC
            </p>
            <span
              className="font-mono-tech text-[11px] px-2 py-0.5 rounded border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-muted)",
              }}
            >
              {snapshot.storageEngine}
            </span>
          </div>
          <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Quản trị nội dung e-Portfolio M1 đến M7
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
            Mọi thao tác thêm, sửa, xóa đồng bộ trực tiếp ra trang công khai và ghi vào nhật ký kiểm toán.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/" className="btn-secondary text-xs">
            Xem trang công khai
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={handleResetDemo}
            className="btn-seal text-xs"
          >
            {busy ? "Đang xử lý..." : "Khôi phục dữ liệu demo"}
          </button>
        </div>
      </header>

      {statusMsg && (
        <div
          role="status"
          className="p-3.5 rounded-lg border text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-seal)",
            borderColor: "var(--accent-seal)",
            color: "var(--accent-seal)",
          }}
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-lg border text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-alert)",
            borderColor: "var(--alert-crimson)",
            color: "var(--alert-crimson)",
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Tab strip */}
      <div role="tablist" aria-label="Chọn mục quản trị M1 đến M7" className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              style={{
                backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-canvas)",
                color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                borderColor: active ? "var(--btn-primary-bg)" : "var(--border-hairline)",
              }}
            >
              <span>{t.label}</span>
              {typeof t.count === "number" && (
                <span
                  className="font-mono-tech text-[11px] tabular-nums opacity-80"
                >
                  ({t.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* M1 Profile Editor */}
      {tab === "M1" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveEntity("PROFILE", { ...profileForm }, "Đã lưu thông tin định danh M1.");
          }}
          className="dossier-panel p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-4 pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
            <CandidateAvatar
              avatarUrl={profileForm.avatarUrl}
              monogram={monogram || profileForm.avatarLabel}
              fullName={profileForm.fullName}
              sizeClass="w-16 h-16"
              textSizeClass="text-sm"
            />
            <div className="space-y-1 text-xs">
              <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                Xem trước ảnh chân dung M1 (bo góc 10px, fallback monogram {monogram || "PNH"})
              </p>
              <p style={{ color: "var(--ink-muted)" }}>
                Sử dụng ảnh nội bộ <code className="font-mono-tech">/avatar.jpg</code> hoặc đường dẫn HTTPS hợp lệ.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="m1-fullname" className="block text-xs font-semibold mb-1">Họ và tên</label>
              <input
                id="m1-fullname"
                required
                className="input-field"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="m1-studentId" className="block text-xs font-semibold mb-1">Mã sinh viên</label>
              <input
                id="m1-studentId"
                required
                className="input-field font-mono-tech"
                value={profileForm.studentId}
                onChange={(e) => setProfileForm({ ...profileForm, studentId: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="m1-domain" className="block text-xs font-semibold mb-1">Tên miền .id.vn</label>
              <input
                id="m1-domain"
                required
                className="input-field font-mono-tech"
                value={profileForm.domainName}
                onChange={(e) => setProfileForm({ ...profileForm, domainName: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="m1-spec" className="block text-xs font-semibold mb-1">Định hướng chuyên môn</label>
              <input
                id="m1-spec"
                required
                className="input-field"
                value={profileForm.specialization}
                onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="m1-avatar-url" className="block text-xs font-semibold mb-1">Đường dẫn ảnh chân dung M1</label>
              <input
                id="m1-avatar-url"
                className="input-field font-mono-tech"
                placeholder="/avatar.jpg"
                value={profileForm.avatarUrl || ""}
                onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value || null })}
              />
            </div>
            <div>
              <label htmlFor="m1-email" className="block text-xs font-semibold mb-1">Email liên hệ</label>
              <input
                id="m1-email"
                type="email"
                required
                className="input-field"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m1-summary" className="block text-xs font-semibold mb-1">Tóm tắt bản thân (Tiếng Việt)</label>
              <textarea
                id="m1-summary"
                required
                rows={3}
                className="input-field"
                value={profileForm.summaryVi}
                onChange={(e) => setProfileForm({ ...profileForm, summaryVi: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m1-goal" className="block text-xs font-semibold mb-1">Mục tiêu nghề nghiệp (Tiếng Việt)</label>
              <textarea
                id="m1-goal"
                required
                rows={2}
                className="input-field"
                value={profileForm.careerGoalVi}
                onChange={(e) => setProfileForm({ ...profileForm, careerGoalVi: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input
                id="m1-placeholder"
                type="checkbox"
                checked={profileForm.isPlaceholder}
                onChange={(e) => setProfileForm({ ...profileForm, isPlaceholder: e.target.checked })}
              />
              <label htmlFor="m1-placeholder" className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                Đánh dấu trạng thái dữ liệu mẫu (khuyến nghị giữ tắt trên production)
              </label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : "Lưu thông tin M1"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* M2 Education */}
      {tab === "M2" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const highlights = eduHighlight
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              const existing = snapshot.educations.find((item) => item.id === eduEditId);
              const ok = await saveEntity(
                "EDUCATION",
                {
                  ...(eduEditId ? { id: eduEditId } : {}),
                  school: eduSchool,
                  program: eduProgram,
                  period: eduPeriod,
                  gpaNote: eduGpaNote || null,
                  highlightsVi: highlights,
                  highlightsEn: existing ? existing.highlightsEn : highlights,
                  sortOrder: existing ? existing.sortOrder : snapshot.educations.length + 1,
                },
                eduEditId ? "Đã cập nhật mục học vấn M2." : "Đã thêm mục học vấn M2."
              );
              if (ok) clearEduForm();
            }}
            className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {eduEditId ? "Chỉnh sửa mục Học vấn (M2)" : "Thêm mục Học vấn mới (M2)"}
              </h2>
              {eduEditId && (
                <button type="button" onClick={clearEduForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m2-school" className="block text-xs font-semibold mb-1">Trường / Cơ sở đào tạo</label>
              <input id="m2-school" required className="input-field" value={eduSchool} onChange={(e) => setEduSchool(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m2-program" className="block text-xs font-semibold mb-1">Ngành / Chương trình</label>
              <input id="m2-program" required className="input-field" value={eduProgram} onChange={(e) => setEduProgram(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m2-period" className="block text-xs font-semibold mb-1">Thời gian</label>
              <input id="m2-period" required className="input-field" placeholder="2026 - Nay" value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m2-gpa" className="block text-xs font-semibold mb-1">Ghi chú khóa / lớp (tùy chọn)</label>
              <input id="m2-gpa" className="input-field" value={eduGpaNote} onChange={(e) => setEduGpaNote(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m2-hl" className="block text-xs font-semibold mb-1">Học phần / Đồ án tiêu biểu (mỗi dòng 1 ý)</label>
              <textarea id="m2-hl" required rows={2} className="input-field" value={eduHighlight} onChange={(e) => setEduHighlight(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : eduEditId ? "Lưu cập nhật M2" : "Thêm học vấn M2"}
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.educations.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có mục học vấn nào trong cơ sở dữ liệu.
              </p>
            ) : (
              snapshot.educations.map((e) => (
                <div key={e.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="text-sm space-y-0.5">
                    <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>{e.school}</p>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{e.program} ({e.period})</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" disabled={busy} onClick={() => startEditEducation(e)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("EDUCATION", e.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M3 Skills */}
      {tab === "M3" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = snapshot.skills.find((item) => item.id === skillEditId);
              const ok = await saveEntity(
                "SKILL",
                {
                  ...(skillEditId ? { id: skillEditId } : {}),
                  name: skillName,
                  category: skillCategory,
                  domainCode: skillDomain,
                  proficiency: skillLevel,
                  levelLabel: LEVEL_LABELS[skillLevel] || `Bậc ${skillLevel}`,
                  evidenceNote: skillEvidence,
                  evidenceRef: existing ? existing.evidenceRef : null,
                  sortOrder: existing ? existing.sortOrder : snapshot.skills.length + 1,
                },
                skillEditId ? "Đã cập nhật kỹ năng M3." : "Đã thêm kỹ năng M3."
              );
              if (ok) clearSkillForm();
            }}
            className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {skillEditId ? "Chỉnh sửa kỹ năng M3" : "Thêm kỹ năng M3 (Thông tư 02/2025)"}
              </h2>
              {skillEditId && (
                <button type="button" onClick={clearSkillForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m3-name" className="block text-xs font-semibold mb-1">Tên kỹ năng</label>
              <input id="m3-name" required className="input-field" value={skillName} onChange={(e) => setSkillName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m3-cat" className="block text-xs font-semibold mb-1">Nhóm kỹ năng</label>
              <input id="m3-cat" required className="input-field" value={skillCategory} onChange={(e) => setSkillCategory(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m3-domain" className="block text-xs font-semibold mb-1">Miền năng lực số (1-6, TT 02/2025)</label>
              <select id="m3-domain" className="input-field" value={skillDomain} onChange={(e) => setSkillDomain(Number(e.target.value))}>
                <option value={1}>Miền 1: Khai thác dữ liệu và thông tin</option>
                <option value={2}>Miền 2: Giao tiếp và hợp tác</option>
                <option value={3}>Miền 3: Sáng tạo nội dung số</option>
                <option value={4}>Miền 4: An toàn</option>
                <option value={5}>Miền 5: Giải quyết vấn đề</option>
                <option value={6}>Miền 6: Ứng dụng AI</option>
              </select>
            </div>
            <div>
              <label htmlFor="m3-level" className="block text-xs font-semibold mb-1">Bậc năng lực (1 đến 8)</label>
              <input id="m3-level" type="number" min={1} max={8} className="input-field" value={skillLevel} onChange={(e) => setSkillLevel(Number(e.target.value))} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m3-ev" className="block text-xs font-semibold mb-1">Minh chứng áp dụng kỹ năng</label>
              <input id="m3-ev" required className="input-field" value={skillEvidence} onChange={(e) => setSkillEvidence(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : skillEditId ? "Lưu cập nhật M3" : "Thêm kỹ năng M3"}
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.skills.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có kỹ năng nào trong khung năng lực số.
              </p>
            ) : (
              snapshot.skills.map((s) => (
                <div key={s.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="text-sm space-y-0.5">
                    <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                      Miền {s.domainCode}: {s.name} ({s.proficiency}/8)
                    </p>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{s.evidenceNote}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" disabled={busy} onClick={() => startEditSkill(s)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("SKILL", s.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M4 Projects */}
      {tab === "M4" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = snapshot.projects.find((item) => item.id === projEditId);
              const parsedDomains = projDomainCodes
                .split(",")
                .map((n) => Number(n.trim()))
                .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6);
              const ok = await saveEntity(
                "PROJECT",
                {
                  ...(projEditId ? { id: projEditId } : {}),
                  ...(projSlug ? { slug: projSlug } : {}),
                  titleVi: projTitleVi,
                  titleEn: existing ? existing.titleEn : projTitleVi,
                  featured: projFeatured,
                  period: projPeriod,
                  problemVi: projProblemVi,
                  problemEn: existing ? existing.problemEn : projProblemVi,
                  roleVi: projRoleVi,
                  roleEn: existing ? existing.roleEn : projRoleVi,
                  tools: projTools.split(",").map((t) => t.trim()).filter(Boolean),
                  resultVi: projResultVi,
                  resultEn: existing ? existing.resultEn : projResultVi,
                  repoUrl: projRepoUrl || null,
                  demoUrl: projDemoUrl || null,
                  evidenceUrl: projEvidenceUrl || projRepoUrl || null,
                  domainCodes: parsedDomains.length ? parsedDomains : [3, 4],
                  isPlaceholder: false,
                  requestVerification: projRequestVerify,
                },
                projEditId
                  ? "Đã cập nhật dự án M4 và đồng bộ ra Dashboard."
                  : "Đã thêm dự án M4 thành công và đồng bộ ra Dashboard."
              );
              if (ok) clearProjectForm();
            }}
            className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {projEditId ? "Chỉnh sửa dự án M4" : "Thêm dự án mới (M4)"}
              </h2>
              {projEditId && (
                <button type="button" onClick={clearProjectForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m4-title" className="block text-xs font-semibold mb-1">Tên dự án</label>
              <input id="m4-title" required className="input-field" value={projTitleVi} onChange={(e) => setProjTitleVi(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m4-period" className="block text-xs font-semibold mb-1">Thời gian thực hiện</label>
              <input id="m4-period" required className="input-field" value={projPeriod} onChange={(e) => setProjPeriod(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m4-problem" className="block text-xs font-semibold mb-1">Vấn đề cần giải quyết</label>
              <textarea id="m4-problem" required rows={2} className="input-field" value={projProblemVi} onChange={(e) => setProjProblemVi(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m4-role" className="block text-xs font-semibold mb-1">Vai trò thực hiện</label>
              <input id="m4-role" required className="input-field" value={projRoleVi} onChange={(e) => setProjRoleVi(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m4-tools" className="block text-xs font-semibold mb-1">Công cụ / Công nghệ (phân cách dấu phẩy)</label>
              <input id="m4-tools" required className="input-field" value={projTools} onChange={(e) => setProjTools(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m4-result" className="block text-xs font-semibold mb-1">Kết quả đạt được</label>
              <textarea id="m4-result" required rows={2} className="input-field" value={projResultVi} onChange={(e) => setProjResultVi(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m4-repo" className="block text-xs font-semibold mb-1">Link GitHub (tùy chọn)</label>
              <input id="m4-repo" type="url" className="input-field" placeholder="https://github.com/..." value={projRepoUrl} onChange={(e) => setProjRepoUrl(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m4-evidence" className="block text-xs font-semibold mb-1">Link Minh chứng trực tiếp (tùy chọn)</label>
              <input id="m4-evidence" type="url" className="input-field" placeholder="https://..." value={projEvidenceUrl} onChange={(e) => setProjEvidenceUrl(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex items-start gap-2 pt-1">
              <input
                id="m4-verify"
                type="checkbox"
                checked={projRequestVerify}
                onChange={(e) => setProjRequestVerify(e.target.checked)}
                className="mt-0.5"
              />
              <label htmlFor="m4-verify" className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                Gửi vào hàng đợi Người xác thực (Verifier) để ký Ed25519 (bỏ chọn khi sửa bản ghi đã ký để kiểm chứng phát hiện TAMPERED trên /verify/[code]).
              </label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : projEditId ? "Lưu cập nhật M4" : "Thêm dự án M4"}
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.projects.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có dự án nào trong M4.
              </p>
            ) : (
              snapshot.projects.map((p) => (
                <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>{p.titleVi}</span>
                      <VerificationBadge status={p.verifyStatus} locale="vi" />
                    </div>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {p.period} | {p.tools.join(", ")} {p.verifyCode ? `| ${p.verifyCode}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {p.verifyCode && (
                      <Link href={`/verify/${encodeURIComponent(p.verifyCode)}`} className="btn-ghost text-xs">
                        Kiểm tra
                      </Link>
                    )}
                    <button type="button" disabled={busy} onClick={() => startEditProject(p)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("PROJECT", p.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M5 Achievements */}
      {tab === "M5" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = snapshot.achievements.find((item) => item.id === achEditId);
              const ok = await saveEntity(
                "ACHIEVEMENT",
                {
                  ...(achEditId ? { id: achEditId } : {}),
                  titleVi: achTitleVi,
                  titleEn: existing ? existing.titleEn : achTitleVi,
                  issuer: achIssuer,
                  issuedDate: achDate,
                  credentialUrl: achUrl || null,
                  fileHash: existing ? existing.fileHash : null,
                  descriptionVi: achDesc,
                  descriptionEn: existing ? existing.descriptionEn : achDesc,
                  domainCode: achDomainCode,
                  isPlaceholder: false,
                  requestVerification: achRequestVerify,
                },
                achEditId ? "Đã cập nhật chứng chỉ/thành tích M5." : "Đã thêm chứng chỉ/thành tích M5."
              );
              if (ok) clearAchForm();
            }}
            className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {achEditId ? "Chỉnh sửa chứng chỉ M5" : "Thêm chứng chỉ / thành tích M5"}
              </h2>
              {achEditId && (
                <button type="button" onClick={clearAchForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m5-title" className="block text-xs font-semibold mb-1">Tên chứng chỉ / Giải thưởng</label>
              <input id="m5-title" required className="input-field" value={achTitleVi} onChange={(e) => setAchTitleVi(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m5-issuer" className="block text-xs font-semibold mb-1">Đơn vị cấp</label>
              <input id="m5-issuer" required className="input-field" value={achIssuer} onChange={(e) => setAchIssuer(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m5-date" className="block text-xs font-semibold mb-1">Thời gian cấp (YYYY-MM)</label>
              <input id="m5-date" required className="input-field font-mono-tech" value={achDate} onChange={(e) => setAchDate(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m5-url" className="block text-xs font-semibold mb-1">Link đối chiếu nguồn cấp chính thức</label>
              <input id="m5-url" type="url" className="input-field" placeholder="https://..." value={achUrl} onChange={(e) => setAchUrl(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="m5-desc" className="block text-xs font-semibold mb-1">Mô tả chi tiết</label>
              <input id="m5-desc" required className="input-field" value={achDesc} onChange={(e) => setAchDesc(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input id="m5-verify" type="checkbox" checked={achRequestVerify} onChange={(e) => setAchRequestVerify(e.target.checked)} />
              <label htmlFor="m5-verify" className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                Gửi vào hàng đợi Người xác thực để ký Ed25519
              </label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : achEditId ? "Lưu cập nhật M5" : "Thêm chứng chỉ M5"}
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.achievements.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có chứng chỉ hoặc thành tích nào trong M5.
              </p>
            ) : (
              snapshot.achievements.map((a) => (
                <div key={a.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="text-sm space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>{a.titleVi}</span>
                      <VerificationBadge status={a.verifyStatus} locale="vi" />
                    </div>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {a.issuer} ({a.issuedDate}) {a.verifyCode ? `| ${a.verifyCode}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {a.verifyCode && (
                      <Link href={`/verify/${encodeURIComponent(a.verifyCode)}`} className="btn-ghost text-xs">
                        Kiểm tra
                      </Link>
                    )}
                    <button type="button" disabled={busy} onClick={() => startEditAchievement(a)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("ACHIEVEMENT", a.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M6 Activities */}
      {tab === "M6" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = snapshot.activities.find((item) => item.id === actEditId);
              const ok = await saveEntity(
                "ACTIVITY",
                {
                  ...(actEditId ? { id: actEditId } : {}),
                  year: actYear,
                  category: actCategory,
                  titleVi: actTitle,
                  titleEn: existing ? existing.titleEn : actTitle,
                  organization: actOrg,
                  roleVi: actRole,
                  roleEn: existing ? existing.roleEn : actRole,
                  summaryVi: actSummary,
                  summaryEn: existing ? existing.summaryEn : actSummary,
                  evidenceUrl: existing ? existing.evidenceUrl : null,
                  isPlaceholder: false,
                  requestVerification: actRequestVerify,
                },
                actEditId ? "Đã cập nhật hoạt động M6." : "Đã thêm hoạt động M6."
              );
              if (ok) clearActForm();
            }}
            className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {actEditId ? "Chỉnh sửa hoạt động M6" : "Thêm hoạt động mới (M6)"}
              </h2>
              {actEditId && (
                <button type="button" onClick={clearActForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m6-year" className="block text-xs font-semibold mb-1">Năm</label>
              <input id="m6-year" type="number" className="input-field font-mono-tech" value={actYear} onChange={(e) => setActYear(Number(e.target.value))} />
            </div>
            <div>
              <label htmlFor="m6-cat" className="block text-xs font-semibold mb-1">Nhóm hoạt động</label>
              <input id="m6-cat" required className="input-field" value={actCategory} onChange={(e) => setActCategory(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m6-title" className="block text-xs font-semibold mb-1">Tên hoạt động / Kinh nghiệm</label>
              <input id="m6-title" required className="input-field" value={actTitle} onChange={(e) => setActTitle(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m6-org" className="block text-xs font-semibold mb-1">Đơn vị / Tổ chức</label>
              <input id="m6-org" required className="input-field" value={actOrg} onChange={(e) => setActOrg(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m6-role" className="block text-xs font-semibold mb-1">Vai trò</label>
              <input id="m6-role" required className="input-field" value={actRole} onChange={(e) => setActRole(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m6-sum" className="block text-xs font-semibold mb-1">Tóm tắt kết quả</label>
              <input id="m6-sum" required className="input-field" value={actSummary} onChange={(e) => setActSummary(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input id="m6-verify" type="checkbox" checked={actRequestVerify} onChange={(e) => setActRequestVerify(e.target.checked)} />
              <label htmlFor="m6-verify" className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                Gửi vào hàng đợi Người xác thực để ký Ed25519
              </label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                {busy ? "Đang lưu..." : actEditId ? "Lưu cập nhật M6" : "Thêm hoạt động M6"}
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.activities.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có hoạt động nào trong M6.
              </p>
            ) : (
              snapshot.activities.map((act) => (
                <div key={act.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="text-sm space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>[{act.year}] {act.titleVi}</span>
                      <VerificationBadge status={act.verifyStatus} locale="vi" />
                    </div>
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {act.organization} | {act.roleVi} {act.verifyCode ? `| ${act.verifyCode}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {act.verifyCode && (
                      <Link href={`/verify/${encodeURIComponent(act.verifyCode)}`} className="btn-ghost text-xs">
                        Kiểm tra
                      </Link>
                    )}
                    <button type="button" disabled={busy} onClick={() => startEditActivity(act)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("ACTIVITY", act.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M7 Blog */}
      {tab === "M7" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = snapshot.posts.find((item) => item.id === postEditId);
              const ok = await saveEntity(
                "POST",
                {
                  ...(postEditId ? { id: postEditId } : {}),
                  ...(postSlug ? { slug: postSlug } : {}),
                  titleVi: postTitle,
                  titleEn: existing ? existing.titleEn : postTitle,
                  excerptVi: postExcerpt,
                  excerptEn: existing ? existing.excerptEn : postExcerpt,
                  contentVi: postContent,
                  contentEn: existing ? existing.contentEn : postContent,
                  tags: postTags.split(",").map((t) => t.trim()).filter(Boolean),
                  publishedAt: existing ? existing.publishedAt : new Date().toISOString().slice(0, 10),
                  isPlaceholder: false,
                },
                postEditId ? "Đã cập nhật bài viết M7." : "Đã xuất bản bài viết M7."
              );
              if (ok) clearPostForm();
            }}
            className="dossier-panel p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                {postEditId ? "Chỉnh sửa bài viết M7" : "Viết bài mới cho Nhật ký M7"}
              </h2>
              {postEditId && (
                <button type="button" onClick={clearPostForm} className="btn-ghost text-xs">
                  Hủy sửa
                </button>
              )}
            </div>
            <div>
              <label htmlFor="m7-title" className="block text-xs font-semibold mb-1">Tiêu đề bài viết</label>
              <input id="m7-title" required className="input-field" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m7-excerpt" className="block text-xs font-semibold mb-1">Tóm tắt ngắn</label>
              <input id="m7-excerpt" required className="input-field" value={postExcerpt} onChange={(e) => setPostExcerpt(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m7-content" className="block text-xs font-semibold mb-1">Nội dung bài viết</label>
              <textarea id="m7-content" required rows={5} className="input-field" value={postContent} onChange={(e) => setPostContent(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m7-tags" className="block text-xs font-semibold mb-1">Thẻ (phân cách bằng dấu phẩy)</label>
              <input id="m7-tags" required className="input-field" value={postTags} onChange={(e) => setPostTags(e.target.value)} />
            </div>
            <button type="submit" disabled={busy} className="btn-primary text-sm">
              {busy ? "Đang lưu..." : postEditId ? "Lưu cập nhật M7" : "Đăng bài viết M7"}
            </button>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {snapshot.posts.length === 0 ? (
              <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
                Chưa có bài viết nào trong M7.
              </p>
            ) : (
              snapshot.posts.map((p) => (
                <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="text-sm space-y-0.5">
                    <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>{p.titleVi}</p>
                    <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>{p.publishedAt} | /posts/{p.slug}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link href={`/posts/${encodeURIComponent(p.slug)}`} className="btn-ghost text-xs">
                      Đọc
                    </Link>
                    <button type="button" disabled={busy} onClick={() => startEditPost(p)} className="btn-secondary text-xs">
                      Sửa
                    </button>
                    <button type="button" disabled={busy} onClick={() => deleteEntity("POST", p.id)} className="btn-secondary text-xs">
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Audit Log */}
      {tab === "AUDIT" && (
        <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
          {snapshot.auditLogs.length === 0 ? (
            <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
              Chưa có nhật ký kiểm toán nào.
            </p>
          ) : (
            snapshot.auditLogs.map((log) => (
              <div key={log.id} className="p-4 sm:p-5 space-y-1 text-xs" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {log.action} ({log.actorRole})
                  </span>
                  <span className="font-mono-tech tabular-nums" style={{ color: "var(--ink-muted)" }}>
                    {log.createdAt}
                  </span>
                </div>
                <p className="font-medium" style={{ color: "var(--ink-primary)" }}>
                  {log.actorName} | {log.target}
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>{log.detail}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
