"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

export function ContactEnquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [goals, setGoals] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("Please enter your name and work email.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          businessName: businessName.trim() || undefined,
          teamSize: teamSize.trim() || undefined,
          goals: goals.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.message || "Could not send your message. Please email support@rhinover.com directly.",
        );
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(
        err?.message ||
          "Could not send your message. Please email support@rhinover.com directly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#b7e4c7] bg-[#f0fdf4] p-8 sm:p-10 text-center">
        <CheckCircle2 className="size-10 text-[#15803d] mx-auto mb-3" />
        <h2 className="font-newsreader text-3xl font-normal text-[#0b363b]">
          Message received
        </h2>
        <p className="mt-2 text-sm text-[#374151] max-w-md mx-auto leading-relaxed">
          Thanks, {name}. Our team in Pune has received your enquiry and will respond to{" "}
          <strong className="text-[#0b363b]">{email}</strong> within one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setGoals("");
          }}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-full border border-[#b7e4c7] bg-white px-5 text-xs font-semibold text-[#15803d] hover:bg-[#ecfdf5] cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#dce3da] bg-white p-6 sm:p-8 shadow-xs space-y-5"
    >
      <div>
        <h2 className="font-newsreader text-2xl sm:text-3xl font-normal text-[#0b363b]">
          Send us a message
        </h2>
        <p className="mt-1 text-sm text-[#54645e]">
          Tell us about your sales process, migration timeline, or demo request.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
            Your Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rohan Kulkarni"
            className="w-full h-11 rounded-lg border border-[#d5ddd3] bg-[#fffdfa] px-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
            Work Email *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rohan@company.com"
            className="w-full h-11 rounded-lg border border-[#d5ddd3] bg-[#fffdfa] px-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
            Phone / WhatsApp (Optional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full h-11 rounded-lg border border-[#d5ddd3] bg-[#fffdfa] px-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-company" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
            Company Name (Optional)
          </label>
          <input
            id="contact-company"
            type="text"
            maxLength={160}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Acme Industrial"
            className="w-full h-11 rounded-lg border border-[#d5ddd3] bg-[#fffdfa] px-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-team-size" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
          Sales Team Size (Optional)
        </label>
        <select
          id="contact-team-size"
          value={teamSize}
          onChange={(e) => setTeamSize(e.target.value)}
          className="w-full h-11 rounded-lg border border-[#d5ddd3] bg-[#fffdfa] px-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none"
        >
          <option value="">Select team size</option>
          <option value="1">Just me (1 seat)</option>
          <option value="2-5">2–5 people (Pro tier)</option>
          <option value="6-15">6–15 people (Growth tier)</option>
          <option value="16+">16+ people (Custom tier)</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-goals" className="block text-xs font-semibold text-[#0b363b] mb-1.5">
          How can we help?
        </label>
        <textarea
          id="contact-goals"
          rows={4}
          maxLength={2000}
          value={goals}
          onChange={(e) => setGoals(e.target.value)}
          placeholder="Tell us what you're looking to set up — pipelines, speed-to-lead SLAs, calling, migration, or a live walkthrough."
          className="w-full rounded-lg border border-[#d5ddd3] bg-[#fffdfa] p-3.5 text-sm text-[#0b363b] focus:border-[#0b363b] focus:outline-none resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="group inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white transition-all hover:bg-[#1b5144] disabled:opacity-60 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Sending…</span>
          </>
        ) : (
          <>
            <span>Send message</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}
