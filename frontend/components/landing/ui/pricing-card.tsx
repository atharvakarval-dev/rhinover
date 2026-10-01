"use client"

import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

export interface PricingTier {
  name: string
  price: Record<string, number | string>
  description: string
  features: string[]
  ctaText: string
  popular?: boolean
}

interface PricingCardProps {
  tier: PricingTier
  paymentFrequency: string
}

export function PricingCard({ tier, paymentFrequency }: PricingCardProps) {
  const price = tier.price[paymentFrequency]
  const isPopular = tier.popular

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between rounded-[2px] border p-8 transition-shadow",
        isPopular
          ? "border-[#0b363b] bg-[#0b363b] text-[#fffcf6]"
          : "border-[#ebebeb] bg-[#ffffff] text-[#032125] hover:shadow-[0_0_0_4px_#e2f4ff]"
      )}
    >
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-[2px] bg-[#fffcf6] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#032125] border border-[#ebebeb]">
          Recommended
        </div>
      )}

      <div>
        <h3 className={cn("text-[20px] font-medium", isPopular ? "text-white" : "text-[#032125]")}>
          {tier.name}
        </h3>
        <p className={cn("mt-2 text-[14px] leading-relaxed", isPopular ? "text-[#a1c2c6]" : "text-[#354d51]")}>
          {tier.description}
        </p>

        <div className="my-8 flex items-baseline text-5xl font-medium tracking-tight">
          {typeof price === "number" ? `$${price}` : price}
          {typeof price === "number" && (
            <span className={cn("ml-1 text-[14px] font-medium", isPopular ? "text-[#a1c2c6]" : "text-[#354d51]")}>
              /mo
            </span>
          )}
        </div>

        <ul className="mb-8 space-y-4 text-[14px]">
          {tier.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-3">
              <Check className={cn("h-4 w-4 shrink-0 mt-0.5", isPopular ? "text-[#abffae]" : "text-[#032125]")} />
              <span className={isPopular ? "text-[#fffcf6]" : "text-[#354d51]"}>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        className={cn(
          "w-full rounded-[9999px] font-medium transition-all py-2.5 text-sm",
          isPopular
            ? "bg-[#abffae] text-[#032125] hover:bg-[#8ee691] hover:shadow-[0_0_0_4px_#abffae]"
            : "border border-[#0b363b] bg-transparent text-[#032125] hover:bg-[#fafafa] hover:shadow-[0_0_0_4px_#ebebeb]"
        )}
      >
        {tier.ctaText}
      </button>
    </div>
  )
}
