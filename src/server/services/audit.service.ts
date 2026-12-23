import { computeAuditEntryHash } from "@/lib/crypto-core";
import type { SessionUser } from "@/lib/auth";
import { getPortfolioRepository, type PortfolioRepository } from "@/server/adapters";

export interface AuditChainVerificationResult {
  valid: boolean;
  totalEntries: number;
  headHash: string | null;
  brokenIds: string[];
}

export async function appendAudit(
  actor: SessionUser,
  action: string,
  target: string,
  detail: string,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  const createdAtIso = new Date().toISOString();
  const prevHash = await repo.getLatestAuditHash();
  const entryHash = computeAuditEntryHash({
    prevHash,
    action,
    actorRole: actor.role,
    actorName: actor.fullName,
    target,
    detail,
    createdAtIso,
  });

  await repo.appendAuditEntry({
    actorId: actor.userId,
    actorName: actor.fullName,
    actorRole: actor.role,
    action,
    target,
    detail,
    prevHash,
    entryHash,
    createdAtIso,
  });
}

export async function verifyAuditLogChain(
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<AuditChainVerificationResult> {
  const orderedLogs = await repo.getOrderedAuditLogs();

  let expectedPrev = "GENESIS";
  const brokenIds: string[] = [];
  let headHash: string | null = null;

  for (const row of orderedLogs) {
    const computed = computeAuditEntryHash({
      prevHash: expectedPrev,
      action: row.action,
      actorRole: row.actorRole,
      actorName: row.actorName,
      target: row.target,
      detail: row.detail,
      createdAtIso: row.createdAt,
    });
    if (row.prevHash !== expectedPrev || row.entryHash !== computed) {
      brokenIds.push(row.id);
    }
    expectedPrev = row.entryHash || computed;
    headHash = row.entryHash || null;
  }

  return {
    valid: brokenIds.length === 0,
    totalEntries: orderedLogs.length,
    headHash,
    brokenIds,
  };
}
