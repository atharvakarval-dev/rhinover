"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Search,
  Sparkles,
  X,
} from "lucide-react";

type FaqEntry = {
  readonly q: string;
  readonly a: string;
};

type FaqCategory =
  | "All"
  | "Speed-to-Lead & SLAs"
  | "Telephony & WhatsApp"
  | "Pricing & Comparisons"
  | "Migration & Fit";

const CATEGORY_ORDER: Exclude<FaqCategory, "All">[] = [
  "Speed-to-Lead & SLAs",
  "Telephony & WhatsApp",
  "Pricing & Comparisons",
  "Migration & Fit",
];

function classifyFaq(index: number): Exclude<FaqCategory, "All"> {
  if (index === 0 || index === 2 || index === 4 || index === 6) {
    return "Speed-to-Lead & SLAs";
  }
  if (index === 3 || index === 5) {
    return "Telephony & WhatsApp";
  }
  if (index === 1 || index === 7 || index === 8) {
    return "Pricing & Comparisons";
  }
  return "Migration & Fit";
}

const categoryBadgeClass: Record<Exclude<FaqCategory, "All">, string> = {
  "Speed-to-Lead & SLAs": "bg-[#edf7ed] text-[#103d34] border-[#c4e3c4]",
  "Telephony & WhatsApp": "bg-[#e2f4ff] text-[#123a88] border-[#bfe3ff]",
  "Pricing & Comparisons": "bg-[#fcf4e6] text-[#845b20] border-[#eed7b0]",
  "Migration & Fit": "bg-[#f4f2ff] text-[#4c1d95] border-[#ddd6fe]",
};

export function FaqsExplorer({ items }: { items: ReadonlyArray<FaqEntry> }) {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>("All");
  const [query, setQuery] = useState("");
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set([0, 1, 2]),
  );

  const enriched = useMemo(
    () =>
      items.map((item, idx) => ({
        ...item,
        index: idx,
        number: String(idx + 1).padStart(2, "0"),
        category: classifyFaq(idx),
      })),
    [items],
  );

  const counts = useMemo(() => {
    const map: Record<FaqCategory, number> = {
      All: enriched.length,
      "Speed-to-Lead & SLAs": 0,
      "Telephony & WhatsApp": 0,
      "Pricing & Comparisons": 0,
      "Migration & Fit": 0,
    };
    for (const item of enriched) {
      map[item.category] += 1;
    }
    return map;
  }, [enriched]);

  const trimmedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      enriched.filter((item) => {
        const matchesCat =
          selectedCategory === "All" || item.category === selectedCategory;
        const matchesQuery =
          !trimmedQuery ||
          item.q.toLowerCase().includes(trimmedQuery) ||
          item.a.toLowerCase().includes(trimmedQuery) ||
          item.category.toLowerCase().includes(trimmedQuery);
        return matchesCat && matchesQuery;
      }),
    [enriched, selectedCategory, trimmedQuery],
  );

  const allExpanded =
    filtered.length > 0 && filtered.every((item) => openIndices.has(item.index));

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (allExpanded) {
        for (const item of filtered) next.delete(item.index);
      } else {
        for (const item of filtered) next.add(item.index);
      }
      return next;
    });
  };

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-5 sm:px-8 lg:px-12 max-w-[1240px] mx-auto">
      {/* Back Link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#42584a] hover:text-[#0b363b] transition-colors mb-8 group"
      >
        <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
        <span>Back to Landing Overview</span>
      </Link>

      {/* Split Hero Header */}
      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-end border-b border-[#e9eee8] pb-12 mb-12">
        <div>
          <div className="relative inline-flex items-center mb-4">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
              KNOWLEDGE LEDGER &bull; ALL {items.length} DIRECT ANSWERS
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827]">
            Architecture, Telephony &amp; Pricing FAQs
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#4b5563] max-w-2xl leading-relaxed">
            Detailed, factual answers regarding Rhinover&apos;s speed-to-lead countdown engine, Indian Exotel cellular bridging, RhinoSDK visitor capture, and flat-rate subscription models.
          </p>

          {/* Live Search */}
          <div className="mt-7 relative max-w-xl">
            <Search className="size-4 text-[#6b7280] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SLAs, Exotel, WhatsApp, pricing..."
              aria-label="Search frequently asked questions"
              className="w-full h-12 rounded-full border border-[#d6ded5] bg-white pl-11 pr-11 text-sm text-[#032125] placeholder:text-[#6b7280] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#123e34]/20 focus:border-[#123e34]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#6b7280] hover:text-[#111827] hover:bg-[#f3f4f6] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Floating transparent illustration (no border/box) */}
        <div className="hidden lg:flex justify-end items-end">
          <Image
            src="/editorial/advisor-answers.png"
            alt="Rhinover advisor answering CRM architecture and pricing questions"
            width={529}
            height={552}
            priority
            className="w-[260px] xl:w-[300px] h-auto object-contain"
          />
        </div>
      </div>

      {/* Two-Column Explorer Layout */}
      <div className="grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-10 items-start">
        {/* Sticky Filter Sidebar */}
        <aside className="lg:sticky lg:top-24 space-y-5">
          <div className="rounded-[20px] border border-[#e5e7eb] bg-white p-4 shadow-xs">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] px-2.5 mb-2.5">
              Filter by topic
            </p>
            <nav className="space-y-1" aria-label="FAQ categories">
              {(["All", ...CATEGORY_ORDER] as FaqCategory[]).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#123e34] text-white"
                        : "text-[#374151] hover:bg-[#f4f7f2] hover:text-[#032125]"
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full shrink-0 ${
                        active
                          ? "bg-white/15 text-[#abffae]"
                          : "bg-[#f3f4f6] text-[#4b5563]"
                      }`}
                    >
                      {counts[cat]}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 pt-3 border-t border-[#eef1ec] px-1">
              <button
                type="button"
                onClick={toggleAllVisible}
                disabled={filtered.length === 0}
                className="w-full py-1.5 text-xs font-semibold text-[#123e34] hover:text-[#1b5144] disabled:opacity-40 cursor-pointer"
              >
                {allExpanded ? "Collapse all visible" : "Expand all visible"}
              </button>
            </div>
          </div>

          <div className="rounded-[20px] border border-[#d6ded5] bg-[#edf7f4] p-5 hidden lg:block">
            <p className="text-sm font-semibold text-[#0b363b] mb-1.5">
              Still have a question?
            </p>
            <p className="text-xs text-[#42584a] leading-relaxed mb-4">
              Our engineers respond directly to review pipelines, custom objects, and telephony setup.
            </p>
            <Link
              href="/onboarding"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#123e34] hover:underline"
            >
              <span>Talk with an Engineer</span>
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </aside>

        {/* Expandable FAQ List */}
        <div className="space-y-3.5">
          {filtered.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[#cbd5c4] bg-white p-10 text-center">
              <p className="text-base font-semibold text-[#0b363b] mb-1">
                No matching answers found
              </p>
              <p className="text-sm text-[#4b5563] mb-5">
                No FAQs matched &ldquo;{query}&rdquo;. Try another keyword or clear your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                }}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#123e34] px-6 text-xs font-semibold text-white hover:bg-[#1b5144] cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isOpen = Boolean(trimmedQuery) || openIndices.has(item.index);
              return (
                <article
                  key={item.q}
                  className={`rounded-[20px] border bg-white transition-all ${
                    isOpen
                      ? "border-[#bfd0be] shadow-sm"
                      : "border-[#e5e7eb] hover:border-[#ccd6c3]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.index)}
                    className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#103d34] bg-[#edf7ed] border border-[#c4e3c4] px-2 py-0.5 rounded-[4px] shrink-0 mt-0.5">
                        Q.{item.number}
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`inline-block font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-2 ${categoryBadgeClass[item.category]}`}
                        >
                          {item.category}
                        </span>
                        <h2 className="text-[16px] sm:text-lg font-semibold text-[#0b363b] tracking-tight leading-snug">
                          {item.q}
                        </h2>
                      </div>
                    </div>
                    <ChevronDown
                      className={`size-5 text-[#4b5563] shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#123e34]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pl-[64px] sm:pl-[74px] pr-6 sm:pr-10">
                      <p className="text-sm sm:text-[15px] text-[#42584a] leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Dark Spruce Engineering CTA */}
      <div className="mt-16 rounded-[24px] border border-white/10 bg-[#00191c] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl shadow-[#032125]/10">
        <div className="flex items-start gap-4">
          <Image
            src="/68116893a6520b2eb77fa2c9_p verify-em.svg"
            alt="Verified engineering support"
            width={40}
            height={40}
            className="size-10 shrink-0 object-contain mt-0.5"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#abffae] mb-1.5">
              <Sparkles className="size-3.5 text-[#abffae]" />
              <span>Dedicated Engineering Support</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Have a specific workflow or custom integration question?
            </h3>
            <p className="text-sm text-[#a1c2c6] mt-1.5 max-w-xl">
              Our engineering team responds directly within 15 minutes to review your pipelines and custom architecture.
            </p>
          </div>
        </div>
        <Link
          href="/onboarding"
          className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-7 text-[13px] font-semibold text-[#00191c] shadow-xs transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] hover:-translate-y-0.5 shrink-0"
        >
          <span>Talk with an Engineer</span>
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
