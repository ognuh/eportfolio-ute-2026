import { NextResponse } from "next/server";
import { buildDidDocument } from "@/lib/crypto";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getPortfolioSnapshot();
  const doc = buildDidDocument(snapshot.profile.domainName);
  return NextResponse.json(doc, {
    headers: {
      "Content-Type": "application/did+ld+json; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
