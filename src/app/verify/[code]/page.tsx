import React from "react";
import { notFound } from "next/navigation";
import { inspectPublicVerificationByCode } from "@/lib/store";
import { buildVerifiableCredentialJsonLd } from "@/lib/crypto";
import { VerifyDetailClient } from "@/components/VerifyDetailClient";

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
    <VerifyDetailClient
      verification={result.verification}
      integrityState={result.integrityState}
      hashMatches={result.hashMatches}
      signatureValid={result.signatureValid}
      recomputedHash={result.recomputedHash}
      credentialJsonLd={credentialJsonLd}
    />
  );
}
