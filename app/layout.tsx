import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "STYLELITE — Modern Fashion at Affordable Prices",
    template: "%s | STYLELITE",
  },
  description: siteConfig.description,
  metadataBase: new URL("https://stylelite.example"),
  keywords: [
    "affordable fashion",
    "modern style",
    "budget fashion",
    "trending outfits",
    "fashion discovery",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8f5ef] text-black">
        <div className="min-h-screen">
          <SiteHeader />
          <div className="min-h-[calc(100vh-114px)]">{children}</div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
