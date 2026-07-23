import { ContactForm } from "@/components/contact-form";
import { siteConfig } from "@/lib/site-config";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5 rounded-[30px] border border-black/10 bg-[#efe9de] p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-black/55">Contact</p>
          <h1 className="text-3xl font-semibold text-black sm:text-4xl">Let’s talk style.</h1>
          <p className="text-sm leading-7 text-black/70">
            Reach out for collaborations, brand ideas, or fashion discovery questions. This first version is front-end ready and uses a placeholder contact flow.
          </p>
          <div className="space-y-3 text-sm text-black/70">
            <p>Instagram: {siteConfig.contact.instagram}</p>
            <p>Email: {siteConfig.contact.email}</p>
            <p>WhatsApp: {siteConfig.contact.whatsapp}</p>
          </div>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
