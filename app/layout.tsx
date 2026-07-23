import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
