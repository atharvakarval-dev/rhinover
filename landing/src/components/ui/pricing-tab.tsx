"use client"

import { cn } from "../../lib/utils"

interface TabProps {
  text: string
  selected: boolean
  setSelected: (text: string) => void
  discount?: boolean
}

export function Tab({ text, selected, setSelected, discount }: TabProps) {
  return (
    <button
      onClick={() => setSelected(text)}
      className={cn(
        "relative w-32 rounded-full px-4 py-2 text-sm font-medium transition-colors",
        selected
          ? "bg-[#032125] text-white shadow-sm"
          : "text-[#354d51] hover:text-[#032125] hover:bg-white"
      )}
    >
      <span className="relative z-10 capitalize">{text}</span>
      {discount && (
        <span className="absolute -right-2 -top-2 rounded-full bg-[#abffae] px-2 py-0.5 text-[10px] font-bold text-[#032125] border border-[#0b363b]">
          Save 20%
        </span>
      )}
    </button>
  )
}
