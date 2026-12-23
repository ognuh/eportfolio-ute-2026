import React, { useMemo } from "react";
import Link from "next/link";
import type { ActivityRecord, Locale } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";

interface ActivitiesTimelineM6Props {
  activities: ActivityRecord[];
  locale: Locale;
}

export function ActivitiesTimelineM6({
  activities,
  locale,
}: ActivitiesTimelineM6Props) {
  const groupedActivities = useMemo(() => {
    const map = new Map<number, ActivityRecord[]>();
    for (const act of activities) {
      const list = map.get(act.year) || [];
      list.push(act);
      map.set(act.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [activities]);

  return (
    <section
      id="m6-hoat-dong"
      aria-labelledby="m6-heading"
      className="scroll-mt-24 scroll-reveal space-y-6"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M6</span> /{" "}
            {locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}
          </p>
          <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Danh sách hoạt động, CLB và trải nghiệm theo năm"
              : "Activities, clubs, and experience by year"}
          </h2>
        </div>
        <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
          <span className="font-mono-tech">{activities.length}</span>{" "}
          {locale === "vi" ? "hoạt động" : "records"}
        </span>
      </div>

      {groupedActivities.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
            : "No activities yet. Add entries in Admin (/admin)."}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedActivities.map(([year, items]) => (
            <div
              key={year}
              className="grid grid-cols-1 md:grid-cols-[88px_minmax(0,1fr)] gap-4 sm:gap-6 items-start"
            >
              <div className="pt-0.5">
                <span
                  className="font-mono-tech tabular-nums text-base font-bold"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {year}
                </span>
              </div>
              <div
                className="divide-y border-t md:border-t-0"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                {items.map((act) => (
                  <div
                    key={act.id}
                    className="py-5 first:pt-0 space-y-1.5"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                        {act.category} / {act.organization}
                      </span>
                      <VerificationBadge status={act.verifyStatus} locale={locale} />
                    </div>
                    <h3 className="text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                      {locale === "vi" ? act.titleVi : act.titleEn}
                    </h3>
                    <p className="text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                      {locale === "vi" ? act.roleVi : act.roleEn}
                    </p>
                    <p
                      className="text-sm leading-relaxed max-w-[66ch]"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {locale === "vi" ? act.summaryVi : act.summaryEn}
                    </p>
                    {act.verifyCode && (
                      <div className="pt-1">
                        <Link
                          href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                          className="text-xs font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--ink-primary)" }}
                        >
                          {locale === "vi"
                            ? `Xem biên bản xác thực (${act.verifyCode})`
                            : `Inspect verification (${act.verifyCode})`}
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
