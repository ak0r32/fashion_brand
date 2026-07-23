import Link from "next/link";
import { Camera, Pin, PlayCircle } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-black/10 bg-[#f3f0ea]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <div className="space-y-4">
          <p className="text-lg font-semibold tracking-[0.36em] text-black">{siteConfig.name}</p>
          <p className="max-w-lg text-sm text-black/70">{siteConfig.tagline}</p>
          <div className="flex items-center gap-3 text-black/70">
            <Link href="https://instagram.com" className="rounded-full border border-black/10 p-2">
              <Camera size={16} />
            </Link>
            <Link href="https://pinterest.com" className="rounded-full border border-black/10 p-2">
              <Pin size={16} />
            </Link>
            <Link href="https://youtube.com" className="rounded-full border border-black/10 p-2">
              <PlayCircle size={16} />
            </Link>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-black/60">Links</p>
            <ul className="space-y-2 text-sm text-black/70">
              {siteConfig.footerLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-black">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-black/60">Contact</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li>{siteConfig.contact.email}</li>
              <li>{siteConfig.contact.instagram}</li>
              <li>{siteConfig.contact.whatsapp}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-black/10 px-4 py-4 text-center text-xs text-black/60 sm:px-6 lg:px-8">
        © 2026 {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
