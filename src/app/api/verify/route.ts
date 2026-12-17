import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import {
  decideVerification,
  evaluateVerificationOnSnapshot,
  getPortfolioSnapshot,
  invalidatePortfolioCache,
} from "@/lib/store";
import { parseJsonBodyWithLimit, verifySameOrigin } from "@/lib/security";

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
  } catch (err) {
    console.error("[api/verify GET] Error:", err);
    return NextResponse.json(
      { error: "Không thể tải danh sách chứng thực." },
      { status: 500 }
    );
  }
}

const decideSchema = z.object({
  verifyCode: z.string().min(4).max(64),
  decision: z.enum(["VERIFIED", "REJECTED"]),
  note: z.string().max(400).default(""),
});

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req, { requireJson: true });
  if (originErr) return originErr;

  const session = await getCurrentSession();
  if (!session || session.role !== "VERIFIER") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Người xác thực (Verifier) mới được ký duyệt minh chứng." },
      { status: 403 }
    );
  }

  const parsedBody = await parseJsonBodyWithLimit(req, 32768);
  if (parsedBody.errorResponse) return parsedBody.errorResponse;

  try {
    const parsed = decideSchema.safeParse(parsedBody.data);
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
    invalidatePortfolioCache(parsed.data.verifyCode);
    return NextResponse.json({ verification: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "Không tìm thấy mã xác thực này.") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("[api/verify POST] Error:", err);
    return NextResponse.json(
      { error: "Không thể xử lý ký xác thực. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
