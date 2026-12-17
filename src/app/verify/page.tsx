import React from "react";
import type { Metadata } from "next";
import { evaluateVerificationOnSnapshot, getCachedPortfolioSnapshot } from "@/lib/store";
import { getDidWebId } from "@/lib/crypto";
import { VerifyIndexClient } from "@/components/VerifyIndexClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cổng Xác Thực Minh Chứng | e-Portfolio 2026",
  description:
    "Tra cứu mã xác thực, kiểm tra chữ ký số Ed25519 và tính mã băm SHA-256 minh chứng.",
};

export default async function VerifyIndexPage() {
  const snapshot = await getCachedPortfolioSnapshot();
  const enriched = snapshot.verifications.map((v) => {
    const check = evaluateVerificationOnSnapshot(snapshot, v.verifyCode);
    const fallbackState = v.status === "VERIFIED" ? ("VALID" as const) : v.status;
    return {
      ...v,
      integrityState: check?.integrityState ?? fallbackState,
    };
  });

  return (
    <VerifyIndexClient
      verifications={enriched}
      didWeb={getDidWebId(snapshot.profile.domainName)}
    />
  );
}
