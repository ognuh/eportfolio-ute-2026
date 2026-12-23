import React from "react";
import type { Metadata } from "next";
import { getPublicSiteChromeMeta } from "@/lib/store";
import { getDidWebId } from "@/lib/crypto";
import { BlueprintWorkspace } from "@/features/blueprint/components/BlueprintWorkspace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Phác thảo Vòng 1 & Kiến trúc | e-Portfolio 2026",
  description:
    "Sơ đồ trang, wireframe 01 trang Dashboard M1-M7, kiến trúc phân quyền 3 vai trò và luồng ký số Ed25519 cho Vòng 1 e-Portfolio 2026.",
};

export default async function BlueprintPage() {
  const chromeMeta = await getPublicSiteChromeMeta();
  const didWeb = getDidWebId(chromeMeta.domainName);
  return (
    <BlueprintWorkspace
      domainName={chromeMeta.domainName}
      didWeb={didWeb}
    />
  );
}
