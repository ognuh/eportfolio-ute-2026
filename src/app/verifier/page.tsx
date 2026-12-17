import React from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { evaluateVerificationOnSnapshot, getPortfolioSnapshot } from "@/lib/store";
import { VerifierClient } from "@/components/VerifierClient";

export const dynamic = "force-dynamic";

export default async function VerifierPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "VERIFIER") {
    redirect("/admin");
  }

  const snapshot = await getPortfolioSnapshot();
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
