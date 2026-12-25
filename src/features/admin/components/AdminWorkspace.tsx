"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { PortfolioSnapshot } from "@/types/portfolio";
import type { AdminTab } from "../types";
import { ProfileTabM1 } from "./ProfileTabM1";
import { EducationTabM2 } from "./EducationTabM2";
import { SkillsTabM3 } from "./SkillsTabM3";
import { ProjectsTabM4 } from "./ProjectsTabM4";
import { AchievementsTabM5 } from "./AchievementsTabM5";
import { ActivitiesTabM6 } from "./ActivitiesTabM6";
import { PostsTabM7 } from "./PostsTabM7";
import { AuditChainTab } from "./AuditChainTab";

export function AdminWorkspace({ initialSnapshot }: { initialSnapshot: PortfolioSnapshot }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot);
  const [tab, setTab] = useState<AdminTab>("M4");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const clearFeedback = () => {
    setStatusMsg("");
    setErrorMsg("");
  };

  const reloadSnapshot = async () => {
    const res = await fetch("/api/portfolio", { cache: "no-store" });
    if (res.ok) {
      const next = await res.json();
      setSnapshot(next);
    }
    router.refresh();
  };

  const saveEntity = async (
    entity: string,
    data: Record<string, unknown>,
    successText: string
  ) => {
    setBusy(true);
    clearFeedback();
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
    clearFeedback();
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
    setConfirmReset(false);
    clearFeedback();
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Không thể khôi phục dữ liệu demo.");
        return;
      }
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

  const sharedTabProps = { snapshot, busy, saveEntity, deleteEntity, clearFeedback };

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
          {confirmReset ? (
            <div
              role="group"
              aria-label="Xác nhận khôi phục dữ liệu demo"
              className="inline-flex items-center gap-1.5 rounded-xl border p-1"
              style={{
                backgroundColor: "var(--bg-alert)",
                borderColor: "var(--alert-crimson)",
              }}
            >
              <button
                type="button"
                disabled={busy}
                onClick={handleResetDemo}
                className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--alert-crimson)" }}
              >
                {busy ? "Đang khôi phục..." : "Xác nhận khôi phục"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold"
                style={{ color: "var(--ink-primary)" }}
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmReset(true)}
              className="btn-seal text-xs"
            >
              {busy ? "Đang xử lý..." : "Khôi phục dữ liệu demo"}
            </button>
          )}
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
                <span className="font-mono-tech text-[11px] tabular-nums opacity-80">
                  ({t.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div key={tab} className="tab-panel-enter">
        {tab === "M1" && (
          <ProfileTabM1 profile={snapshot.profile} busy={busy} saveEntity={saveEntity} />
        )}
        {tab === "M2" && <EducationTabM2 {...sharedTabProps} />}
        {tab === "M3" && <SkillsTabM3 {...sharedTabProps} />}
        {tab === "M4" && <ProjectsTabM4 {...sharedTabProps} />}
        {tab === "M5" && <AchievementsTabM5 {...sharedTabProps} />}
        {tab === "M6" && <ActivitiesTabM6 {...sharedTabProps} />}
        {tab === "M7" && <PostsTabM7 {...sharedTabProps} />}
        {tab === "AUDIT" && <AuditChainTab auditLogs={snapshot.auditLogs} />}
      </div>
    </div>
  );
}
