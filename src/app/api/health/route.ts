import { NextResponse } from "next/server";
import { isPostgresConfigured } from "@/lib/prisma";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const started = Date.now();
    const snapshot = await getPortfolioSnapshot();
    return NextResponse.json({
      status: "ok",
      storageEngine: snapshot.storageEngine,
      postgresConfigured: isPostgresConfigured(),
      domain: snapshot.profile.domainName,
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
