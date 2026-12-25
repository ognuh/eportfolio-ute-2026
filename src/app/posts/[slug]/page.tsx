import React from "react";
import { notFound } from "next/navigation";
import { getPublicPortfolioSnapshot } from "@/lib/store";
import { PostDetailClient } from "@/features/portfolio/components/PostDetailClient";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const snapshot = await getPublicPortfolioSnapshot();
  const post = snapshot.posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <PostDetailClient
      post={post}
      domainName={snapshot.profile.domainName}
      authorName={snapshot.profile.fullName}
      classNameLabel={snapshot.profile.className}
    />
  );
}
