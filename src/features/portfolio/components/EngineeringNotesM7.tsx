import React from "react";
import Link from "next/link";
import type { Locale, PostRecord } from "@/types/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";

interface EngineeringNotesM7Props {
  posts: PostRecord[];
  locale: Locale;
}

export function EngineeringNotesM7({
  posts,
  locale,
}: EngineeringNotesM7Props) {
  return (
    <section
      id="m7-nhat-ky"
      aria-labelledby="m7-heading"
      className="scroll-mt-24 scroll-reveal space-y-6"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M7</span> /{" "}
            {locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}
          </p>
          <h2 id="m7-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Bài viết chia sẻ kiến thức và quá trình học tập"
              : "Latest technical notes and learning journal"}
          </h2>
        </div>
        <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
          <span className="font-mono-tech">{posts.length}</span>{" "}
          {locale === "vi" ? "bài viết" : "posts"}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có bài viết nào. Đăng nhập trang Quản trị (/admin) để viết nhật ký học tập."
            : "No posts published yet. Sign in to Admin (/admin) to write a technical note."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {posts.map((post) => (
            <SpotlightCard
              as="article"
              key={post.id}
              className="monograph-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5 flex-1">
                <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                  {post.publishedAt}
                </p>
                <h3
                  className="text-lg font-bold leading-snug tracking-tight"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <Link
                    href={`/posts/${encodeURIComponent(post.slug)}`}
                    className="hover:underline underline-offset-4"
                    style={{
                      viewTransitionName: `post-title-${post.slug.replace(/[^a-zA-Z0-9_-]/g, "")}`,
                    }}
                  >
                    {locale === "vi" ? post.titleVi : post.titleEn}
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi" ? post.excerptVi : post.excerptEn}
                </p>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-medium"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/posts/${encodeURIComponent(post.slug)}`}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 shrink-0"
                  style={{ color: "var(--accent-seal)" }}
                >
                  {locale === "vi" ? "Đọc bài viết" : "Read note"}
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* Post-Competition Maintenance Roadmap (Round 3 Sustainability Criterion) */}
      <div className="dossier-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-0.5">
            <p className="label-eyebrow text-[11px]" style={{ color: "var(--accent-seal)" }}>
              {locale === "vi"
                ? "Kế hoạch duy trì & phát triển sau Cuộc thi"
                : "Post-Competition Sustainability Roadmap"}
            </p>
            <h3 className="text-sm font-bold" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Lộ trình vận hành phamhung08.id.vn gắn chu kỳ 3 năm miễn phí tên miền .id.vn (2027 - 2030)"
                : "Operating phamhung08.id.vn across the 3-year free .id.vn lifecycle (2027 - 2030)"}
            </h3>
          </div>
          <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
            2027 -&gt; 2030
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div
            className="rounded-xl border p-4 space-y-1.5"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <p className="font-bold" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">2027</span>{" "}
              <span>{locale === "vi" ? "(Năm 2 ĐH)" : "(Year 2)"}</span>
            </p>
            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Cập nhật định kỳ đồ án Mạng máy tính & Hệ điều hành qua /admin, xoay vòng khóa Ed25519 định kỳ và bổ sung báo cáo lab CTF có chữ ký số."
                : "Log Computer Networks & OS coursework via /admin, practice periodic Ed25519 key rotation, and publish signed CTF lab write-ups."}
            </p>
          </div>
          <div
            className="rounded-xl border p-4 space-y-1.5"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <p className="font-bold" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">2028</span>{" "}
              <span>{locale === "vi" ? "(Năm 3 ĐH)" : "(Year 3)"}</span>
            </p>
            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Dùng trực tiếp /cv (mẫu ATS + link PDF bấm được) và Hộ chiếu .jsonld để ứng tuyển thực tập An toàn thông tin và gửi cho mentor kiểm chứng."
                : "Use /cv (ATS template with clickable PDF links) and the .jsonld passport for Security Engineering internship applications."}
            </p>
          </div>
          <div
            className="rounded-xl border p-4 space-y-1.5"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <p className="font-bold" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">2029 - 2030</span>{" "}
              <span>{locale === "vi" ? "(Tốt nghiệp)" : "(Graduation)"}</span>
            </p>
            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Lưu trữ trọn bộ đồ án tốt nghiệp, chứng chỉ chuyên ngành và duy trì chuỗi AuditLog xuyên suốt 4 năm đại học trên tên miền phamhung08.id.vn."
                : "Archive capstone thesis, professional certifications, and a continuous 4-year verifiable AuditLog on phamhung08.id.vn."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
