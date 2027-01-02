import React from "react";
import Link from "next/link";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { ArrowLeft, Scale } from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service | Rhinover CRM",
  description:
    "Rhinover Terms of Service. Review the conditions, acceptable use policies, and subscription terms governing the Rhinover sales CRM platform.",
  path: "/terms",
});

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125] overflow-x-clip">
      <TacticalNavbar />

      <div className="mx-auto max-w-4xl px-5 pt-32 pb-24 sm:px-8 sm:pt-36">
        {/* Header */}
        <div className="border-b border-[#e9eee8] pb-8 mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#4b5563] hover:text-[#032125] transition-colors mb-4 group"
          >
            <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back to Home
          </Link>
          <div className="relative inline-flex items-center mb-3">
            <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-1.5">
              <Scale className="size-3.5 text-[#103d34]" />
              USER AGREEMENT
            </span>
            <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>
          <h1 className="font-newsreader text-4xl sm:text-6xl font-normal tracking-tight text-[#111827]">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-[#4b5563]">
            Last updated: October 18, 2026 &bull; Effective Date: October 18, 2026
          </p>
        </div>

        {/* Content Body */}
        <div className="space-y-10 text-sm leading-relaxed text-[#1a383c]">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">1. Acceptance of Terms</h2>
            <p>
              By accessing, browsing, registering an account, or otherwise using the Rhinover platform (&quot;Service&quot;) available at rhinover.com, you agree to be bound by these Terms of Service (&quot;Terms&quot;) and our Privacy Policy. If you are entering into these Terms on behalf of a company or other legal entity, you represent that you have the authority to bind such entity.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">2. Description of the Service</h2>
            <p>
              Rhinover provides a cloud-based CRM and sales execution platform offering contact management, deal pipeline tracking, SLA monitoring, web journey intelligence, and autonomous sales communication workflows. Features and services may be modified or improved from time to time without prior notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">3. Accounts and Tenant Security</h2>
            <p>
              To access the platform, you must create an organization account. You are responsible for maintaining the strict confidentiality of your account credentials, API keys, and session tokens. You must immediately notify Rhinover of any unauthorized use or security compromise of your workspace.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">4. Acceptable Use Policy</h2>
            <p>You agree not to use the Service to:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4b5563]">
              <li>Distribute unsolicited bulk email (&quot;spam&quot;) or violate applicable anti-spam legislation including the CAN-SPAM Act and GDPR.</li>
              <li>Impersonate any person or entity or misrepresent affiliation with an organization.</li>
              <li>Reverse engineer, decompile, or attempt to extract the source code of the underlying infrastructure.</li>
              <li>Interfere with or disrupt the integrity or security performance of the platform or its network servers.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">5. Third-Party Integrations &amp; OAuth</h2>
            <p>
              The Service enables integration with third-party providers including Google Workspace (Gmail), Microsoft 365 (Outlook), Exotel, Twilio, and LLM providers (OpenAI, Anthropic, Google Gemini). Your use of third-party services is governed by their respective terms and policies. When connecting Google services, your data is processed strictly in accordance with the Google API Services User Data Policy as outlined in our Privacy Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">6. Proprietary Rights &amp; Customer Data</h2>
            <p>
              You retain 100% full ownership of all data, customer records, leads, and content uploaded or created within your workspace (&quot;Customer Data&quot;). Rhinover claims no intellectual property rights over your Customer Data. Rhinover owns all rights, title, and interest in the platform software, user interface design, logos, and underlying technology.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">7. Fees and Subscriptions</h2>
            <p>
              Certain features of the Service are offered under subscription plans (Free Starter, Pro Sales Team, and Growth &amp; Business OS). Fees are billed in advance on a recurring monthly or annual basis. You may cancel your subscription at any time through the Billing Settings in your workspace.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">8. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, in no event shall Rhinover, its directors, employees, or partners be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or business interruption arising out of your use of or inability to use the Service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">9. Modifications to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. When material changes are made, we will provide notice by updating the &quot;Last updated&quot; date and sending an advisory to registered account administrators.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">10. Contact Us</h2>
            <p>
              Questions regarding these Terms of Service should be directed to our legal and customer support team:
            </p>
            <div className="p-5 rounded-[16px] border border-[#e5e7eb] bg-white text-xs space-y-1 shadow-xs">
              <p className="font-semibold text-[#032125]">Rhinover Legal Operations</p>
              <p className="text-[#4b5563]">Email: <a href="mailto:support@rhinover.com" className="text-[#103d34] underline font-medium">support@rhinover.com</a></p>
              <p className="text-[#4b5563]">Website: <a href="https://rhinover.com" className="text-[#103d34] underline font-medium">https://rhinover.com</a></p>
            </div>
          </section>
        </div>
      </div>

      <RhinoverTicketFooter />
    </div>
  );
}
