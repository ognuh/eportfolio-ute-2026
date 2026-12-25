"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import type { PostRecord } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";

interface PostDetailClientProps {
  post: PostRecord;
  domainName: string;
  authorName: string;
  classNameLabel: string;
}

export function PostDetailClient({
  post,
  domainName,
  authorName,
  classNameLabel,
}: PostDetailClientProps) {
  const { locale, recordIntent } = useAppContext();
  const isEn = locale === "en";

  useEffect(() => {
    recordIntent("read_post");
  }, [recordIntent]);

  const title = isEn ? post.titleEn : post.titleVi;
  const excerpt = isEn ? post.excerptEn : post.excerptVi;
  const content = isEn ? post.contentEn : post.contentVi;

  const paragraphs = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#m7-nhat-ky"
          className="min-h-[44px] inline-flex items-center text-sm font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
          style={{ color: "var(--brand-primary)" }}
        >
          {isEn ? "Back to M7 Engineering Notes" : "Quay lại Nhật ký M7"}
        </Link>
        <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
          {domainName} / M7
        </span>
      </div>

      <header
        className="space-y-4 border-b pb-7"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
            {post.publishedAt}
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-medium"
              style={{ color: "var(--accent-seal)" }}
            >
              #{tag}
            </span>
          ))}
        </div>
        <h1
          className="heading-hero text-balance"
          style={{
            color: "var(--ink-primary)",
            viewTransitionName: `post-title-${post.slug.replace(/[^a-zA-Z0-9_-]/g, "")}`,
          }}
        >
          {title}
        </h1>
        <p
          className="text-base leading-relaxed max-w-[66ch]"
          style={{ color: "var(--ink-secondary)" }}
        >
          {excerpt}
        </p>
      </header>

      <div
        className="space-y-5 text-[15px] sm:text-base leading-[1.75] max-w-[66ch]"
        style={{ color: "var(--ink-primary)" }}
      >
        {paragraphs.map((block, index) => (
          <p key={index} className="whitespace-pre-line">
            {block}
          </p>
        ))}
      </div>

      <footer
        className="pt-6 border-t flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
          {authorName} ({classNameLabel})
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/verify" className="btn-secondary text-xs">
            {isEn ? "Verification Portal" : "Mở Cổng xác thực"}
          </Link>
          <Link href="/" className="btn-primary text-xs">
            {isEn ? "Back to Portfolio" : "Về trang hồ sơ"}
          </Link>
        </div>
      </footer>
    </article>
  );
}
