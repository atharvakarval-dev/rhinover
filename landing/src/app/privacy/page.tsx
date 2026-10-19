import React from "react";
import Link from "next/link";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { Shield, Lock, ArrowLeft } from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy | Rhinover CRM",
  description:
    "Rhinover Privacy Policy. Learn how we handle your CRM data, tenant isolation, and our compliance with Google API Services User Data Policy and Limited Use requirements.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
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
              <Shield className="size-3.5 text-[#103d34]" />
              LEGAL &amp; COMPLIANCE
            </span>
            <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>
          <h1 className="font-newsreader text-4xl sm:text-6xl font-normal tracking-tight text-[#111827]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#4b5563]">
            Last updated: October 18, 2026 &bull; Effective Date: October 18, 2026
          </p>
        </div>

        {/* Content Body */}
        <div className="space-y-10 text-sm leading-relaxed text-[#1a383c]">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">1. Overview</h2>
            <p>
              Rhinover (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) provides intelligent customer relationship management (CRM), speed-to-lead workflow orchestration, and autonomous sales communication software (accessible via rhinover.com). This Privacy Policy explains how we collect, use, disclose, and safeguard user information when you access our web application and connected third-party integrations.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">2. Information We Collect</h2>
            <p>We collect information you provide directly to us as well as data generated through your use of the service:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4b5563]">
              <li><strong>Account Credentials:</strong> Name, work email address, organization name, phone number, and password hashes.</li>
              <li><strong>CRM Records:</strong> Leads, contacts, companies, deals, pipelines, notes, tasks, and interaction timelines entered by your team.</li>
              <li><strong>Website Journey Analytics:</strong> Page visit histories, dwell times, and submission referral pathways captured via first-party tracking scripts to assist your sales representatives with context.</li>
              <li><strong>Third-Party Integrations:</strong> API keys (BYOK) provided by your organization for OpenAI, Google Gemini, Anthropic Claude, or OpenRouter, encrypted securely in your tenant vault.</li>
            </ul>
          </section>

          {/* CRITICAL GOOGLE USER DATA COMPLIANCE SECTION */}
          <section className="p-6 sm:p-8 rounded-[24px] bg-[#00191c] text-white space-y-4 border border-white/10 shadow-xl shadow-[#032125]/10">
            <div className="flex items-center gap-2 text-[#abffae]">
              <Lock className="size-5" />
              <h2 className="text-lg font-semibold tracking-tight text-white">
                3. Google API Services User Data Policy &amp; Limited Use Disclosure
              </h2>
            </div>
            <p className="text-xs text-[#a1c2c6] leading-relaxed">
              When you connect your Gmail or Google Workspace account to Rhinover via Google OAuth, our application accesses specific Google user data strictly to power bidirectional sales email synchronization.
            </p>
            <div className="space-y-2 text-xs text-[#d1e5e7]">
              <p>
                <strong>Google Limited Use Notice:</strong> Rhinover&apos;s use and transfer to any other app of information received from Google APIs will adhere to the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy#additional_requirements_for_specific_api_scopes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#abffae] underline hover:text-white"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-2 text-[#a1c2c6]">
                <li><strong>No Advertising:</strong> We never use Google Workspace or Gmail user data for serving personalized, re-targeted, or interest-based advertisements.</li>
                <li><strong>No Unauthorized Humans:</strong> No human employees or contractors read your private emails unless you provide explicit consent to resolve technical issues or where required by law.</li>
                <li><strong>No Generalized AI Model Training:</strong> Google user data is not used to train, develop, or improve generalized or multi-tenant machine learning or AI models.</li>
                <li><strong>Purpose Limitation:</strong> We only access email content and metadata to display interaction history on relevant lead/deal records and to dispatch authorized sales emails you draft and approve.</li>
              </ul>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">4. How We Use Collected Data</h2>
            <p>Your data is processed strictly for legitimate operational purposes:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4b5563]">
              <li>Operating and maintaining your tenant-isolated CRM workspace.</li>
              <li>Dispatching speed-to-lead follow-ups, SLA notifications, and WhatsApp/Email communications.</li>
              <li>Generating AI-assisted prospect briefing summaries using your own connected API credentials.</li>
              <li>Facilitating subscription billing and sovereign payment receipts.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">5. Data Security &amp; Encryption</h2>
            <p>
              We implement industry-standard technical and organizational security controls to safeguard data. All communications with our servers are encrypted in transit via Transport Layer Security (TLS 1.3 / HTTPS). Database storage utilizes AES-256 encryption at rest, secure AWS IAM authorization, and strict tenant logical isolation preventing cross-organization access.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">6. Retention and Data Deletion</h2>
            <p>
              We retain CRM records for as long as your tenant subscription remains active. You may export or request complete deletion of your workspace data, including all synced email accounts, leads, and tokens, at any time by contacting our support team or through your Organization Settings. Upon termination, records are purged in accordance with our data retention schedule.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-[#032125]">7. Contact Information</h2>
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy or our data protection practices, please contact us at:
            </p>
            <div className="p-5 rounded-[16px] border border-[#e5e7eb] bg-white text-xs space-y-1 shadow-xs">
              <p className="font-semibold text-[#032125]">Rhinover Privacy &amp; Data Protection</p>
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
