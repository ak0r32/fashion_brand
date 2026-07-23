"use client";

import { Copy, MessageCircleMore } from "lucide-react";

export function ShareStyleButtons({ slug }: { slug: string }) {
  const currentUrl = `https://example.com/fashion/${slug}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentUrl);
    window.alert("Link copied to clipboard.");
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`Check out this STYLELITE look: ${currentUrl}`)}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black hover:bg-black hover:text-white"
      >
        <MessageCircleMore size={16} />
        WhatsApp
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black hover:bg-black hover:text-white"
      >
        <Copy size={16} />
        Copy Link
      </button>
    </div>
  );
}
