"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";

type AdminTab = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "AUDIT";

export function AdminClient({ initialSnapshot }: { initialSnapshot: PortfolioSnapshot }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot);
  const [tab, setTab] = useState<AdminTab>("M4");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [busy, setBusy] = useState(false);

  // M1 form state
  const [profileForm, setProfileForm] = useState(initialSnapshot.profile);

  // M4 quick create/edit state
  const [projTitleVi, setProjTitleVi] = useState("");
  const [projPeriod, setProjPeriod] = useState("12/2026 - 01/2027");
  const [projProblemVi, setProjProblemVi] = useState("");
  const [projRoleVi, setProjRoleVi] = useState("");
  const [projTools, setProjTools] = useState("Next.js, PostgreSQL, Docker");
  const [projResultVi, setProjResultVi] = useState("");
  const [projRepoUrl, setProjRepoUrl] = useState("");
  const [projRequestVerify, setProjRequestVerify] = useState(true);

  // M5 quick create state
  const [achTitleVi, setAchTitleVi] = useState("");
  const [achIssuer, setAchIssuer] = useState("");
  const [achDate, setAchDate] = useState("2026-12");
  const [achUrl, setAchUrl] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achRequestVerify, setAchRequestVerify] = useState(true);

  // M3 quick create state
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("An toàn thông tin");
  const [skillDomain, setSkillDomain] = useState(4);
  const [skillLevel, setSkillLevel] = useState(6);
  const [skillEvidence, setSkillEvidence] = useState("");

  // M2 quick create state
  const [eduSchool, setEduSchool] = useState("");
  const [eduProgram, setEduProgram] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduHighlight, setEduHighlight] = useState("");

  // M6 quick create state
  const [actYear, setActYear] = useState(2026);
  const [actCategory, setActCategory] = useState("Học thuật");
  const [actTitle, setActTitle] = useState("");
  const [actOrg, setActOrg] = useState("");
  const [actRole, setActRole] = useState("");
  const [actSummary, setActSummary] = useState("");

  // M7 quick create state
  const [postTitle, setPostTitle] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postTags, setPostTags] = useState("An toàn thông tin, e-Portfolio");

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
      setStatusMsg("Đã xóa mục và cập nhật trang công khai.");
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
      await reloadSnapshot();
      setStatusMsg("Đã khôi phục toàn bộ dữ liệu demo mặc định.");
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "M1", label: "M1 Định danh" },
    { id: "M2", label: "M2 Học vấn" },
    { id: "M3", label: "M3 Năng lực số" },
    { id: "M4", label: "M4 Dự án" },
    { id: "M5", label: "M5 Chứng chỉ" },
    { id: "M6", label: "M6 Hoạt động" },
    { id: "M7", label: "M7 Nhật ký" },
    { id: "AUDIT", label: "Audit Log" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            Bảng điều khiển Quản trị (Vai trò: ADMIN)
          </p>
          <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Quản trị nội dung e-Portfolio M1 đến M7
          </h1>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Mọi thao tác thêm, sửa, xóa tại đây đồng bộ trực tiếp ra trang công khai và ghi nhật ký kiểm toán.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/" className="btn-secondary text-xs">
            Xem trang công khai
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={handleResetDemo}
            className="btn-secondary text-xs"
          >
            Khôi phục dữ liệu demo
          </button>
        </div>
      </header>

      {statusMsg && (
        <div
          role="status"
          className="p-3 rounded border text-xs font-semibold"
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
          className="p-3 rounded border text-xs font-semibold"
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
              className="min-h-[44px] px-3.5 py-2 rounded-md border text-xs font-semibold"
              style={{
                backgroundColor: active ? "var(--brand-primary)" : "var(--bg-surface)",
                color: active ? "var(--brand-on-primary)" : "var(--ink-primary)",
                borderColor: active ? "var(--brand-primary)" : "var(--border-control)",
              }}
            >
              {t.label}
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
          className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label htmlFor="m1-fullname" className="block text-xs font-semibold mb-1">Họ và tên</label>
            <input id="m1-fullname" className="input-field" value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="m1-studentId" className="block text-xs font-semibold mb-1">Mã sinh viên</label>
            <input id="m1-studentId" className="input-field" value={profileForm.studentId} onChange={(e) => setProfileForm({ ...profileForm, studentId: e.target.value })} />
          </div>
          <div>
            <label htmlFor="m1-domain" className="block text-xs font-semibold mb-1">Tên miền .id.vn</label>
            <input id="m1-domain" className="input-field font-mono-tech" value={profileForm.domainName} onChange={(e) => setProfileForm({ ...profileForm, domainName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="m1-spec" className="block text-xs font-semibold mb-1">Định hướng chuyên môn</label>
            <input id="m1-spec" className="input-field" value={profileForm.specialization} onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="m1-summary" className="block text-xs font-semibold mb-1">Tóm tắt bản thân (Tiếng Việt)</label>
            <textarea id="m1-summary" rows={3} className="input-field" value={profileForm.summaryVi} onChange={(e) => setProfileForm({ ...profileForm, summaryVi: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="m1-goal" className="block text-xs font-semibold mb-1">Mục tiêu nghề nghiệp (Tiếng Việt)</label>
            <textarea id="m1-goal" rows={2} className="input-field" value={profileForm.careerGoalVi} onChange={(e) => setProfileForm({ ...profileForm, careerGoalVi: e.target.value })} />
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <input
              id="m1-placeholder"
              type="checkbox"
              checked={profileForm.isPlaceholder}
              onChange={(e) => setProfileForm({ ...profileForm, isPlaceholder: e.target.checked })}
            />
            <label htmlFor="m1-placeholder" className="text-xs">
              Hiển thị thông báo trạng thái dữ liệu mẫu Vòng 1 trên trang chủ
            </label>
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={busy} className="btn-primary text-sm">
              Lưu thông tin M1
            </button>
          </div>
        </form>
      )}

      {/* M2 Education */}
      {tab === "M2" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity(
                "EDUCATION",
                {
                  school: eduSchool,
                  program: eduProgram,
                  period: eduPeriod,
                  gpaNote: null,
                  highlightsVi: [eduHighlight],
                  highlightsEn: [eduHighlight],
                  sortOrder: snapshot.educations.length + 1,
                },
                "Đã thêm mục học vấn M2."
              );
              if (ok) {
                setEduSchool("");
                setEduProgram("");
                setEduPeriod("");
                setEduHighlight("");
              }
            }}
            className="dossier-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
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
              <input id="m2-period" required className="input-field" placeholder="2022 - 2027" value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)} />
            </div>
            <div>
              <label htmlFor="m2-hl" className="block text-xs font-semibold mb-1">Học phần / Đồ án tiêu biểu</label>
              <input id="m2-hl" required className="input-field" value={eduHighlight} onChange={(e) => setEduHighlight(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                Thêm học vấn M2
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.educations.map((e) => (
              <div key={e.id} className="p-4 flex items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">{e.school}</p>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{e.program} ({e.period})</p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("EDUCATION", e.id)} className="btn-secondary text-xs">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* M3 Skills */}
      {tab === "M3" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const labelMap: Record<number, string> = {
                1: "Bậc 1 (Cơ bản)",
                2: "Bậc 2 (Cơ bản)",
                3: "Bậc 3 (Trung cấp)",
                4: "Bậc 4 (Trung cấp)",
                5: "Bậc 5 (Nâng cao)",
                6: "Bậc 6 (Nâng cao)",
                7: "Bậc 7 (Chuyên sâu)",
                8: "Bậc 8 (Chuyên sâu)",
              };
              const ok = await saveEntity(
                "SKILL",
                {
                  name: skillName,
                  category: skillCategory,
                  domainCode: skillDomain,
                  proficiency: skillLevel,
                  levelLabel: labelMap[skillLevel] || `Bậc ${skillLevel}`,
                  evidenceNote: skillEvidence,
                  evidenceRef: null,
                  sortOrder: snapshot.skills.length + 1,
                },
                "Đã thêm kỹ năng M3."
              );
              if (ok) {
                setSkillName("");
                setSkillEvidence("");
              }
            }}
            className="dossier-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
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
                Thêm kỹ năng M3
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.skills.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">Miền {s.domainCode}: {s.name} ({s.proficiency}/8)</p>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{s.evidenceNote}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("SKILL", s.id)} className="btn-secondary text-xs">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* M4 Projects */}
      {tab === "M4" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity(
                "PROJECT",
                {
                  titleVi: projTitleVi,
                  titleEn: projTitleVi,
                  featured: false,
                  period: projPeriod,
                  problemVi: projProblemVi,
                  problemEn: projProblemVi,
                  roleVi: projRoleVi,
                  roleEn: projRoleVi,
                  tools: projTools.split(",").map((t) => t.trim()).filter(Boolean),
                  resultVi: projResultVi,
                  resultEn: projResultVi,
                  repoUrl: projRepoUrl || null,
                  demoUrl: null,
                  evidenceUrl: projRepoUrl || null,
                  domainCodes: [3, 4],
                  isPlaceholder: false,
                  requestVerification: projRequestVerify,
                },
                "Đã thêm dự án M4 thành công và cập nhật ra Dashboard."
              );
              if (ok) {
                setProjTitleVi("");
                setProjProblemVi("");
                setProjRoleVi("");
                setProjResultVi("");
                setProjRepoUrl("");
              }
            }}
            className="dossier-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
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
              <label htmlFor="m4-role" className="block text-xs font-semibold mb-1">Vai trò của bạn</label>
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
              <label htmlFor="m4-repo" className="block text-xs font-semibold mb-1">Link GitHub / Minh chứng (tùy chọn)</label>
              <input id="m4-repo" type="url" className="input-field" placeholder="https://github.com/..." value={projRepoUrl} onChange={(e) => setProjRepoUrl(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input id="m4-verify" type="checkbox" checked={projRequestVerify} onChange={(e) => setProjRequestVerify(e.target.checked)} />
              <label htmlFor="m4-verify" className="text-xs">Gửi vào hàng đợi Người xác thực (Verifier) để ký Ed25519</label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                Thêm dự án M4
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.projects.map((p) => (
              <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{p.titleVi}</span>
                    <VerificationBadge status={p.verifyStatus} locale="vi" />
                  </div>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                    {p.period} | {p.tools.join(", ")} {p.verifyCode ? `| ${p.verifyCode}` : ""}
                  </p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("PROJECT", p.id)} className="btn-secondary text-xs shrink-0">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* M5 Achievements */}
      {tab === "M5" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity(
                "ACHIEVEMENT",
                {
                  titleVi: achTitleVi,
                  titleEn: achTitleVi,
                  issuer: achIssuer,
                  issuedDate: achDate,
                  credentialUrl: achUrl || null,
                  fileHash: null,
                  descriptionVi: achDesc,
                  descriptionEn: achDesc,
                  domainCode: 4,
                  isPlaceholder: false,
                  requestVerification: achRequestVerify,
                },
                "Đã thêm chứng chỉ/thành tích M5."
              );
              if (ok) {
                setAchTitleVi("");
                setAchIssuer("");
                setAchUrl("");
                setAchDesc("");
              }
            }}
            className="dossier-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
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
              <input id="m5-date" required className="input-field" value={achDate} onChange={(e) => setAchDate(e.target.value)} />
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
              <label htmlFor="m5-verify" className="text-xs">Gửi vào hàng đợi Người xác thực để ký Ed25519</label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                Thêm chứng chỉ M5
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.achievements.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                <div className="text-sm space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{a.titleVi}</span>
                    <VerificationBadge status={a.verifyStatus} locale="vi" />
                  </div>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{a.issuer} ({a.issuedDate})</p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("ACHIEVEMENT", a.id)} className="btn-secondary text-xs">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* M6 Activities */}
      {tab === "M6" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity(
                "ACTIVITY",
                {
                  year: actYear,
                  category: actCategory,
                  titleVi: actTitle,
                  titleEn: actTitle,
                  organization: actOrg,
                  roleVi: actRole,
                  roleEn: actRole,
                  summaryVi: actSummary,
                  summaryEn: actSummary,
                  evidenceUrl: null,
                  isPlaceholder: false,
                  requestVerification: true,
                },
                "Đã thêm hoạt động M6."
              );
              if (ok) {
                setActTitle("");
                setActOrg("");
                setActRole("");
                setActSummary("");
              }
            }}
            className="dossier-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label htmlFor="m6-year" className="block text-xs font-semibold mb-1">Năm</label>
              <input id="m6-year" type="number" className="input-field" value={actYear} onChange={(e) => setActYear(Number(e.target.value))} />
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
            <div className="md:col-span-2">
              <button type="submit" disabled={busy} className="btn-primary text-sm">
                Thêm hoạt động M6
              </button>
            </div>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.activities.map((act) => (
              <div key={act.id} className="p-4 flex items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">[{act.year}] {act.titleVi}</p>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{act.organization} | {act.roleVi}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("ACTIVITY", act.id)} className="btn-secondary text-xs">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* M7 Blog */}
      {tab === "M7" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity(
                "POST",
                {
                  titleVi: postTitle,
                  titleEn: postTitle,
                  excerptVi: postExcerpt,
                  excerptEn: postExcerpt,
                  contentVi: postContent,
                  contentEn: postContent,
                  tags: postTags.split(",").map((t) => t.trim()).filter(Boolean),
                  publishedAt: new Date().toISOString().slice(0, 10),
                  isPlaceholder: false,
                },
                "Đã xuất bản bài viết M7."
              );
              if (ok) {
                setPostTitle("");
                setPostExcerpt("");
                setPostContent("");
              }
            }}
            className="dossier-panel p-5 space-y-4"
          >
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
              Đăng bài viết M7
            </button>
          </form>

          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.posts.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">{p.titleVi}</p>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{p.publishedAt} | /{p.slug}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => deleteEntity("POST", p.id)} className="btn-secondary text-xs">
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Log */}
      {tab === "AUDIT" && (
        <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
          {snapshot.auditLogs.length === 0 ? (
            <p className="p-5 text-sm" style={{ color: "var(--ink-muted)" }}>
              Chưa có nhật ký kiểm toán nào.
            </p>
          ) : (
            snapshot.auditLogs.map((log) => (
              <div key={log.id} className="p-4 space-y-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech font-semibold" style={{ color: "var(--brand-primary)" }}>
                    {log.action} ({log.actorRole})
                  </span>
                  <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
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
