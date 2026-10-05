"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";

type Enquiry = {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  industry: string;
  teamSize: string;
  workflow: string;
  currentTools: string;
  goals: string;
};

const initialEnquiry: Enquiry = {
  name: "",
  email: "",
  phone: "",
  businessName: "",
  industry: "",
  teamSize: "",
  workflow: "",
  currentTools: "",
  goals: "",
};

const workflows = [
  "Sales & CRM",
  "Recruitment",
  "Real estate",
  "Education",
  "Immigration",
  "Professional services",
  "Manufacturing",
  "Something else",
];

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-sm border border-[#e2e4dc] bg-[#fffefa] px-4 py-3 text-sm font-normal text-[#17382e] outline-none transition placeholder:text-[#9aa095] hover:border-[#b8c2b4] focus:border-[#54705b] focus:ring-4 focus:ring-[#a5bd91]/40";
const labelClass = "text-[13px] font-medium text-[#314c3c]";
const primaryButtonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-6 text-sm font-medium text-white transition hover:bg-[#1b5144] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60 disabled:cursor-not-allowed disabled:opacity-45";

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [enquiry, setEnquiry] = useState(initialEnquiry);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const update = (field: keyof Enquiry, value: string) =>
    setEnquiry((current) => ({ ...current, [field]: value }));

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
      const response = await fetch(`${apiUrl || ""}/api/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });

      if (!response.ok) throw new Error("Unable to send enquiry");
      setStatus("sent");
      setStep(3);
    } catch {
      setStatus("error");
    }
  };

  const stepOneValid = Boolean(
    enquiry.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email),
  );

  return (
    <div className="min-h-screen overflow-hidden bg-[#f4f1e8] text-[#17372d]">
      <header className="mx-auto flex h-[68px] w-full max-w-[1400px] items-center justify-between px-5 sm:px-9 md:px-12 lg:px-14">
        <Link
          href="/"
          aria-label="Rhinover home"
          className="flex items-center gap-2 rounded-sm focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60"
        >
          <Image src="/logos/logo-4.png" alt="" width={32} height={32} className="object-contain" />
          <span className="text-base font-medium tracking-[-.02em] text-[#17382e]">Rhinover</span>
        </Link>
        <a
          href="tel:+919518377949"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#b8c2b4] px-4 text-xs font-medium text-[#284639] transition hover:bg-white/70 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60 sm:text-sm"
        >
          <Phone size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Talk to a real person</span>
          <span className="sm:hidden">Call us</span>
        </a>
      </header>

      <main className="mx-auto grid w-full max-w-[1400px] items-start gap-10 px-5 pb-14 pt-7 sm:px-9 sm:pt-10 md:px-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-14 lg:px-14 lg:pb-20 lg:pt-12">
        <section className="order-2 mx-auto w-full max-w-[540px] lg:order-1 lg:mx-0 lg:pb-8">
          <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#74806e] sm:text-[11px]">
            <span className="h-px w-8 bg-[#a45a3c]" />
            A CRM for the human side of sales
          </p>
          <h1 className="mt-5 max-w-[520px] text-[clamp(2.4rem,4vw,3.8rem)] font-medium leading-[1.04] tracking-[-.055em] text-[#12342b]">
            Let’s make your next step <span className="font-serif font-normal italic text-[#a45a3c]">clear.</span>
          </h1>
          <p className="mt-5 max-w-[440px] text-sm leading-7 text-[#5d6b5d] sm:text-base">
            Tell us a little about your team. We’ll help you find a setup that keeps every relationship and next step in view.
          </p>

          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[#526553] sm:text-sm">
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#668260]" aria-hidden="true" /> About 2 minutes</span>
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#668260]" aria-hidden="true" /> No commitment</span>
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#668260]" aria-hidden="true" /> A real conversation</span>
          </div>

          <div className="mt-8 border-l-2 border-[#c77b59] pl-4">
            <p className="max-w-[390px] font-serif text-[15px] italic leading-6 text-[#586653]">
              Your team’s way of working is the right place to start.
            </p>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-[.13em] text-[#879080]">
              A thoughtful fit, from the first conversation
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#dfe1d8] pt-5 text-xs text-[#526553] sm:text-sm">
            <a className="inline-flex items-center gap-2 font-medium transition hover:text-[#a45a3c]" href="tel:+919518377949">
              <Phone size={14} aria-hidden="true" /> +91 95183 77949
            </a>
            <a className="inline-flex items-center gap-2 font-medium transition hover:text-[#a45a3c]" href="mailto:support@rhinover.com">
              <Mail size={14} aria-hidden="true" /> support@rhinover.com
            </a>
          </div>
        </section>

        <section
          aria-labelledby="form-title"
          className="order-1 mx-auto w-full max-w-[680px] border border-[#e2e4dc] bg-[#fffefa] lg:order-2 lg:mx-0 lg:justify-self-end"
        >
          <div className="h-[3px] bg-[#e9e9e1]">
            <div className={`h-full bg-[#6e8c68] transition-all duration-500 ${step === 0 ? "w-1/2" : "w-full"}`} />
          </div>
          {step < 2 && (
            <div className="flex items-center justify-between border-b border-[#e8e9e2] px-6 py-4 sm:px-8">
              <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#74806e]">
                Step {step + 1} <span className="px-1 text-[#b3b7ac]">/</span> 2
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#879080]">
                <Clock3 size={13} aria-hidden="true" /> About 2 minutes
              </span>
            </div>
          )}

          {step === 0 && (
            <form
              onSubmit={(event) => { event.preventDefault(); if (stepOneValid) setStep(1); }}
              className="px-6 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-7"
            >
              <h2 id="form-title" className="text-[24px] font-medium leading-tight tracking-[-.025em] text-[#17382e] sm:text-[28px]">
                Let’s get to know you
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#697568]">
                So we can make this conversation useful from the start.
              </p>

              <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Your name <span className="text-[#a45a3c]">*</span>
                  <input className={fieldClass} autoComplete="name" required value={enquiry.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Priya Sharma" />
                </label>
                <label className={labelClass}>
                  Work email <span className="text-[#a45a3c]">*</span>
                  <input className={fieldClass} type="email" autoComplete="email" required value={enquiry.email} onChange={(event) => update("email", event.target.value)} placeholder="you@company.com" />
                </label>
                <label className={labelClass}>
                  Business name <span className="text-[#8e968b]">(optional)</span>
                  <input className={fieldClass} autoComplete="organization" value={enquiry.businessName} onChange={(event) => update("businessName", event.target.value)} placeholder="Your company" />
                </label>
                <label className={labelClass}>
                  Phone number <span className="text-[#8e968b]">(optional)</span>
                  <input className={fieldClass} type="tel" autoComplete="tel" value={enquiry.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+91 98765 43210" />
                </label>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-[#e8e9e2] pt-5">
                <span className="text-[11px] text-[#879080]"><span className="text-[#a45a3c]">*</span> Required</span>
                <button type="submit" disabled={!stepOneValid} className={primaryButtonClass}>
                  Continue <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {step === 1 && (
            <form onSubmit={submitEnquiry} className="px-6 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-7">
              <h2 id="form-title" className="text-[24px] font-medium leading-tight tracking-[-.025em] text-[#17382e] sm:text-[28px]">
                What would make work easier?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#697568]">
                Pick your main focus. The other details are optional.
              </p>

              <fieldset className="mt-6">
                <legend className="text-[13px] font-medium text-[#314c3c]">What best describes your workflow?</legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {workflows.map((workflow) => {
                    const selected = enquiry.workflow === workflow;
                    return (
                      <button
                        key={workflow}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => update("workflow", workflow)}
                        className={`min-h-[44px] border px-3 py-2 text-left text-xs leading-4 transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60 sm:text-[13px] ${selected ? "border-[#6e8c68] bg-[#e9eee3] font-medium text-[#284639]" : "border-[#e2e4dc] bg-[#fffefa] text-[#667366] hover:border-[#9cab96] hover:bg-[#f7f7f1]"}`}
                      >
                        <span className="flex items-center justify-between gap-1">{workflow}{selected && <Check size={13} aria-hidden="true" />}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Team size <span className="text-[#8e968b]">(optional)</span>
                  <select className={fieldClass} value={enquiry.teamSize} onChange={(event) => update("teamSize", event.target.value)}>
                    <option value="">Choose a range</option><option>Just me</option><option>2–10 people</option><option>11–50 people</option><option>51–200 people</option><option>201+ people</option>
                  </select>
                </label>
                <label className={labelClass}>
                  Industry <span className="text-[#8e968b]">(optional)</span>
                  <input className={fieldClass} value={enquiry.industry} onChange={(event) => update("industry", event.target.value)} placeholder="e.g. Healthcare" />
                </label>
                <label className={labelClass}>
                  Tools you use today <span className="text-[#8e968b]">(optional)</span>
                  <input className={fieldClass} value={enquiry.currentTools} onChange={(event) => update("currentTools", event.target.value)} placeholder="Sheets, another CRM…" />
                </label>
                <label className={labelClass}>
                  What would you like to improve? <span className="text-[#8e968b]">(optional)</span>
                  <textarea className={`${fieldClass} min-h-[76px] resize-y`} rows={2} value={enquiry.goals} onChange={(event) => update("goals", event.target.value)} placeholder="A sentence is plenty" />
                </label>
              </div>

              <div className="mt-6 flex items-start gap-2 border-t border-[#e8e9e2] pt-4 text-xs leading-5 text-[#778174]">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#668260]" aria-hidden="true" />
                <span>Your details are shared with the Rhinover team only to respond to your enquiry.</span>
              </div>
              {status === "error" && (
                <p role="alert" className="mt-4 border border-[#efd8cc] bg-[#fdf3ee] px-4 py-3 text-sm text-[#863d1c]">
                  We couldn’t send that just now. Please try again, or email <a className="font-medium underline" href="mailto:support@rhinover.com">support@rhinover.com</a>.
                </p>
              )}
              <div className="mt-5 flex items-center justify-between">
                <button type="button" onClick={() => { setStatus("idle"); setStep(0); }} className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-medium text-[#667366] transition hover:text-[#17382e] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60">
                  <ArrowLeft size={15} aria-hidden="true" /> Back
                </button>
                <button type="submit" disabled={status === "sending"} className={primaryButtonClass}>
                  {status === "sending" ? "Sending…" : "Send my enquiry"}<ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="px-7 py-12 text-center sm:px-12 sm:py-16">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e9eee3] text-[#668260]">
                <CheckCircle2 size={27} aria-hidden="true" />
              </span>
              <h2 id="form-title" className="mt-6 text-[28px] font-medium tracking-[-.025em] text-[#17382e]">You’re in good hands.</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#697568] sm:text-base">
                Thanks, {enquiry.name.split(" ")[0]}. Your enquiry is with our team. We’ll be in touch soon to talk through what you need.
              </p>
              <p className="mt-6 text-sm text-[#697568]">Need us sooner? <a className="font-medium text-[#315c42] hover:text-[#a45a3c]" href="tel:+919518377949">Call +91 95183 77949</a></p>
              <Link href="/" className="mt-8 inline-flex min-h-11 items-center gap-1 rounded-full border border-[#b8c2b4] px-5 text-sm font-medium text-[#284639] transition hover:bg-white/70 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#a5bd91]/60">
                Back to Rhinover <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
