"use client";

import * as React from "react";
import TicketStubFooter, { StubLink, StubLinkGroup } from "@/components/ui/ticket-stub-footer";

export function RhinoverTicketFooter() {
  const sections: StubLink[] = [
    { label: "Speed-to-Lead", href: "/solutions/speed-to-lead" },
    { label: "Affordable CRM", href: "/affordable-customizable-crm" },
    { label: "Custom CRM", href: "/custom-crm" },
    { label: "Recruitment CRM", href: "/solutions/recruitment-crm" },
    { label: "Rhinover vs HubSpot", href: "/compare/rhinover-vs-hubspot" },
    { label: "Platform Overview", href: "/#product" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "FAQs & Specs", href: "/faqs" },
  ];

  const linkGroups: StubLinkGroup[] = [
    {
      title: "Product & Solutions",
      links: [
        { label: "Affordable Customizable CRM", href: "/affordable-customizable-crm" },
        { label: "Speed-to-Lead System", href: "/solutions/speed-to-lead" },
        { label: "Custom CRM Operating System", href: "/custom-crm" },
        { label: "Recruitment & Staffing CRM", href: "/solutions/recruitment-crm" },
        { label: "Rhinover vs HubSpot", href: "/compare/rhinover-vs-hubspot" },
      ],
    },
    {
      title: "Company & Resources",
      links: [
        { label: "About Rhinover", href: "/about" },
        { label: "Build a Custom CRM", href: "/onboarding" },
        { label: "Start Free CRM", href: "/register" },
        { label: "Sign In", href: "/login" },
        { label: "AI Documentation (llms.txt)", href: "/llms.txt" },
      ],
    },
  ];

  const legalLinks: StubLink[] = [
    { label: "All rights reserved" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "A little more human, by design." },
  ];

  return (
    <TicketStubFooter
      brand="Rhinover"
      wordmark="Rhinover"
      company="Rhinover Technologies Inc."
      year={new Date().getFullYear()}
      eyebrow={[
        "Sub-2-minute speed-to-lead SLAs",
        "MagnetSDK instant visitor capture",
        "1-click Exotel cellular phone bridge",
        "Automated WhatsApp auto-responders",
        "Zero per-seat bloatware tax",
      ]}
      headline={["Call every lead in under 2 minutes.", "Never lose a deal to delay."]}
      description="Connect MagnetSDK, Exotel, Twilio, and WhatsApp. Rhinover routes incoming website inquiries to sales reps in under 2 minutes, tracks calls, and stops deal stagnation cold."
      cta={{ label: "Start free with Rhinover", href: "/register" }}
      sections={sections}
      linkGroups={linkGroups}
      statusLabels={["SLA Engine Active", "SLA Engine Paused"]}
      statusCaption="Speed-to-Lead Status"
      defaultActive={true}
      count={1482930}
      countLabel="Leads Connected"
      rate={1.6}
      blurb="Plug in your website forms, Exotel, Twilio, or plain email. Rhinover captures visitor inquiries in real time, auto-bridges high-intent phone calls, and keeps every sales pipeline stage moving forward."
      legal={legalLinks}
      background="#00191c"
      ink="#fffcf6"
      muted="#a1c2c6"
      accent="#ff6d36"
      accentDeep="#d95a32"
      accentInk="#032125"
    />
  );
}

export default RhinoverTicketFooter;
