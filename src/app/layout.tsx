import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/AppProviders";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCurrentSession } from "@/lib/auth";
import { getPortfolioSnapshot } from "@/lib/store";

const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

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
    "Hồ sơ năng lực số sinh viên CNTT định hướng An toàn thông tin với định danh .id.vn, did:web và chứng thực minh chứng bằng chữ ký số Ed25519.",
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
  const [session, snapshot] = await Promise.all([
    getCurrentSession(),
    getPortfolioSnapshot(),
  ]);

  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${newsreader.variable} ${beVietnamPro.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Bỏ qua đến nội dung chính
        </a>
        <AppProviders initialSession={session}>
          <SiteHeader
            domainName={snapshot.profile.domainName}
            ownerName={snapshot.profile.fullName}
          />
          <main id="main-content" className="flex-1 w-full">
            {children}
          </main>
          <SiteFooter
            domainName={snapshot.profile.domainName}
            ownerName={snapshot.profile.fullName}
            storageEngine={snapshot.storageEngine}
          />
        </AppProviders>
      </body>
    </html>
  );
}
