import React from "react";
import { getPublicPortfolioSnapshot } from "@/lib/store";
import { CvPrintClient } from "@/components/CvPrintClient";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const snapshot = await getPublicPortfolioSnapshot();
  return <CvPrintClient snapshot={snapshot} />;
}
