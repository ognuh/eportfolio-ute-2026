import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyAuditLogChain } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "VERIFIER")) {
    return NextResponse.json(
      { error: "Chỉ Quản trị viên hoặc Người xác thực mới có quyền kiểm tra chuỗi nhật ký." },
      { status: 403 }
    );
  }

  try {
    const result = await verifyAuditLogChain();
    return NextResponse.json(result);
  } catch (err) {
    console.error("[admin/audit-verify] Error:", err);
    return NextResponse.json(
      { error: "Không thể kiểm tra chuỗi băm nhật ký kiểm toán." },
      { status: 500 }
    );
  }
}
