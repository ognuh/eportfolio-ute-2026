"use client";

import React, { useEffect, useState } from "react";
import type { ProfileRecord } from "@/types/portfolio";
import { CandidateAvatar } from "@/components/CandidateAvatar";

interface ProfileTabM1Props {
  profile: ProfileRecord;
  busy: boolean;
  saveEntity: (
    entity: string,
    data: Record<string, unknown>,
    successText: string
  ) => Promise<boolean>;
}

export function ProfileTabM1({ profile, busy, saveEntity }: ProfileTabM1Props) {
  const [profileForm, setProfileForm] = useState<ProfileRecord>(profile);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  const monogram = profileForm.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await saveEntity("PROFILE", { ...profileForm }, "Đã lưu thông tin định danh M1.");
      }}
      className="dossier-panel p-6 space-y-5"
    >
      <div
        className="flex flex-wrap items-center gap-4 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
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
            Sử dụng ảnh nội bộ <code className="font-mono-tech">/avatar.jpg</code> hoặc đường dẫn
            HTTPS hợp lệ.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="m1-fullname" className="block text-xs font-semibold mb-1">
            Họ và tên
          </label>
          <input
            id="m1-fullname"
            required
            className="input-field"
            value={profileForm.fullName}
            onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="m1-studentId" className="block text-xs font-semibold mb-1">
            Mã sinh viên
          </label>
          <input
            id="m1-studentId"
            required
            className="input-field font-mono-tech"
            value={profileForm.studentId}
            onChange={(e) => setProfileForm({ ...profileForm, studentId: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="m1-domain" className="block text-xs font-semibold mb-1">
            Tên miền .id.vn
          </label>
          <input
            id="m1-domain"
            required
            className="input-field font-mono-tech"
            value={profileForm.domainName}
            onChange={(e) => setProfileForm({ ...profileForm, domainName: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="m1-spec" className="block text-xs font-semibold mb-1">
            Định hướng chuyên môn
          </label>
          <input
            id="m1-spec"
            required
            className="input-field"
            value={profileForm.specialization}
            onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="m1-avatar-url" className="block text-xs font-semibold mb-1">
            Đường dẫn ảnh chân dung M1
          </label>
          <input
            id="m1-avatar-url"
            className="input-field font-mono-tech"
            placeholder="/avatar.jpg"
            value={profileForm.avatarUrl || ""}
            onChange={(e) =>
              setProfileForm({ ...profileForm, avatarUrl: e.target.value || null })
            }
          />
        </div>
        <div>
          <label htmlFor="m1-email" className="block text-xs font-semibold mb-1">
            Email liên hệ
          </label>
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
          <label htmlFor="m1-summary" className="block text-xs font-semibold mb-1">
            Tóm tắt bản thân (Tiếng Việt)
          </label>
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
          <label htmlFor="m1-goal" className="block text-xs font-semibold mb-1">
            Mục tiêu nghề nghiệp (Tiếng Việt)
          </label>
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
  );
}
