import React from "react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8"
    >
      <span className="sr-only">Đang tải nội dung trang...</span>
      <div className="space-y-3 max-w-2xl">
        <div
          className="h-3.5 w-36 rounded"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        />
        <div
          className="h-10 w-3/4 rounded-md"
          style={{ backgroundColor: "var(--bg-surface)" }}
        />
        <div
          className="h-4 w-2/3 rounded"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div
          className="md:col-span-4 h-56 rounded-lg border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        />
        <div
          className="md:col-span-8 h-56 rounded-lg border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        />
      </div>
    </div>
  );
}
