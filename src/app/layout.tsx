import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/AppProviders";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCachedCurrentSession } from "@/lib/auth";
import { getSiteChromeMeta } from "@/lib/store";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("ep-theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t);}var l=localStorage.getItem("ep-locale");if(l==="vi"||l==="en"){document.documentElement.lang=l;}}catch(e){}})();`;

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Phạm Nguyễn Hưng | Hồ sơ năng lực số e-Portfolio 2026 (UTE - VNNIC)",
  description:
    "Hồ sơ năng lực số sinh viên CNTT định hướng Phát triển An toàn thông tin với định danh .id.vn, did:web và chứng thực minh chứng bằng chữ ký số Ed25519.",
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
    getSiteChromeMeta(),
  ]);

  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Bỏ qua đến nội dung chính
        </a>
        <AppProviders initialSession={session}>
          <SiteHeader
            domainName={chromeMeta.domainName}
            ownerName={chromeMeta.fullName}
          />
          <main id="main-content" className="flex-1 w-full">
            {children}
          </main>
          <SiteFooter
            domainName={chromeMeta.domainName}
            ownerName={chromeMeta.fullName}
            storageEngine={chromeMeta.storageEngine}
          />
        </AppProviders>
      </body>
    </html>
  );
}
