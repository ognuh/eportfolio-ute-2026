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
  sansFontFamily?: string;
  monoFontFamily?: string;
}): string {
  const { profile, verifications } = params.snapshot;
  const verifiedCount = verifications.filter((v) => v.status === "VERIFIED").length;
  const did = `did:web:${profile.domainName}`;
  const safeName = escapeXml(profile.fullName);
  const safeSpec = escapeXml(profile.specialization);
  const safeDomain = escapeXml(profile.domainName);
  const safeDid = escapeXml(did);
  const safeClass = escapeXml(profile.className);
  const safeMeta = escapeXml(
    `${profile.faculty}, ${profile.university} (${profile.className} | MSSV ${profile.studentId})`
  );
  const safeEmail = escapeXml(profile.email);
  const safeBadge = escapeXml(`${verifiedCount}/${verifications.length} Ed25519 Signed`);
  const safeSans = escapeXml(
    params.sansFontFamily || '"Be Vietnam Pro", system-ui, -apple-system, sans-serif'
  );
  const safeMono = escapeXml(
    params.monoFontFamily || '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  );
  const safeQr =
    params.qrDataUrl && params.qrDataUrl.startsWith("data:image/png;base64,")
      ? params.qrDataUrl
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img" aria-label="Digital Identity Card ${safeDomain}">
  <defs>
    <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#0f4c81" stroke-opacity="0.06" stroke-width="1" />
    </pattern>
    <style>
      .sans { font-family: ${safeSans}; }
      .mono { font-family: ${safeMono}; }
    </style>
  </defs>
  <rect width="960" height="540" rx="20" fill="#fcfcfb" />
  <rect x="16" y="16" width="928" height="508" rx="14" fill="#f4f5f7" />
  <rect x="16" y="16" width="928" height="508" rx="14" fill="url(#bp-grid)" stroke="#e4e7ec" stroke-width="1.5" />

  <!-- Top Archival Bar -->
  <path d="M 30 16 H 930 Q 944 16 944 30 V 64 H 16 V 30 Q 16 16 30 16 Z" fill="#fcfcfb" />
  <line x1="16" y1="64" x2="944" y2="64" stroke="#e4e7ec" stroke-width="1.5" />
  <rect x="16" y="16" width="928" height="5" rx="2.5" fill="#0f4c81" />

  <!-- Corner Registration L-Brackets -->
  <path d="M 28 42 V 28 H 42 M 918 28 H 932 V 42 M 28 498 V 512 H 42 M 918 512 H 932 V 498" fill="none" stroke="#0f4c81" stroke-width="2" stroke-opacity="0.55" />

  <!-- Subtle Class Watermark -->
  <text x="646" y="502" text-anchor="end" class="mono" font-size="92" font-weight="700" fill="#0e1116" fill-opacity="0.04">${safeClass}</text>

  <!-- Bar Labels -->
  <rect x="52" y="38" width="8" height="8" rx="1.5" fill="#0f4c81" />
  <text x="70" y="47" class="mono" font-size="13" font-weight="700" fill="#0f4c81" letter-spacing="1.2">VNNIC .ID.VN VERIFIED DIGITAL IDENTITY / UTE-26T3</text>
  <text x="908" y="47" text-anchor="end" class="mono" font-size="12" font-weight="600" fill="#555f6e">DID:WEB / ED25519 / REV 2026</text>

  <!-- Candidate Heading -->
  <text x="52" y="138" class="sans" font-size="44" font-weight="700" fill="#0e1116">${safeName}</text>
  <text x="52" y="176" class="sans" font-size="21" font-weight="600" fill="#0f4c81">${safeSpec}</text>
  <text x="52" y="210" class="sans" font-size="15" fill="#333b48">${safeMeta}</text>

  <line x1="52" y1="240" x2="652" y2="240" stroke="#e4e7ec" stroke-width="1.5" />

  <!-- Indexed Technical Specifications -->
  <text x="52" y="274" class="mono" font-size="12" font-weight="600" fill="#555f6e">[01] NATIONAL DOMAIN</text>
  <text x="52" y="302" class="mono" font-size="20" font-weight="700" fill="#0e1116">https://${safeDomain}</text>

  <text x="52" y="348" class="mono" font-size="12" font-weight="600" fill="#555f6e">[02] W3C DID IDENTIFIER</text>
  <text x="52" y="376" class="mono" font-size="18" font-weight="600" fill="#0f4c81">${safeDid}</text>

  <text x="52" y="422" class="mono" font-size="12" font-weight="600" fill="#555f6e">[03] CONTACT &amp; INTEGRITY</text>
  <text x="52" y="448" class="mono" font-size="15" fill="#333b48">${safeEmail}</text>

  <rect x="52" y="468" width="248" height="30" rx="6" fill="#edf4fc" stroke="#bfdbfe" />
  <text x="68" y="488" class="mono" font-size="13" font-weight="700" fill="#0f4c81">${safeBadge}</text>

  <!-- QR Verification Specimen Box -->
  <rect x="688" y="106" width="220" height="310" rx="12" fill="#fcfcfb" stroke="#e4e7ec" stroke-width="1.5" />
  <path d="M 698 126 V 116 H 708 M 888 116 H 898 V 126 M 698 396 V 406 H 708 M 888 406 H 898 V 396" fill="none" stroke="#0f4c81" stroke-width="1.5" stroke-opacity="0.5" />
  <text x="798" y="136" text-anchor="middle" class="mono" font-size="11" font-weight="700" fill="#0f4c81">VERIFY / QR SPECIMEN</text>
  ${
    safeQr
      ? `<image href="${safeQr}" x="714" y="152" width="168" height="168" />`
      : `<rect x="714" y="152" width="168" height="168" rx="8" fill="#f4f5f7" />`
  }
  <text x="798" y="352" text-anchor="middle" class="mono" font-size="13" font-weight="700" fill="#0e1116">${safeDomain}</text>
  <text x="798" y="376" text-anchor="middle" class="sans" font-size="12" fill="#555f6e">Scan to verify Ed25519</text>
  <text x="798" y="398" text-anchor="middle" class="mono" font-size="10" fill="#555f6e">/.well-known/did.json</text>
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
