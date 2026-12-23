import type { PortfolioSnapshot } from "@/types/portfolio";

export type AdminTab = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "AUDIT";

export const LEVEL_LABELS: Record<number, string> = {
  1: "Bậc 1 (Cơ bản)",
  2: "Bậc 2 (Cơ bản)",
  3: "Bậc 3 (Trung cấp)",
  4: "Bậc 4 (Trung cấp)",
  5: "Bậc 5 (Nâng cao)",
  6: "Bậc 6 (Nâng cao)",
  7: "Bậc 7 (Chuyên sâu)",
  8: "Bậc 8 (Chuyên sâu)",
};

export interface AdminTabSharedProps {
  snapshot: PortfolioSnapshot;
  busy: boolean;
  saveEntity: (
    entity: string,
    data: Record<string, unknown>,
    successText: string
  ) => Promise<boolean>;
  deleteEntity: (entity: string, id: string) => Promise<void>;
  clearFeedback: () => void;
}
