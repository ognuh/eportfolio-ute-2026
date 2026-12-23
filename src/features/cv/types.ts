import type { Locale, PortfolioSnapshot } from "@/types/portfolio";

export type CvTemplateId = "swiss" | "ats" | "architectural";
export type CvDensity = "compact" | "standard";

export interface CvDomainSummaryItem {
  code: number;
  label: string;
  score: number;
  skillNames: string[];
}

export interface CvTemplateProps {
  snapshot: PortfolioSnapshot;
  locale: Locale;
  isEn: boolean;
  monogram: string;
  githubDisplay: string;
  showQr: boolean;
  showAvatar: boolean;
  density: CvDensity;
  qrUrl: string;
  domainSummary: CvDomainSummaryItem[];
  coreTechStack: string[];
  softSkillsSummary: string;
  languageSummary: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildDigitalIdentityCardSvg(params: {
  snapshot: PortfolioSnapshot;
  qrDataUrl?: string;
}): string {
  const { profile, verifications } = params.snapshot;
  const verifiedCount = verifications.filter((v) => v.status === "VERIFIED").length;
  const did = `did:web:${profile.domainName}`;
  const safeName = escapeXml(profile.fullName);
  const safeSpec = escapeXml(profile.specialization);
  const safeDomain = escapeXml(profile.domainName);
  const safeDid = escapeXml(did);
  const safeMeta = escapeXml(
    `${profile.faculty}, ${profile.university} (${profile.className} | MSSV ${profile.studentId})`
  );
  const safeEmail = escapeXml(profile.email);
  const safeBadge = escapeXml(`${verifiedCount}/${verifications.length} Ed25519 Signed`);
  const safeQr =
    params.qrDataUrl && params.qrDataUrl.startsWith("data:image/png;base64,")
      ? params.qrDataUrl
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img" aria-label="Digital Identity Card ${safeDomain}">
  <defs>
    <style>
      .sans { font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif; }
      .mono { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace; }
    </style>
  </defs>
  <rect width="960" height="540" rx="20" fill="#ffffff" />
  <rect x="16" y="16" width="928" height="508" rx="14" fill="#fbfcfd" stroke="#dfe4ec" stroke-width="2" />
  <rect x="16" y="16" width="928" height="8" rx="4" fill="#0f4c81" />

  <text x="56" y="74" class="mono" font-size="15" font-weight="600" fill="#0f4c81" letter-spacing="1.4">VNNIC .ID.VN VERIFIED DIGITAL IDENTITY | UTE-26T3</text>
  <text x="56" y="142" class="sans" font-size="44" font-weight="700" fill="#0f1419">${safeName}</text>
  <text x="56" y="182" class="sans" font-size="22" font-weight="600" fill="#0f4c81">${safeSpec}</text>
  <text x="56" y="218" class="sans" font-size="16" fill="#4b5563">${safeMeta}</text>

  <line x1="56" y1="252" x2="650" y2="252" stroke="#e5e7eb" stroke-width="1.5" />

  <text x="56" y="290" class="mono" font-size="13" fill="#6b7280">NATIONAL DOMAIN</text>
  <text x="56" y="316" class="mono" font-size="20" font-weight="700" fill="#0f1419">https://${safeDomain}</text>

  <text x="56" y="362" class="mono" font-size="13" fill="#6b7280">W3C DID IDENTIFIER</text>
  <text x="56" y="388" class="mono" font-size="18" font-weight="600" fill="#0f4c81">${safeDid}</text>

  <text x="56" y="434" class="mono" font-size="13" fill="#6b7280">CONTACT &amp; INTEGRITY</text>
  <text x="56" y="460" class="mono" font-size="16" fill="#374151">${safeEmail}</text>

  <rect x="56" y="478" width="236" height="28" rx="6" fill="#eef4fb" stroke="#bfdbfe" />
  <text x="72" y="497" class="mono" font-size="13" font-weight="600" fill="#0f4c81">${safeBadge}</text>

  <rect x="692" y="126" width="212" height="264" rx="12" fill="#ffffff" stroke="#dbe1ea" stroke-width="1.5" />
  ${
    safeQr
      ? `<image href="${safeQr}" x="714" y="148" width="168" height="168" />`
      : `<rect x="714" y="148" width="168" height="168" rx="8" fill="#f3f4f6" />`
  }
  <text x="798" y="346" text-anchor="middle" class="mono" font-size="13" font-weight="700" fill="#0f1419">${safeDomain}</text>
  <text x="798" y="368" text-anchor="middle" class="sans" font-size="12" fill="#6b7280">Scan to verify Ed25519</text>
</svg>`;
}

export function buildPortfolioPassportJsonLd(snapshot: PortfolioSnapshot) {
  const { profile } = snapshot;
  const did = `did:web:${profile.domainName}`;
  const verifiedItems = snapshot.verifications.filter((v) => v.status === "VERIFIED");

  return {
    "@context": [
      "https://www.w3.org/2018/credentials/v1",
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
    ],
    id: `https://${profile.domainName}/cv#passport`,
    type: ["VerifiablePresentation", "DigitalCompetencyPassport"],
    holder: {
      id: did,
      name: profile.fullName,
      studentId: profile.studentId,
      className: profile.className,
      university: profile.university,
      faculty: profile.faculty,
      specialization: profile.specialization,
      domain: `https://${profile.domainName}`,
      didDocumentUrl: `https://${profile.domainName}/.well-known/did.json`,
    },
    competencyFramework: "Circular 02/2025/TT-BGDDT (8-level scale)",
    competencyProfile: snapshot.skills.map((sk) => ({
      domainCode: sk.domainCode,
      name: sk.name,
      proficiency: sk.proficiency,
      levelLabel: sk.levelLabel,
      evidenceNote: sk.evidenceNote,
    })),
    verifiableCredentials: verifiedItems.map((v) => ({
      verifyCode: v.verifyCode,
      targetType: v.targetType,
      targetTitle: v.targetTitle,
      payloadSha256: v.payloadHash,
      signatureEd25519: v.signature,
      publicKeyId: v.publicKeyId,
      verifierName: v.verifierName,
      verifiedAt: v.verifiedAt,
      verifyUrl: `https://${profile.domainName}/verify/${encodeURIComponent(v.verifyCode)}`,
    })),
    exportedAt: new Date().toISOString(),
  };
}
