import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kukang EV Fundraising — Fundraising Management System",
    template: "%s | Kukang EV Fundraising",
  },
  description:
    "Platform operasional, sponsorship, merchandise, donasi, dan transparansi keuangan Divisi Fundraising Kukang EV ITERA.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Kukang EV",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0A0A0A",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`dark ${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh overflow-x-clip bg-bg-primary text-text-primary antialiased selection:bg-primary-red/30 selection:text-text-primary">
        {children}
      </body>
    </html>
  );
}
