"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-[rgba(248,245,239,0.92)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-[0.36em] text-black">
          {siteConfig.name}
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {siteConfig.navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-black/70 transition-colors hover:text-black"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/fashion"
            className="rounded-full border border-black/10 p-2 text-black transition-colors hover:bg-black hover:text-white"
            aria-label="Search fashion"
          >
            <Search size={18} />
          </Link>
        </div>
        <button
          type="button"
          className="rounded-full border border-black/10 p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open ? (
        <div className="border-t border-black/10 bg-[rgba(248,245,239,0.98)] px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-2 pt-4">
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm text-black/75 hover:bg-black/5"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/fashion"
              className="rounded-full border border-black/10 px-3 py-2 text-sm text-black"
              onClick={() => setOpen(false)}
            >
              Search Fashion
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
