import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { resetDemoDatabase } from "@/lib/store";

export async function POST() {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Quản trị (Admin) mới được khôi phục dữ liệu demo." },
      { status: 403 }
    );
  }

  try {
    await resetDemoDatabase(session);
    return NextResponse.json({ ok: true, message: "Đã khôi phục dữ liệu demo mặc định." });
  } catch {
    return NextResponse.json(
      { error: "Không thể khôi phục dữ liệu demo." },
      { status: 500 }
    );
  }
}
