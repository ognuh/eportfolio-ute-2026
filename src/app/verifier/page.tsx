import React from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getPortfolioSnapshot, inspectVerificationByCode } from "@/lib/store";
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
  const enriched = await Promise.all(
    snapshot.verifications.map(async (v) => {
      const check = await inspectVerificationByCode(v.verifyCode);
      const fallbackState = v.status === "VERIFIED" ? ("VALID" as const) : v.status;
      return {
        ...v,
        integrityState: check?.integrityState ?? fallbackState,
      };
    })
  );

  return (
    <VerifierClient
      initialItems={enriched}
      verifierName={`${session.fullName} (${session.title})`}
    />
  );
}
