import { isPostgresConfigured } from "@/lib/prisma";
import { JsonFallbackRepository } from "./json-fallback.repository";
import { PrismaPortfolioRepository } from "./prisma.repository";
import type { PortfolioRepository } from "./types";

let prismaRepoInstance: PrismaPortfolioRepository | null = null;
let jsonRepoInstance: JsonFallbackRepository | null = null;

export function getPortfolioRepository(): PortfolioRepository {
  if (isPostgresConfigured()) {
    if (!prismaRepoInstance) {
      prismaRepoInstance = new PrismaPortfolioRepository();
    }
    return prismaRepoInstance;
  }
  if (!jsonRepoInstance) {
    jsonRepoInstance = new JsonFallbackRepository();
  }
  return jsonRepoInstance;
}

export { JsonFallbackRepository } from "./json-fallback.repository";
export { PrismaPortfolioRepository } from "./prisma.repository";
export type * from "./types";
