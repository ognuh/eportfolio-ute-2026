import bcrypt from "bcryptjs";
import type { UserRecord } from "@/types/portfolio";
import { getPortfolioRepository, type PortfolioRepository } from "@/server/adapters";

const DUMMY_BCRYPT_HASH = bcrypt.hashSync("dummy-timing-shield-ute-2026", 10);

export async function authenticateUser(
  email: string,
  password: string,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const user = await repo.findUserByEmail(normalized);
  if (!user) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    return null;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  return valid ? user : null;
}
