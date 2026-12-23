import React from "react";
import { getPublicPortfolioSnapshot } from "@/lib/store";
import { CvStudioWorkspace } from "@/features/cv/components/CvStudioWorkspace";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const snapshot = await getPublicPortfolioSnapshot();
  return <CvStudioWorkspace snapshot={snapshot} />;
}
