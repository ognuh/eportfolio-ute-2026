"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import type { Locale } from "@/types/portfolio";

interface CandidateAvatarProps {
  avatarUrl?: string | null;
  monogram: string;
  fullName: string;
  locale?: Locale;
  sizeClass?: string;
  textSizeClass?: string;
  className?: string;
}

export function CandidateAvatar({
  avatarUrl,
  monogram,
  fullName,
  locale = "vi",
  sizeClass = "w-12 h-12",
  textSizeClass = "text-xs",
  className = "",
}: CandidateAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  const cleanUrl = avatarUrl?.trim();
  const showImage = Boolean(cleanUrl && !failed);
  const isLocalAsset = Boolean(cleanUrl && cleanUrl.startsWith("/"));
  const altText =
    locale === "vi"
      ? `Ảnh chân dung ${fullName}`
      : `Portrait of ${fullName}`;

  if (showImage) {
    return (
      <div
        className={`${sizeClass} rounded-2xl border overflow-hidden shrink-0 relative ${className}`.trim()}
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {isLocalAsset ? (
          <Image
            src={cleanUrl!}
            alt={altText}
            fill
            sizes="96px"
            priority
            onError={() => setFailed(true)}
            className="object-cover object-top"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element -- External admin-supplied avatar URL */
          <img
            src={cleanUrl!}
            alt={altText}
            width={80}
            height={80}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-top block"
          />
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={altText}
      className={`${sizeClass} rounded-2xl border flex items-center justify-center font-mono-tech ${textSizeClass} font-bold tracking-tight shrink-0 ${className}`.trim()}
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
        color: "var(--ink-primary)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {monogram}
    </div>
  );
}
