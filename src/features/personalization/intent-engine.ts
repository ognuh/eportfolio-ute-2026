export type AdaptiveLens = "JUDGE" | "RECRUITER" | "ENGINEER";
export type LensMode = "auto" | "manual";

export type IntentSignal =
  | "flip_pass"
  | "tamper_test"
  | "open_verify"
  | "open_blueprint"
  | "copy_email"
  | "open_cv"
  | "fast_scroll"
  | "click_radar"
  | "open_architecture"
  | "open_stage_lab"
  | "read_post";

export interface IntentScores {
  JUDGE: number;
  RECRUITER: number;
  ENGINEER: number;
}

export const INITIAL_INTENT_SCORES: IntentScores = {
  JUDGE: 1.0,
  RECRUITER: 0.6,
  ENGINEER: 0.6,
};

const SIGNAL_WEIGHTS: Record<IntentSignal, Partial<IntentScores>> = {
  flip_pass: { JUDGE: 2.2, ENGINEER: 1.0 },
  tamper_test: { JUDGE: 3.5, ENGINEER: 1.4 },
  open_verify: { JUDGE: 3.2, ENGINEER: 1.0 },
  open_blueprint: { JUDGE: 2.8, ENGINEER: 1.4 },
  copy_email: { RECRUITER: 3.8 },
  open_cv: { RECRUITER: 3.6, JUDGE: 0.8 },
  fast_scroll: { RECRUITER: 0.8 },
  click_radar: { ENGINEER: 2.0, JUDGE: 1.4 },
  open_architecture: { ENGINEER: 3.2 },
  open_stage_lab: { ENGINEER: 3.8 },
  read_post: { ENGINEER: 3.0 },
};

export function parseLensParam(raw: string | null | undefined): AdaptiveLens | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "judge" || normalized === "bgk" || normalized === "jury") return "JUDGE";
  if (normalized === "recruiter" || normalized === "hr" || normalized === "cv") return "RECRUITER";
  if (normalized === "engineer" || normalized === "dev" || normalized === "tech") return "ENGINEER";
  return null;
}

export function inferInitialLensScores(
  lensParam?: string | null,
  referrer?: string | null
): IntentScores {
  const scores: IntentScores = { ...INITIAL_INTENT_SCORES };
  const fromParam = parseLensParam(lensParam);
  if (fromParam) {
    scores[fromParam] += 6.0;
    return scores;
  }

  const ref = (referrer || "").toLowerCase();
  if (ref.includes("github.com") || ref.includes("dev.to") || ref.includes("stackoverflow")) {
    scores.ENGINEER += 2.6;
  } else if (ref.includes("linkedin.com") || ref.includes("topcv") || ref.includes("itviec")) {
    scores.RECRUITER += 2.8;
  } else if (ref.includes("vnnic") || ref.includes("ute.udn.vn") || ref.includes("id.vn")) {
    scores.JUDGE += 2.4;
  }
  return scores;
}

export function applyIntentSignal(current: IntentScores, signal: IntentSignal): IntentScores {
  const delta = SIGNAL_WEIGHTS[signal];
  if (!delta) return current;
  return {
    JUDGE: Number((current.JUDGE + (delta.JUDGE || 0)).toFixed(2)),
    RECRUITER: Number((current.RECRUITER + (delta.RECRUITER || 0)).toFixed(2)),
    ENGINEER: Number((current.ENGINEER + (delta.ENGINEER || 0)).toFixed(2)),
  };
}

export function resolveWinningLens(scores: IntentScores): AdaptiveLens {
  if (scores.RECRUITER > scores.JUDGE && scores.RECRUITER >= scores.ENGINEER) {
    return "RECRUITER";
  }
  if (scores.ENGINEER > scores.JUDGE && scores.ENGINEER > scores.RECRUITER) {
    return "ENGINEER";
  }
  return "JUDGE";
}

export function getLensDisplayMeta(lens: AdaptiveLens, locale: "vi" | "en") {
  const isEn = locale === "en";
  if (lens === "RECRUITER") {
    return {
      code: "RECRUITER",
      shortLabel: isEn ? "Recruiter" : "Tuyển dụng",
      banner: isEn
        ? "30s Scan Mode: 1-page A4 CV, live projects & direct contact promoted."
        : "Chế độ Tuyển dụng: Ưu tiên CV 1 trang A4, kết quả dự án live và liên hệ nhanh.",
      primaryCta: {
        href: "/cv",
        label: isEn ? "View & Download CV" : "Xem & tải CV (PDF)",
        hover: isEn ? "1-Page A4 Ready" : "Chuẩn 1 trang A4",
      },
      secondaryCta: {
        href: "/#m4-du-an",
        label: isEn ? "Browse Live Projects" : "Xem dự án chạy thật",
        hover: isEn ? "3 Deployed Systems" : "3 hệ thống đã deploy",
      },
      cvPreset: { template: "ats" as const, density: "compact" as const },
      defaultM4Tab: "result" as const,
      defaultM4Media: "dual-mode" as const,
    };
  }
  if (lens === "ENGINEER") {
    return {
      code: "ENGINEER",
      shortLabel: isEn ? "Engineer" : "Kỹ sư",
      banner: isEn
        ? "Architecture Mode: 2.5D stack schematics, WebGL2 Stage Lab & deep notes promoted."
        : "Chế độ Kỹ sư: Ưu tiên sơ đồ 2.5D, Stage Lab WebGL2 và nhật ký kỹ thuật M7.",
      primaryCta: {
        href: "/#m4-du-an",
        label: isEn ? "Inspect M4 Architecture" : "Soi kiến trúc M4",
        hover: isEn ? "2.5D Exploded View" : "Tách lớp 2.5D",
      },
      secondaryCta: {
        href: "/#m7-nhat-ky",
        label: isEn ? "Read Engineering Notes" : "Nhật ký kỹ thuật M7",
        hover: isEn ? "Deep-dive writeups" : "Phân tích chuyên sâu",
      },
      cvPreset: { template: "architectural" as const, density: "standard" as const },
      defaultM4Tab: "role" as const,
      defaultM4Media: "blueprint" as const,
    };
  }
  return {
    code: "JUDGE",
    shortLabel: isEn ? "Judge / Jury" : "Giám khảo",
    banner: isEn
      ? "Rubric Mode: Ed25519 proofs, X-Ray JSON-LD slider & Round 1 Blueprint promoted."
      : "Chế độ Hội đồng: Ưu tiên chứng thực Ed25519, thanh kéo X-Ray JSON-LD và Phác thảo V1.",
    primaryCta: {
      href: "/verify",
      label: isEn ? "Verify Credentials" : "Xác thực minh chứng",
      hover: isEn ? "SHA-256 + Ed25519" : "Kiểm tra WebCrypto",
    },
    secondaryCta: {
      href: "/blueprint",
      label: isEn ? "Round 1 Blueprint" : "Phác thảo Vòng 1",
      hover: isEn ? "K3 Rubric Spec" : "Chuẩn tiêu chí K3",
    },
    cvPreset: { template: "swiss" as const, density: "compact" as const },
    defaultM4Tab: "result" as const,
    defaultM4Media: "dual-mode" as const,
  };
}
