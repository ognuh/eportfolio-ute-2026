import { NextResponse } from "next/server";
import { getPortfolioSnapshot } from "@/lib/store";
import { getDidWebId, getVerificationMethodId } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getPortfolioSnapshot();
    return NextResponse.json({
      ...snapshot,
      didWeb: getDidWebId(snapshot.profile.domainName),
      publicKeyId: getVerificationMethodId(snapshot.profile.domainName),
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể tải dữ liệu e-Portfolio. Vui lòng thử tải lại trang." },
      { status: 500 }
    );
  }
}
