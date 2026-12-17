import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { invalidatePortfolioCache, resetDemoDatabase } from "@/lib/store";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Quản trị (Admin) mới được khôi phục dữ liệu demo." },
      { status: 403 }
    );
  }

  try {
    await resetDemoDatabase(session);
    invalidatePortfolioCache();
    return NextResponse.json({ ok: true, message: "Đã khôi phục dữ liệu demo mặc định." });
  } catch (err) {
    console.error("[admin/reset] Error:", err);
    return NextResponse.json(
      { error: "Không thể khôi phục dữ liệu demo." },
      { status: 500 }
    );
  }
}
