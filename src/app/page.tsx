import React from "react";
import { getCachedPortfolioSnapshot } from "@/lib/store";
import { getDidWebId, getVerificationMethodId } from "@/lib/crypto";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await getCachedPortfolioSnapshot();
  const didWeb = getDidWebId(snapshot.profile.domainName);
  const publicKeyId = getVerificationMethodId(snapshot.profile.domainName);

  return (
    <DashboardClient
      snapshot={snapshot}
      didWeb={didWeb}
      publicKeyId={publicKeyId}
    />
  );
}
