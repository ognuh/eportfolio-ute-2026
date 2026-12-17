import { NextRequest, NextResponse } from "next/server";
import { inspectVerificationByCode } from "@/lib/store";
import { buildVerifiableCredentialJsonLd } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const result = await inspectVerificationByCode(code);
  if (!result) {
    return NextResponse.json(
      { error: "Không tìm thấy minh chứng với mã xác thực này." },
      { status: 404 }
    );
  }

  const credentialJsonLd = buildVerifiableCredentialJsonLd(
    result.verification,
    result.profile.fullName,
    result.profile.domainName
  );

  return NextResponse.json({
    ...result,
    credentialJsonLd,
  });
}
