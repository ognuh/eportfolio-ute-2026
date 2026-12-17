import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import {
  decideVerification,
  evaluateVerificationOnSnapshot,
  getPortfolioSnapshot,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getPortfolioSnapshot();
    const enriched = snapshot.verifications.map((v) => {
      const result = evaluateVerificationOnSnapshot(snapshot, v.verifyCode);
      return {
        ...v,
        integrityState: result?.integrityState || v.status,
        hashMatches: result?.hashMatches ?? false,
        signatureValid: result?.signatureValid ?? false,
        recomputedHash: result?.recomputedHash || v.payloadHash,
      };
    });
    return NextResponse.json({ verifications: enriched });
  } catch {
    return NextResponse.json(
      { error: "Không thể tải danh sách chứng thực." },
      { status: 500 }
    );
  }
}

const decideSchema = z.object({
  verifyCode: z.string().min(4),
  decision: z.enum(["VERIFIED", "REJECTED"]),
  note: z.string().max(400).default(""),
});

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || session.role !== "VERIFIER") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Người xác thực (Verifier) mới được ký duyệt minh chứng." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = decideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Yêu cầu xác thực không hợp lệ." },
        { status: 400 }
      );
    }

    const updated = await decideVerification(
      parsed.data.verifyCode,
      parsed.data.decision,
      parsed.data.note,
      session
    );
    return NextResponse.json({ verification: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Không thể xử lý ký xác thực.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
