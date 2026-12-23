import React from "react";
import { getPublicPortfolioSnapshot } from "@/lib/store";
import { getDidWebId, getVerificationMethodId } from "@/lib/crypto";
import { PortfolioWorkspace } from "@/features/portfolio/components/PortfolioWorkspace";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await getPublicPortfolioSnapshot();
  const didWeb = getDidWebId(snapshot.profile.domainName);
  const publicKeyId = getVerificationMethodId(snapshot.profile.domainName);

  return (
    <PortfolioWorkspace
      snapshot={snapshot}
      didWeb={didWeb}
      publicKeyId={publicKeyId}
    />
  );
}
