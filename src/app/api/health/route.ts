import { NextResponse } from "next/server";
import { checkStorageHealth } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const started = Date.now();
    const health = await checkStorageHealth();
    return NextResponse.json({
      status: "ok",
      storageEngine: health.storageEngine,
      postgresConfigured: health.postgresConfigured,
      domain: health.domain,
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Không thể kết nối kho dữ liệu." },
      { status: 500 }
    );
  }
}
