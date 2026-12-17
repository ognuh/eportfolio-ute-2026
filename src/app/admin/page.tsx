import React from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getPortfolioSnapshot } from "@/lib/store";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "ADMIN") {
    redirect("/verifier");
  }

  const snapshot = await getPortfolioSnapshot();
  return <AdminClient initialSnapshot={snapshot} />;
}
