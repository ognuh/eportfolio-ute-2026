"use client";

import React, { useState } from "react";

interface ProjectPreviewImageProps {
  slug: string;
  title: string;
}

const PROJECT_PREVIEW_MAP: Record<string, string> = {
  "tu-van-tam-ly-hoc-duong": "/projects/tu-van-tam-ly.jpg",
  "vision-arcade": "/projects/vision-arcade.jpg",
};

export function ProjectPreviewImage({ slug, title }: ProjectPreviewImageProps) {
  const [failed, setFailed] = useState(false);
  const src = PROJECT_PREVIEW_MAP[slug];

  if (!src || failed) return null;

  return (
    <div
      className="aspect-[16/10] w-full rounded-md border overflow-hidden"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Local verified project screenshot with dynamic fallback */}
      <img
        src={src}
        alt={`Giao diện sản phẩm thực tế ${title}`}
        width={1200}
        height={750}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-top block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.015]"
      />
    </div>
  );
}
