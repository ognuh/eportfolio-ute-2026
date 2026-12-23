"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PostRecord } from "@/types/portfolio";
import type { AdminTabSharedProps } from "../types";

export function PostsTabM7({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [postEditId, setPostEditId] = useState<string | null>(null);
  const [postSlug, setPostSlug] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postTags, setPostTags] = useState("An toàn thông tin, e-Portfolio");

  const clearForm = () => {
    setPostEditId(null);
    setPostSlug("");
    setPostTitle("");
    setPostExcerpt("");
    setPostContent("");
    setPostTags("An toàn thông tin, e-Portfolio");
  };

  const startEdit = (item: PostRecord) => {
    setPostEditId(item.id);
    setPostSlug(item.slug);
    setPostTitle(item.titleVi);
    setPostExcerpt(item.excerptVi);
    setPostContent(item.contentVi);
    setPostTags(item.tags.join(", "));
    clearFeedback();
  };

  return (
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
              tags: postTags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
              publishedAt: existing ? existing.publishedAt : new Date().toISOString().slice(0, 10),
              isPlaceholder: false,
            },
            postEditId ? "Đã cập nhật bài viết M7." : "Đã xuất bản bài viết M7."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {postEditId ? "Chỉnh sửa bài viết M7" : "Viết bài mới cho Nhật ký M7"}
          </h2>
          {postEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m7-title" className="block text-xs font-semibold mb-1">
            Tiêu đề bài viết
          </label>
          <input
            id="m7-title"
            required
            className="input-field"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m7-excerpt" className="block text-xs font-semibold mb-1">
            Tóm tắt ngắn
          </label>
          <input
            id="m7-excerpt"
            required
            className="input-field"
            value={postExcerpt}
            onChange={(e) => setPostExcerpt(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m7-content" className="block text-xs font-semibold mb-1">
            Nội dung bài viết
          </label>
          <textarea
            id="m7-content"
            required
            rows={5}
            className="input-field"
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m7-tags" className="block text-xs font-semibold mb-1">
            Thẻ (phân cách bằng dấu phẩy)
          </label>
          <input
            id="m7-tags"
            required
            className="input-field"
            value={postTags}
            onChange={(e) => setPostTags(e.target.value)}
          />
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
            <div
              key={p.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="text-sm space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {p.titleVi}
                </p>
                <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                  {p.publishedAt} | /posts/{p.slug}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link href={`/posts/${encodeURIComponent(p.slug)}`} className="btn-ghost text-xs">
                  Đọc
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(p)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("POST", p.id)}
                  className="btn-secondary text-xs"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
