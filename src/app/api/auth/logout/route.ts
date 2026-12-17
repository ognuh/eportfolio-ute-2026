import { NextRequest, NextResponse } from "next/server";
import { revokeCurrentSession } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}
