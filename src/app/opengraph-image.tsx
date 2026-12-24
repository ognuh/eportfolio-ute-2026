import { ImageResponse } from "next/og";

export const alt =
  "Pham Nguyen Hung | phamhung08.id.vn - Verifiable e-Portfolio 2026 (UTE - VNNIC)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const gridColor = "rgba(96, 165, 250, 0.08)";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#0e0e10",
          color: "#f4f4f6",
          padding: "36px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Inner Archival Blueprint Frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#16161a",
            backgroundImage: `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
            border: "1.5px solid #25252c",
            borderTop: "4px solid #60a5fa",
            borderRadius: "16px",
            overflow: "hidden",
          }}
        >
          {/* Top Archival Specimen Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 36px",
              backgroundColor: "#0e0e10",
              borderBottom: "1px solid #25252c",
              fontSize: "16px",
              letterSpacing: "0.08em",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                  backgroundColor: "#60a5fa",
                }}
              />
              <span style={{ color: "#60a5fa", fontWeight: 700 }}>
                VNNIC .ID.VN / VERIFIABLE E-PORTFOLIO 2026
              </span>
            </div>
            <span style={{ color: "#8e95a2", fontWeight: 600 }}>
              UTE-26T3 / W3C DID:WEB / ED25519
            </span>
          </div>

          {/* Center Monograph Hero */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "28px 36px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 600,
                color: "#60a5fa",
                letterSpacing: "0.06em",
              }}
            >
              M1 // DIGITAL IDENTITY &amp; CRYPTOGRAPHIC EVIDENCE ARCHIVE
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "64px",
                fontWeight: 700,
                color: "#f4f4f6",
                letterSpacing: "-0.03em",
                lineHeight: 1.08,
              }}
            >
              PHAM NGUYEN HUNG
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "26px",
                fontWeight: 500,
                color: "#c9ced6",
              }}
            >
              Information Security Engineering Track / UTE Da Nang (Class 26T3)
            </div>
          </div>

          {/* Bottom 3-Column Specification Matrix */}
          <div
            style={{
              display: "flex",
              borderTop: "1px solid #25252c",
              backgroundColor: "rgba(14, 14, 16, 0.78)",
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "22px 36px",
                borderRight: "1px solid #25252c",
              }}
            >
              <span style={{ fontSize: "13px", color: "#8e95a2", letterSpacing: "0.08em" }}>
                [01] NATIONAL DOMAIN
              </span>
              <span style={{ fontSize: "22px", fontWeight: 700, color: "#60a5fa" }}>
                phamhung08.id.vn
              </span>
            </div>

            <div
              style={{
                flex: 1.2,
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "22px 36px",
                borderRight: "1px solid #25252c",
              }}
            >
              <span style={{ fontSize: "13px", color: "#8e95a2", letterSpacing: "0.08em" }}>
                [02] W3C IDENTIFIER
              </span>
              <span style={{ fontSize: "21px", fontWeight: 600, color: "#f4f4f6" }}>
                did:web:phamhung08.id.vn
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "22px 36px",
              }}
            >
              <span style={{ fontSize: "13px", color: "#8e95a2", letterSpacing: "0.08em" }}>
                [03] INTEGRITY PROOF
              </span>
              <span style={{ fontSize: "21px", fontWeight: 600, color: "#60a5fa" }}>
                SHA-256 + Ed25519
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
