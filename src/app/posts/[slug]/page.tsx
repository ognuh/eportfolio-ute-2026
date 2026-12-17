import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const snapshot = await getPortfolioSnapshot();
  const post = snapshot.posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <Link
          href="/#m7-nhat-ky"
          className="min-h-[44px] inline-flex items-center text-sm font-semibold underline underline-offset-4"
          style={{ color: "var(--brand-primary)" }}
        >
          Quay lại Dashboard M7
        </Link>
      </div>

      <header className="space-y-3 border-b pb-6" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
            {post.publishedAt}
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono-tech text-[11px]"
              style={{ color: "var(--accent-seal)" }}
            >
              #{tag}
            </span>
          ))}
        </div>
        <h1 className="heading-hero" style={{ color: "var(--ink-primary)" }}>
          {post.titleVi}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {post.excerptVi}
        </p>
      </header>

      <div
        className="pt-2 space-y-4 text-sm sm:text-base whitespace-pre-line leading-relaxed"
        style={{ color: "var(--ink-primary)" }}
      >
        {post.contentVi}
      </div>
    </article>
  );
}
