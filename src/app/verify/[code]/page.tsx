import React from "react";
import { notFound } from "next/navigation";
import { inspectPublicVerificationByCode } from "@/lib/store";
import { buildVerifiableCredentialJsonLd } from "@/lib/crypto";
import { VerifyDetailWorkspace } from "@/features/verification/components/VerifyDetailWorkspace";

export const dynamic = "force-dynamic";

export default async function VerifyDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const result = await inspectPublicVerificationByCode(code);
  if (!result) {
    notFound();
  }

  const credentialJsonLd = buildVerifiableCredentialJsonLd(
    result.verification,
    result.profile.fullName,
    result.profile.domainName
  );

  return (
    <VerifyDetailWorkspace
      verification={result.verification}
      canonicalPayload={result.canonicalPayload}
      domainName={result.profile.domainName}
      integrityState={result.integrityState}
      hashMatches={result.hashMatches}
      signatureValid={result.signatureValid}
      recomputedHash={result.recomputedHash}
      credentialJsonLd={credentialJsonLd}
    />
  );
}
