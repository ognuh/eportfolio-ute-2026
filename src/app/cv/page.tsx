import React from "react";
import { getCachedPortfolioSnapshot } from "@/lib/store";
import { CvPrintClient } from "@/components/CvPrintClient";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const snapshot = await getCachedPortfolioSnapshot();
  return <CvPrintClient snapshot={snapshot} />;
}
