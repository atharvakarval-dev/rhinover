import Link from "next/link";
import { Clock, Github, Mail, MapPin, Sparkles } from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { ContactEnquiryForm } from "@/components/contact-enquiry-form";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact Rhinover | Support, Demos & Custom CRM Scoping",
  description:
    "Reach the Rhinover team in Pune, India directly. Email support@rhinover.com or send a message for product demos, migrations, or custom CRM builds.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans overflow-x-clip selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <TacticalNavbar />

      <section className="pt-32 sm:pt-36 pb-20 sm:pb-24 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-2xl mb-12">
            <div className="relative inline-flex items-center mb-5">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#103d34]" />
                GET IN TOUCH
              </span>
              <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[40px] sm:text-[54px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-4">
              Talk directly with the builders.
            </h1>
            <p className="text-[17px] leading-[1.6] text-[#4b5563]">
              Questions about pricing, Exotel/Twilio calling setup, data migration, or a founder-led walkthrough? Send a note below and we will reply directly.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] items-start">
            <aside className="space-y-4">
              <div className="rounded-2xl border border-[#dce3da] bg-white p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <Mail className="size-5 text-[#123e34] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#54645e]">
                      Direct Email
                    </p>
                    <a
                      href="mailto:support@rhinover.com"
                      className="text-base font-semibold text-[#0b363b] hover:underline"
                    >
                      support@rhinover.com
                    </a>
                  </div>
                </div>

                <div className="h-px bg-[#edf1eb]" />

                <div className="flex items-start gap-3.5">
                  <MapPin className="size-5 text-[#123e34] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#54645e]">
                      Headquarters
                    </p>
                    <p className="text-sm font-medium text-[#0b363b]">
                      Pune, Maharashtra, India
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[#edf1eb]" />

                <div className="flex items-start gap-3.5">
                  <Clock className="size-5 text-[#123e34] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#54645e]">
                      Working Hours &amp; Response SLA
                    </p>
                    <p className="text-sm text-[#374151]">
                      Mon–Sat, 10:00–19:00 IST. We reply to enquiries within 1 business day.
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[#edf1eb]" />

                <div className="flex items-start gap-3.5">
                  <Github className="size-5 text-[#123e34] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#54645e]">
                      Source Repository
                    </p>
                    <Link
                      href="https://github.com/atharvakarval-dev/rhinover"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#0b363b] hover:underline"
                    >
                      github.com/atharvakarval-dev/rhinover
                    </Link>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#dce3da] bg-[#f7f9f5] p-6">
                <p className="text-sm font-semibold text-[#0b363b]">
                  Want to try it right away?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4b5563]">
                  You can spin up a free workspace immediately with no credit card and explore pipelines, leads, forms, and goals yourself.
                </p>
                <Link
                  href="/register"
                  className="mt-4 inline-flex text-xs font-semibold text-[#123e34] underline underline-offset-4"
                >
                  Create a free workspace →
                </Link>
              </div>
            </aside>

            <ContactEnquiryForm />
          </div>
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
