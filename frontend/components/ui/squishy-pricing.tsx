"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export interface PricingCardProps {
  label: string;
  monthlyPrice: string;
  priceUnit?: string;
  description: string;
  cta: string;
  background: string;
  BGComponent: React.ComponentType;
  onCtaClick?: () => void;
  isLoading?: boolean;
  textColor?: string;
  ctaClassName?: string;
  features?: string[];
  popularBadge?: string;
}

export const Component = () => {
  return (
    <section className="bg-background px-4 py-12 min-h-screen transition-colors">
      <div className="mx-auto flex w-fit flex-wrap justify-center gap-4">
        <PricingCard
          label="Individual"
          monthlyPrice="299"
          description="For individuals who want to understand why their landing pages aren't working"
          cta="Sign up"
          background="bg-indigo-500 dark:bg-indigo-600"
          BGComponent={BGComponent1}
        />
        <PricingCard
          label="Company"
          monthlyPrice="999"
          description="For mid-sized companies who are serious about boosting their revenue by 30%"
          cta="Sign up"
          background="bg-purple-500 dark:bg-purple-600"
          BGComponent={BGComponent2}
        />
        <PricingCard
          label="Enterprise"
          monthlyPrice="4,999"
          description="For large enterprises looking to outsource their conversion rate optimization"
          cta="Book a call"
          background="bg-pink-500 dark:bg-pink-600"
          BGComponent={BGComponent3}
        />
      </div>
    </section>
  );
};

export const PricingCard = ({
  label,
  monthlyPrice,
  priceUnit = "Month",
  description,
  cta,
  background,
  BGComponent,
  onCtaClick,
  isLoading = false,
  textColor = "text-white",
  ctaClassName,
  features,
  popularBadge,
}: PricingCardProps) => {
  const isLight = textColor.includes("spruce") || textColor.includes("neutral-900");

  return (
    <motion.div
      whileHover="hover"
      transition={{ duration: 0.8, ease: "backInOut" }}
      variants={{ hover: { scale: 1.03 } }}
      className={`relative min-h-[480px] w-80 shrink-0 overflow-hidden rounded-2xl p-7 ${background} shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between`}
    >
      {/* Optional Top Floater Badge */}
      {popularBadge && (
        <div className="absolute top-3.5 right-4 z-20 bg-emerald-500 text-spruce-950 font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
          {popularBadge}
        </div>
      )}

      <div className={`relative z-10 ${textColor}`}>
        <span
          className={`mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold tracking-tight border shadow-xs ${
            isLight
              ? "bg-[#eae6db] text-spruce-800 border-charcoal-200"
              : "bg-white/20 text-white border-white/25 backdrop-blur-sm"
          }`}
        >
          {label}
        </span>

        <motion.div
          initial={{ scale: 0.9 }}
          variants={{ hover: { scale: 1 } }}
          transition={{ duration: 0.8, ease: "backInOut" }}
          className="my-3 origin-top-left"
        >
          <div className="flex items-baseline gap-1">
            <span className="text-4xl sm:text-5xl font-black tracking-tight font-sans">
              {monthlyPrice}
            </span>
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                isLight ? "text-spruce-500" : "text-white/80"
              }`}
            >
              /{priceUnit}
            </span>
          </div>
        </motion.div>

        <p
          className={`text-xs leading-relaxed mt-2 ${
            isLight ? "text-spruce-600" : "text-white/90"
          }`}
        >
          {description}
        </p>

        {features && features.length > 0 && (
          <ul className="mt-5 space-y-2 text-xs border-t pt-4 border-current/15">
            {features.map((feat, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <Check
                  className={`size-3.5 shrink-0 ${
                    isLight ? "text-emerald-700" : "text-emerald-300"
                  }`}
                />
                <span className="leading-snug">{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="relative z-20 pt-6">
        <button
          type="button"
          onClick={onCtaClick}
          disabled={isLoading}
          className={
            ctaClassName ||
            (isLight
              ? "w-full rounded-xl bg-[#123e34] hover:bg-[#1a5547] py-3 text-center text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-60"
              : "w-full rounded-xl border border-white/80 bg-white py-3 text-center text-xs font-extrabold uppercase tracking-wider text-[#123e34] shadow-md transition-all hover:bg-emerald-50 active:scale-95 cursor-pointer disabled:opacity-60")
          }
        >
          {isLoading ? "Processing..." : cta}
        </button>
      </div>

      <BGComponent />
    </motion.div>
  );
};

export const BGComponent1 = () => (
  <motion.svg
    width="320"
    height="480"
    viewBox="0 0 320 384"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    variants={{ hover: { scale: 1.4 } }}
    transition={{ duration: 0.8, ease: "backInOut" }}
    className="absolute inset-0 z-0 pointer-events-none"
  >
    <motion.circle
      variants={{ hover: { scaleY: 0.6, y: -20 } }}
      transition={{ duration: 0.8, ease: "backInOut", delay: 0.1 }}
      cx="160.5"
      cy="114.5"
      r="101.5"
      fill="rgba(0, 0, 0, 0.08)"
      className="dark:fill-white/10"
    />
    <motion.ellipse
      variants={{ hover: { scaleY: 2.1, y: -20 } }}
      transition={{ duration: 0.8, ease: "backInOut", delay: 0.1 }}
      cx="160.5"
      cy="265.5"
      rx="101.5"
      ry="43.5"
      fill="rgba(0, 0, 0, 0.08)"
      className="dark:fill-white/10"
    />
  </motion.svg>
);

export const BGComponent2 = () => (
  <motion.svg
    width="320"
    height="480"
    viewBox="0 0 320 384"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    variants={{ hover: { scale: 1.08 } }}
    transition={{ duration: 0.8, ease: "backInOut" }}
    className="absolute inset-0 z-0 pointer-events-none"
  >
    <motion.rect
      x="14"
      width="153"
      height="153"
      rx="15"
      fill="rgba(0, 0, 0, 0.18)"
      className="dark:fill-white/10"
      variants={{ hover: { y: 219, rotate: "90deg", scaleX: 1.8 } }}
      style={{ y: 12 }}
      transition={{ delay: 0.1, duration: 0.8, ease: "backInOut" }}
    />
    <motion.rect
      x="155"
      width="153"
      height="153"
      rx="15"
      fill="rgba(0, 0, 0, 0.18)"
      className="dark:fill-white/10"
      variants={{ hover: { y: 12, rotate: "90deg", scaleX: 1.8 } }}
      style={{ y: 219 }}
      transition={{ delay: 0.1, duration: 0.8, ease: "backInOut" }}
    />
  </motion.svg>
);

export const BGComponent3 = () => (
  <motion.svg
    width="320"
    height="480"
    viewBox="0 0 320 384"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    variants={{ hover: { scale: 1.2 } }}
    transition={{ duration: 0.8, ease: "backInOut" }}
    className="absolute inset-0 z-0 pointer-events-none"
  >
    <motion.path
      variants={{ hover: { y: -40 } }}
      transition={{ delay: 0.2, duration: 0.8, ease: "backInOut" }}
      d="M148.893 157.531C154.751 151.673 164.249 151.673 170.107 157.531L267.393 254.818C273.251 260.676 273.251 270.173 267.393 276.031L218.75 324.674C186.027 357.397 132.973 357.397 100.25 324.674L51.6068 276.031C45.7489 270.173 45.7489 260.676 51.6068 254.818L148.893 157.531Z"
      fill="rgba(0, 0, 0, 0.18)"
      className="dark:fill-white/10"
    />
    <motion.path
      variants={{ hover: { y: -40 } }}
      transition={{ delay: 0.15, duration: 0.8, ease: "backInOut" }}
      d="M148.893 99.069C154.751 93.2111 164.249 93.2111 170.107 99.069L267.393 196.356C273.251 202.213 273.251 211.711 267.393 217.569L218.75 266.212C186.027 298.935 132.973 298.935 100.25 266.212L51.6068 217.569C45.7489 211.711 45.7489 202.213 51.6068 196.356L148.893 99.069Z"
      fill="rgba(0, 0, 0, 0.18)"
      className="dark:fill-white/10"
    />
    <motion.path
      variants={{ hover: { y: -40 } }}
      transition={{ delay: 0.1, duration: 0.8, ease: "backInOut" }}
      d="M148.893 40.6066C154.751 34.7487 164.249 34.7487 170.107 40.6066L267.393 137.893C273.251 143.751 273.251 153.249 267.393 159.106L218.75 207.75C186.027 240.473 132.973 240.473 100.25 207.75L51.6068 159.106C45.7489 153.249 45.7489 143.751 51.6068 137.893L148.893 40.6066Z"
      fill="rgba(0, 0, 0, 0.18)"
      className="dark:fill-white/10"
    />
  </motion.svg>
);
