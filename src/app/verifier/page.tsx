import React from "react";
import { redirect } from "next/navigation";
import { getCachedCurrentSession } from "@/lib/auth";
import { evaluateVerificationOnSnapshot, getCachedPortfolioSnapshot } from "@/lib/store";
import { VerifierClient } from "@/components/VerifierClient";

export const dynamic = "force-dynamic";

export default async function VerifierPage() {
  const session = await getCachedCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "VERIFIER") {
    redirect("/admin");
  }

  const snapshot = await getCachedPortfolioSnapshot();
  const enriched = snapshot.verifications.map((v) => {
    const check = evaluateVerificationOnSnapshot(snapshot, v.verifyCode);
    const fallbackState = v.status === "VERIFIED" ? ("VALID" as const) : v.status;
    return {
      ...v,
      integrityState: check?.integrityState ?? fallbackState,
      hashMatches: check?.hashMatches ?? true,
      recomputedHash: check?.recomputedHash ?? v.payloadHash,
    };
  });

  return (
    <VerifierClient
      initialItems={enriched}
      verifierName={`${session.fullName} (${session.title})`}
    />
  );
}
