"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { faqItems } from "@/lib/faqs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

export const HowItWorksStepsSection = () => {
  return (
    <section className="how-it-works-section" id="how-it-works">
      {/* 1. Trust Bar Frame (Exact Sketch Border Box matching Image 3) */}
      <div className="trust-bar-wrap">
        <div className="trust-bar-box">
          {/* Hand-drawn sketchy border SVG dynamically framing the box */}
          <svg
            className="trust-sketch-border"
            viewBox="0 0 1107 152"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M1104.91 122.976C1105.54 131.126 1105.81 131.874 1105.92 143.476C1105.93 145.104 1105.96 146.823 1105.98 149.527C1105.96 150.196 1105.6 150.577 1104.96 150.682C1104.45 150.695 1103.93 150.708 1103.41 150.734C1102.69 150.76 1101.94 150.773 1101.19 150.8C1099.7 150.839 1098.15 150.878 1096.56 150.931C1093.4 150.997 174.941 151.062 171.528 151.127C164.703 151.232 157.472 151.298 150.279 151.298C135.895 151.324 121.628 151.18 110.879 151.075C105.748 150.983 91.2713 150.891 86.1921 150.76C80.4304 150.563 80.916 150.484 75.6661 150.012C75.5874 150.012 75.5218 149.946 75.5349 149.894C75.5349 149.841 75.6005 149.802 75.6661 149.789C81.2966 149.25 80.4304 149.224 86.1921 149.067C94.3031 148.922 111.523 149.067 119.686 149.08C129.989 149.145 142.273 149.224 154.676 149.185C160.884 149.132 167.105 149.093 173.129 149.04C176.135 148.988 1094.24 148.949 1097.11 148.91C1098.55 148.883 1099.97 148.844 1101.36 148.818C1102.06 148.805 1102.75 148.792 1103.44 148.778H1103.96C1103.96 148.778 1104.01 148.752 1104 148.726C1104 145.445 1104 142.991 1104 140.628C1103.96 134.748 1104.05 135.09 1104.25 129.223C1104.33 126.283 1104.43 125.548 1104.66 123.002C1104.66 122.923 1104.71 122.857 1104.77 122.857C1104.83 122.857 1104.88 122.923 1104.88 123.002L1104.91 122.976Z"
              fill="black"
            />
            <path
              d="M68.0521 1.60119C80.9273 1.1812 82.1348 0.944954 100.43 0.997452C112.308 0.997452 126.916 0.958078 142.259 0.787459C149.923 0.682462 157.772 0.577466 165.542 0.459344C173.443 0.301849 1097.15 0.144371 1104.64 0C1104.93 0 1105.17 0.0787474 1105.37 0.183744C1105.58 0.301866 1105.77 0.498734 1105.88 0.695603C1106.13 1.03684 1106.05 1.79807 1106.06 2.17868C1106.06 2.74304 1106.06 3.3074 1106.06 3.87176C1106.06 4.98735 1106.06 6.10294 1106.06 7.2054C1106.06 9.41033 1106.08 11.5628 1106.09 13.6758C1106.1 17.9019 1106.11 21.9574 1106.13 25.8292C1106.15 33.5858 1106.17 40.6206 1106.18 46.8942C1106.17 54.9921 1106.27 77.8813 1106.18 85.8742C1106.05 94.9696 1105.94 94.2215 1105.52 102.503C1105.52 102.634 1105.46 102.726 1105.41 102.726C1105.35 102.726 1105.31 102.621 1105.3 102.503C1104.72 93.6046 1104.71 94.9696 1104.5 85.8874C1104.29 73.0909 1104.19 45.8967 1104.08 33.0084C1104.04 24.0049 1104 13.9908 1103.95 2.09994C1096.56 2.24431 172.957 2.40178 165.095 2.55928C157.116 2.65115 149.005 2.75615 140.985 2.86115C124.96 2.99239 109.316 2.97926 95.8631 2.84802C86.584 2.79552 87.109 2.70365 77.8431 2.38866C73.2101 2.24429 72.042 2.11304 68.0259 1.8243C67.8946 1.8243 67.8027 1.75868 67.8027 1.69305C67.8027 1.64056 67.9077 1.58806 68.0259 1.58806L68.0521 1.60119Z"
              fill="black"
            />
            <path
              d="M4.45179 1.91564C7.85106 1.44316 8.16605 1.19379 12.9697 1.24629C22.485 1.29879 38.707 0.931298 48.2748 0.85255C50.401 0.865675 56.4252 0.786927 58.5251 0.905049C60.9138 1.06254 60.7169 1.16754 62.8956 1.6269C62.935 1.6269 62.9612 1.69252 62.9481 1.74502C62.9481 1.79752 62.9219 1.8369 62.8956 1.85002C60.5594 2.38813 60.9138 2.40125 58.5251 2.585C55.1652 2.74249 48.0254 2.83436 44.6393 2.93936C35.0715 3.10998 21.3169 3.42497 11.7359 3.08373C9.29477 3.03123 9.43914 2.95249 6.99797 2.65062C5.77738 2.50625 5.47551 2.40125 4.42555 2.12564C4.38617 2.12564 4.37305 2.06001 4.37305 2.00751C4.37305 1.95502 4.3993 1.90252 4.43867 1.90252L4.45179 1.91564Z"
              fill="black"
            />
            <path
              d="M1.03932 3.9239C1.61681 8.96375 1.8793 9.43623 1.9318 16.6023C2.07617 30.8293 2.15491 55.018 2.11554 69.2713C2.07617 72.4474 2.11554 81.4115 1.99742 84.5483C1.83992 88.1051 1.73493 87.8163 1.28869 91.0581C1.28869 91.1106 1.22307 91.15 1.17057 91.15C1.11807 91.15 1.0787 91.1106 1.06557 91.0712C0.514339 87.5801 0.501215 88.1182 0.31747 84.5614C0.146851 79.5478 0.120601 68.8907 0.0681031 63.8377C0.0287293 49.5581 -0.0631428 29.0838 0.0681031 14.8304C0.0681031 11.1949 0.159975 11.4049 0.383093 7.76941C0.48809 5.95822 0.593087 5.49885 0.829329 3.9239C0.829329 3.8714 0.894952 3.83203 0.947451 3.83203C0.999949 3.83203 1.05245 3.8714 1.05245 3.9239H1.03932Z"
              fill="black"
            />
            <path
              d="M1.48836 99.2991C2.03959 105.98 2.30208 106.596 2.30208 116.099C2.30208 125.194 2.30208 137.387 2.30208 149.75C4.99263 149.711 7.69629 149.684 10.3606 149.645C13.5499 149.632 16.6998 149.619 19.7447 149.593C25.8214 149.593 31.5043 149.579 36.321 149.566C40.5209 149.619 52.3724 149.435 56.5198 149.422C61.2315 149.461 60.8509 149.566 65.1558 149.868C65.2214 149.868 65.2739 149.921 65.2739 149.986C65.2739 150.039 65.2214 150.091 65.1689 150.091C60.5753 150.8 61.284 150.8 56.5723 151.102C49.9312 151.469 35.8092 151.601 29.1156 151.64C24.9814 151.653 20.4534 151.679 15.676 151.692C13.2874 151.706 10.8331 151.732 8.3394 151.745C7.09256 151.758 5.8326 151.771 4.55951 151.784L2.65645 151.811C2.48583 151.797 1.6196 151.863 1.06837 151.797C0.556513 151.627 0.254647 151.338 0.202148 150.695C0.228398 144.198 0.254647 137.557 0.280896 131.179C0.333394 124.971 0.385893 119.012 0.425267 113.697C0.438391 108.88 0.530263 109.156 0.779631 104.352C0.897752 101.95 1.00275 101.347 1.25212 99.2597C1.25212 99.1941 1.31774 99.1416 1.37024 99.1416C1.42274 99.1416 1.47523 99.1941 1.47523 99.2597L1.48836 99.2991Z"
              fill="black"
            />
          </svg>

          {/* Internal Content Frame - Everything Inside */}
          <div className="trust-inner-content">
            {/* Star Badge Icon */}
            <div className="trust-icon-box shrink-0">
              <Image
                src="/userinterviews/67feea9151a787e40d33779c_badge-white.svg"
                alt="star badge icon"
                width={40}
                height={40}
                className="icon-40w object-contain"
              />
            </div>

            {/* Metrics text */}
            <div className="trust-stats-content">
              <p className="stat-bar-txt desktop-only">
                <span className="bold-big">&lt; 2 MINUTES</span> to first contact{" "}
                <span className="pipe-sep">|</span>{" "}
                <span className="bold-big">100%</span> verified connection rate{" "}
                <span className="pipe-sep">|</span>{" "}
                <span className="bold-big">3.4x</span> faster deal velocity
                <br />
                <span className="bold-big">1-CLICK</span> Exotel &amp; Twilio dialers{" "}
                <span className="pipe-sep">|</span>{" "}
                <span className="bold-big">WHATSAPP</span> automated outreach{" "}
                <span className="pipe-sep">|</span>{" "}
                <span className="bold-big">FLAT</span> team workspace plans
              </p>
              <p className="stat-bar-txt mobile-only">
                <span className="bold-big">&lt; 2 MINUTES</span> to first contact
                <br />
                <span className="bold-big">100%</span> verified connection rate
                <br />
                <span className="bold-big">3.4x</span> faster deal velocity
                <br />
                <span className="bold-big">1-CLICK</span> Exotel &amp; Twilio dialers
                <br />
                <span className="bold-big">WHATSAPP</span> automated outreach
                <br />
                <span className="bold-big">FLAT</span> team workspace plans
              </p>
            </div>

            {/* Sparkle Icon */}
            <div className="trust-icon-box shrink-0 hide-mobile">
              <Image
                src="/userinterviews/67feea900fe3c0b37907f19d_stars-white.svg"
                alt="sparkle icon"
                width={40}
                height={40}
                className="icon-40w object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main 2-Column Steps Layout (Matching User Interviews Mobile & Desktop Reference) */}
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 mt-10 sm:mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">

          {/* LEFT COLUMN: Title + Eyebrow + Mascot */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Mobile & Desktop Header Layout */}
            <div className="flex items-start justify-between gap-4 lg:block">
              <div className="flex-1 min-w-0">
                <h2 className="font-newsreader text-[32px] sm:text-[42px] lg:text-[48px] xl:text-[56px] font-normal leading-[1.06] tracking-[-0.02em] text-[#111827]">
                  Start closing deals
                </h2>
                <div className="mt-2.5 sm:mt-3.5 flex items-center">
                  <div className="relative inline-flex items-center">
                    <span className="font-mono text-[11px] sm:text-xs xl:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                      SEE HOW IT WORKS
                    </span>
                    {/* Subtle highlighter stroke through the center */}
                    <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
                  </div>
                </div>
              </div>

              {/* Mobile-only Mascot in top-right corner matching reference */}
              <div className="block lg:hidden shrink-0 -mt-1 sm:-mt-2">
                <Image
                  src="/userinterviews/67feedbb0534f99dba13c192_start-recruiting.svg"
                  alt="Start closing deals speed-to-lead workflow"
                  width={110}
                  height={75}
                  className="w-[90px] sm:w-[115px] h-auto object-contain"
                  priority
                />
              </div>
            </div>

            {/* Desktop-only Mascot sitting right below the text with a natural, tight gap */}
            <div className="hidden lg:block mt-7 xl:mt-8 select-none pointer-events-none">
              <Image
                src="/userinterviews/67feedbb0534f99dba13c192_start-recruiting.svg"
                alt="Start closing deals speed-to-lead workflow"
                width={150}
                height={95}
                className="w-[130px] xl:w-[150px] h-auto object-contain"
                priority
              />
            </div>
          </div>

          {/* RIGHT COLUMN: 3 Structured Steps with Clean Dividers */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Top Divider:
                On mobile: Full divider separating header row from Step 1
                On desktop: Rule spanning the entire top of right column
            */}
            <div className="w-full h-[1.5px] bg-[#111827] mb-7 lg:mb-8" />

            {/* Step 1 */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6">
              {/* Step indicator with icon and badge */}
              <div className="flex items-center gap-3 sm:w-[150px] lg:w-[160px] xl:w-[175px] shrink-0">
                <Image
                  src="/userinterviews/67feee67ce384b4caa8495fd_target.svg"
                  alt="Target icon"
                  width={36}
                  height={36}
                  className="size-[32px] sm:size-[36px] object-contain shrink-0"
                />
                <div className="flex items-center">
                  <span className="relative inline-flex items-center">
                    <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#111827] relative z-10">
                      STEP 1:
                    </span>
                    <span className="absolute -inset-x-0.5 h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
                  </span>
                  <span className="h-[7px] w-6 bg-[#e5e5dc] rounded-r-xs inline-block" />
                </div>
              </div>

              {/* Step details */}
              <div className="flex-1 min-w-0 mt-1 sm:mt-0">
                <h3 className="font-sans text-[17px] sm:text-[18px] lg:text-[19px] font-bold text-[#111827] leading-snug">
                  Capture and qualify website visitors
                </h3>
                <p className="mt-1.5 font-mono text-[13px] sm:text-[13.5px] xl:text-[14px] text-[#4b5563] leading-relaxed">
                  RhinoSDK detects high-intent visitors and routes them to reps in seconds
                </p>
              </div>
            </div>

            {/* Divider between Step 1 and Step 2 */}
            <div className="w-full h-[1px] bg-[#111827] my-6 lg:my-7" />

            {/* Step 2 */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6">
              <div className="flex items-center gap-3 sm:w-[150px] lg:w-[160px] xl:w-[175px] shrink-0">
                <Image
                  src="/userinterviews/67feefa7464b6bc0e77c9f53_Integrate.svg"
                  alt="Integrate icon"
                  width={36}
                  height={36}
                  className="size-[32px] sm:size-[36px] object-contain shrink-0"
                />
                <div className="flex items-center">
                  <span className="relative inline-flex items-center">
                    <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#111827] relative z-10">
                      STEP 2:
                    </span>
                    <span className="absolute -inset-x-0.5 h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
                  </span>
                  <span className="h-[7px] w-6 bg-[#e5e5dc] rounded-r-xs inline-block" />
                </div>
              </div>

              <div className="flex-1 min-w-0 mt-1 sm:mt-0">
                <h3 className="font-sans text-[17px] sm:text-[18px] lg:text-[19px] font-bold text-[#111827] leading-snug">
                  Connect 1-click calls and WhatsApp
                </h3>
                <p className="mt-1.5 font-mono text-[13px] sm:text-[13.5px] xl:text-[14px] text-[#4b5563] leading-relaxed">
                  Built-in Exotel &amp; Twilio dialers, automated WhatsApp follow-ups, and email sync
                </p>
              </div>
            </div>

            {/* Divider between Step 2 and Step 3 */}
            <div className="w-full h-[1px] bg-[#111827] my-6 lg:my-7" />

            {/* Step 3 */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6">
              <div className="flex items-center gap-3 sm:w-[150px] lg:w-[160px] xl:w-[175px] shrink-0">
                <Image
                  src="/userinterviews/67d305c576e2a852c6a04a2d_stars.svg"
                  alt="Stars icon"
                  width={36}
                  height={36}
                  className="size-[32px] sm:size-[36px] object-contain shrink-0"
                />
                <div className="flex items-center">
                  <span className="relative inline-flex items-center">
                    <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#111827] relative z-10">
                      STEP 3:
                    </span>
                    <span className="absolute -inset-x-0.5 h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
                  </span>
                  <span className="h-[7px] w-6 bg-[#e5e5dc] rounded-r-xs inline-block" />
                </div>
              </div>

              <div className="flex-1 min-w-0 mt-1 sm:mt-0">
                <h3 className="font-sans text-[17px] sm:text-[18px] lg:text-[19px] font-bold text-[#111827] leading-snug">
                  Automate every follow-up in your pipeline
                </h3>
                <p className="mt-1.5 font-mono text-[13px] sm:text-[13.5px] xl:text-[14px] text-[#4b5563] leading-relaxed">
                  Live SLA countdown timers, stage dwell alerts, and zero lost opportunities
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-8 sm:pt-9 flex justify-start">
              <Link
                href="/affordable-customizable-crm#pricing"
                className="inline-flex items-center justify-center rounded-full bg-[#1b4d47] hover:bg-[#143c37] px-7 sm:px-8 py-3.5 text-sm sm:text-[15px] font-semibold text-white transition-all shadow-sm hover:shadow"
              >
                See plans &amp; pricing
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

// Aliases for compatibility across other pages
export const AutomationSection = HowItWorksStepsSection;
export const AnalyticsSection = () => null;
export const HowItWorksSection = HowItWorksStepsSection;

export const FAQSection = () => {
  return (
    <section id="faqs" className="scroll-mt-24 border-t border-[#ebebeb] bg-[#fffcf6] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto grid max-w-[1240px] gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-16">
        <div>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="relative inline-flex items-center">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                GOOD QUESTIONS
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            {/* Hand-drawn Question Badge SVG from User Interviews assets */}
            <div className="shrink-0 -mt-2">
              <Image
                src="/683de8baeef8001f005cc0f7_question-filled.svg"
                alt="FAQ question mark badge"
                width={48}
                height={52}
                className="w-10 sm:w-12 h-auto object-contain select-none"
              />
            </div>
          </div>
          <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[52px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827]">
            Before you move forward.
          </h2>
          <p className="mt-4 max-w-[380px] text-sm sm:text-base text-[#4b5563] leading-relaxed">
            A few answers about getting started with Rhinover, setting response SLAs, and planning a custom setup.
          </p>
        </div>

        <Accordion className="w-full">
          {faqItems.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-b border-[#e5e7eb] py-2">
              <AccordionTrigger className="py-4 text-left font-sans text-base sm:text-[17px] font-bold text-[#111827] hover:no-underline hover:text-[#1b4d47] transition-colors">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 font-sans text-sm sm:text-[14.5px] leading-relaxed text-[#4b5563]">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export const TwoWaysSection = () => {
  return (
    <section id="solutions" className="scroll-mt-24 bg-[#fffcf6] px-5 py-20 font-sans sm:px-8 sm:py-24 lg:px-12 lg:py-28 border-t border-[#ebebeb]">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-10 sm:mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center mb-3">
              <div className="relative inline-flex items-center">
                <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                  START WHERE YOU ARE
                </span>
                <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
              </div>
            </div>
            <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] max-w-[660px]">
              Start simple. Make it yours as you grow.
            </h2>
          </div>
          <p className="max-w-[420px] text-sm sm:text-base text-[#4b5563] leading-relaxed pb-1">
            Start organizing your inbound speed-to-lead and deals today. Bring us in when your workflow calls for bespoke pipeline architecture.
          </p>
        </div>

        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2">
          {/* Card 1: Ready-to-use CRM */}
          <article className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#e4eae8] bg-white p-6 sm:p-8 lg:p-10 shadow-xs hover:shadow-md transition-all duration-300">
            <div>
              {/* Header: Clean Transparent SVG + Tier Tag */}
              <div className="flex items-center justify-between gap-3 border-b border-[#f0f3f2] pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/68116894be3ff874d944830d_search-em.svg"
                    alt=""
                    width={24}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#15803d] truncate">
                    Self-Serve CRM
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#edf7ed] border border-[#bbf7d0]/60 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#15803d]">
                  01
                </span>
              </div>

              <h3 className="font-newsreader text-[26px] sm:text-[32px] font-normal text-[#111827] leading-snug mt-5 sm:mt-7">
                Get your deals in order.
              </h3>
              <p className="mt-2.5 sm:mt-3 text-sm text-[#4b5563] leading-relaxed">
                Use Rhinover’s ready-to-go CRM to bring leads, countdown SLAs, automated WhatsApp touches, and rep calls into one shared view.
              </p>
              <ul className="mt-6 space-y-3 font-sans text-xs sm:text-[13px] text-[#374151]">
                {[
                  "One place for open opportunities and SLA countdowns",
                  "Automated Exotel & Twilio 1-click calls and WhatsApp",
                  "Flat team workspace pricing (5 seats Pro, 15 Growth)",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#edf7ed] border border-[#bbf7d0] text-[#15803d]">
                      <Check size={11} strokeWidth={2.5} />
                    </span>
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7 sm:mt-8 pt-5 sm:pt-6 border-t border-[#f0f3f2]">
              <Link
                href="/affordable-customizable-crm#pricing"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1b4d47] hover:bg-[#143c37] px-7 py-3.5 text-sm font-semibold text-white transition-all shadow-xs hover:shadow-md active:scale-[0.99] group text-center"
              >
                <span>Explore pricing plans</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>

          {/* Card 2: Custom CRM Architecture */}
          <article className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#0f3d42] bg-gradient-to-b from-[#03252a] to-[#01171a] p-6 sm:p-8 lg:p-10 text-white shadow-md hover:shadow-xl transition-all duration-300">
            {/* Soft ambient glow without scratch lines */}
            <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-[#134e4a]/30 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-[#abffae]/5 blur-2xl" />

            <div className="relative z-10">
              {/* Header: Clean Transparent SVG + Tier Tag */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/682e1791a330abb9e039ae4f_lock-em.svg"
                    alt=""
                    width={22}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#abffae] truncate">
                    Custom Build
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-white/10 border border-white/10 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#abffae]">
                  02
                </span>
              </div>

              <h3 className="font-newsreader text-[26px] sm:text-[32px] font-normal text-white leading-snug mt-5 sm:mt-7">
                Make the system fit.
              </h3>
              <p className="mt-2.5 sm:mt-3 text-sm text-[#a1c2c6] leading-relaxed">
                Map your actual pipeline, custom fields, internal handoffs, and telephony routing. Then scope the exact Rhinover build your team needs.
              </p>
              <ul className="mt-6 space-y-3 font-sans text-xs sm:text-[13px] text-[#e2f4ff]">
                {[
                  "Begin with your team’s existing workflow & handoffs",
                  "Automate the exact handoff bottlenecks slowing deals down",
                  "Guaranteed fixed scope with dedicated solution architect",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#abffae] text-[#032125]">
                      <Check size={11} strokeWidth={2.5} />
                    </span>
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative z-10 mt-7 sm:mt-8 pt-5 sm:pt-6 border-t border-white/10">
              <Link
                href="/custom-crm"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#abffae] hover:bg-[#96f299] px-7 py-3.5 text-sm font-bold text-[#032125] transition-all shadow-xs hover:shadow-md active:scale-[0.99] group text-center"
              >
                <span>Explore custom build</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
