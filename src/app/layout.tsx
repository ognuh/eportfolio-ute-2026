import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/AppProviders";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CryptographicStageWebGL } from "@/components/spatial/CryptographicStageWebGL";
import { SpatialInspectorHud } from "@/components/spatial/SpatialInspectorHud";
import { getCachedCurrentSession } from "@/lib/auth";
import { getPublicSiteChromeMeta } from "@/lib/store";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("ep-stage-theme");document.documentElement.setAttribute("data-theme",t==="light"||t==="dark"?t:"dark");var l=localStorage.getItem("ep-locale");if(l==="vi"||l==="en"){document.documentElement.lang=l;}}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://phamhung08.id.vn";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Phạm Nguyễn Hưng | Hồ sơ năng lực số e-Portfolio 2026 (UTE - VNNIC)",
  description:
    "Hồ sơ năng lực số sinh viên CNTT định hướng Phát triển An toàn thông tin với định danh .id.vn, did:web và chứng thực minh chứng bằng chữ ký số Ed25519.",
  keywords: [
    "e-Portfolio 2026",
    "UTE Đà Nẵng",
    "VNNIC",
    "phamhung08.id.vn",
    "Phạm Nguyễn Hưng",
    "An toàn thông tin",
    "Ed25519",
    "did:web",
    "Thông tư 02/2025",
  ],
  authors: [{ name: "Phạm Nguyễn Hưng", url: SITE_URL }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: "phamhung08.id.vn",
    title: "Phạm Nguyễn Hưng | Hồ sơ năng lực số e-Portfolio 2026 (UTE - VNNIC)",
    description:
      "Hồ sơ năng lực số định danh .id.vn, biểu đồ 6 miền năng lực số Thông tư 02/2025 và chứng thực minh chứng bằng Ed25519.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Phạm Nguyễn Hưng | e-Portfolio 2026 (phamhung08.id.vn)",
    description:
      "Hồ sơ năng lực số sinh viên CNTT định hướng Phát triển An toàn thông tin tại ĐH Sư phạm Kỹ thuật Đà Nẵng.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, chromeMeta] = await Promise.all([
    getCachedCurrentSession(),
    getPublicSiteChromeMeta(),
  ]);

  return (
    <html
      lang="vi"
      data-theme="dark"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Bỏ qua đến nội dung chính
        </a>
        <AppProviders initialSession={session}>
          <CryptographicStageWebGL />
          <SiteHeader
            domainName={chromeMeta.domainName}
            ownerName={chromeMeta.fullName}
          />
          <main id="main-content" className="relative z-10 flex-1 w-full">
            {children}
          </main>
          <SiteFooter
            domainName={chromeMeta.domainName}
            ownerName={chromeMeta.fullName}
            storageEngine={chromeMeta.storageEngine}
          />
          <SpatialInspectorHud />
        </AppProviders>
      </body>
    </html>
  );
}
