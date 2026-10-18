"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export function CapabilitiesSection() {
  return (
    <section className="participant-promo-section relative w-full overflow-hidden bg-[#54152b] text-white py-0 my-0">
      {/* Decorative rich wine gradient overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,#691c37_0%,#54152b_55%,#421021_100%)] opacity-85"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1260px] px-6 sm:px-10 lg:px-12 min-h-[360px] lg:min-h-[420px] flex flex-col-reverse lg:flex-row items-center justify-between">
        {/* LEFT COLUMN: Celebrating Person Illustration (Flush with bottom edge of section) */}
        <div className="relative w-full lg:w-[46%] flex items-end justify-center lg:justify-start self-end pt-6 lg:pt-0">
          <Image
            src="/67fef1a95d35337ddee955de_P-illo.svg"
            alt="Celebrating closing deals"
            width={387}
            height={482}
            className="w-auto h-[280px] sm:h-[340px] lg:h-[400px] max-w-full object-contain object-bottom block select-none pointer-events-none"
            priority
          />
        </div>

        {/* RIGHT COLUMN: Left-Aligned Text Content & Pill CTA Button */}
        <div className="relative z-10 w-full lg:w-[54%] flex flex-col items-start justify-center px-2 sm:px-6 lg:pl-10 lg:pr-4 py-12 lg:py-16">
          {/* Newsreader Serif Headline */}
          <h2 className="font-newsreader text-[34px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.12] tracking-[-0.015em] text-white max-w-[540px]">
            Want to turn website leads<br className="hidden sm:inline" /> into paying customers?
          </h2>

          {/* Subtitle with soft pink underline metric highlight */}
          <p className="mt-4 sm:mt-5 font-sans text-sm sm:text-base text-white/95 max-w-[480px] leading-relaxed">
            Sales teams using Rhinover connect in{" "}
            <span className="relative inline-block font-bold text-white">
              <span className="relative z-10">under 2 minutes</span>
              <span className="absolute bottom-0 left-0 right-0 h-[5px] bg-[#d9728e]/60 -z-0 rounded-sm" />
            </span>{" "}
            and close <strong className="font-bold text-white">3.4x more revenue</strong> with automated outreach.
          </p>

          {/* White-bordered Pill CTA Button */}
          <div className="mt-7 sm:mt-8">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-full border border-white/90 px-8 py-3 text-[14px] sm:text-[15px] font-medium text-white transition-all duration-200 hover:bg-white hover:text-[#54152b] hover:shadow-lg active:scale-[0.98]"
            >
              Sign up to start closing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
