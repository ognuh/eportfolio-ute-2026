import React from "react";
import { redirect } from "next/navigation";
import { getCachedCurrentSession } from "@/lib/auth";
import { getCachedPortfolioSnapshot } from "@/lib/store";
import { AdminWorkspace } from "@/features/admin/components/AdminWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCachedCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "ADMIN") {
    redirect("/verifier");
  }

  const snapshot = await getCachedPortfolioSnapshot();
  return <AdminWorkspace initialSnapshot={snapshot} />;
}
