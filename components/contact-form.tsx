"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-[24px] border border-black/10 bg-white p-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-black">Name</label>
          <input
            id="name"
            name="name"
            className="w-full rounded-full border border-black/10 px-4 py-3 outline-none transition focus:border-black"
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-black">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            className="w-full rounded-full border border-black/10 px-4 py-3 outline-none transition focus:border-black"
            placeholder="name@example.com"
          />
        </div>
        <div>
          <label htmlFor="message" className="mb-2 block text-sm font-medium text-black">Message</label>
          <textarea
            id="message"
            name="message"
            rows={5}
            className="w-full rounded-[20px] border border-black/10 px-4 py-3 outline-none transition focus:border-black"
            placeholder="Tell us how we can help."
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Send Message
        </button>
      </form>
      {submitted ? (
        <div className="flex items-center gap-2 rounded-[20px] bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={16} />
          Thanks! Your message has been received.
        </div>
      ) : null}
    </div>
  );
}
