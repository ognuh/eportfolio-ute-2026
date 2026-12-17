import React from "react";
import { getPortfolioSnapshot } from "@/lib/store";
import { CvPrintClient } from "@/components/CvPrintClient";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const snapshot = await getPortfolioSnapshot();
  return <CvPrintClient snapshot={snapshot} />;
}
