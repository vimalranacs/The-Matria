"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import {
  HISTORY_TIMELINE_PLACEHOLDERS,
  WOMAN_CATEGORIES,
  WOMEN_ARCHIVE_PLACEHOLDERS,
} from "@/lib/content";
import { ContributionForm } from "@/components/ContributionForm";

export function HistorySection() {
  const [showAllDomains, setShowAllDomains] = useState(false);
  const [showHistoryForm, setShowHistoryForm] = useState(false);

  const visibleEntries = showAllDomains
    ? HISTORY_TIMELINE_PLACEHOLDERS
    : HISTORY_TIMELINE_PLACEHOLDERS.slice(0, 6);

  return (
    <section id="history" className="py-24 sm:py-32 hairline-t">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl space-y-5 mb-16">
          <p className="eyebrow">04 — Women&apos;s History</p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17] leading-[1.12]">
            Remember What Was Forgotten
          </h2>
          <p className="text-lg text-[#58524B] font-light">
            Before imagining the future, we must remember the past.
          </p>
        </div>

        {/* Vertical Timeline Architecture */}
        <div className="relative pl-6 sm:pl-10 border-l border-[#1C1A17]/16 space-y-10">
          {visibleEntries.map((entry) => (
            <article key={entry.id} className="relative group">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] sm:-left-[45px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#FBF9F5] border border-[#8B3A2B]"
              />
              <div className="pb-8 border-b border-[#1C1A17]/10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#8B3A2B]">
                    {entry.eraLabel}
                  </span>
                  <span className="text-[11px] tracking-[0.06em] text-[#7A7269] border border-[#1C1A17]/12 px-2.5 py-0.5">
                    {entry.status}
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#1C1A17] font-normal">
                  {entry.theme}
                </h3>
                <p className="text-sm sm:text-base text-[#58524B] leading-relaxed max-w-3xl">
                  {entry.summary}
                </p>
                <p className="text-xs text-[#7A7269] leading-relaxed max-w-3xl">
                  <span className="uppercase tracking-[0.12em] text-[#58524B]">Research Scope: </span>
                  {entry.researchFocus}
                </p>
                <p className="text-xs italic text-[#9A7B47] pt-1">{entry.citationSlot}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => setShowAllDomains((v) => !v)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#1C1A17] hover:text-[#8B3A2B] border-b border-[#1C1A17]/30 pb-1 transition-colors cursor-pointer"
          >
            {showAllDomains ? (
              <>
                <Minus className="w-3.5 h-3.5" /> Show fewer archival domains
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" /> View all {HISTORY_TIMELINE_PLACEHOLDERS.length} archival domains
              </>
            )}
          </button>
        </div>

        {/* Research Notice & CTA */}
        <div className="mt-14 p-7 sm:p-10 bg-[#F3EEE5]/65 border border-[#1C1A17]/14 space-y-6">
          <p className="text-sm sm:text-base text-[#1C1A17] leading-relaxed max-w-3xl">
            This section is still being researched. If you know an important historical event,
            woman, movement or source that should be included, contribute it.
          </p>

          <div>
            <button
              type="button"
              onClick={() => setShowHistoryForm((v) => !v)}
              className="px-6 py-3 text-xs uppercase tracking-[0.18em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors cursor-pointer"
            >
              {showHistoryForm ? "Close Contribution Form" : "ADD TO THE HISTORY"}
            </button>
          </div>

          {showHistoryForm && (
            <div className="pt-6 border-t border-[#1C1A17]/12">
              <ContributionForm
                questionKey="history_submission"
                questionTitle="Add a Historical Event, Movement, or Primary Source"
                section="04. Women's History"
                category="history"
                singlePerUser={false}
                showPerspectiveSelector
                extraFields={[
                  {
                    key: "eventOrMovement",
                    label: "Historical Event, Law, or Movement",
                    placeholder: "e.g., Women's literacy networks in 19th-century Bengal",
                    required: true,
                  },
                  {
                    key: "eraAndRegion",
                    label: "Period & Region / Civilization",
                    placeholder: "e.g., 1870s, South Asia",
                  },
                  {
                    key: "citationOrSource",
                    label: "Book, Archive, or Primary Source Reference",
                    placeholder: "Author, title, archive, or historical record for verification",
                  },
                ]}
                promptLabel="Why does this belong in Matria's historical memory?"
                placeholder="Describe what happened, who was affected or resisted, and what it teaches..."
                submitLabel="Submit to Historical Archive"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function TheWomenSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showWomanForm, setShowWomanForm] = useState(false);

  const filteredWomen =
    selectedCategory === "All"
      ? WOMEN_ARCHIVE_PLACEHOLDERS
      : WOMEN_ARCHIVE_PLACEHOLDERS.filter((w) => w.category === selectedCategory);

  return (
    <section id="the-women" className="py-24 sm:py-32 hairline-t bg-[#F3EEE5]/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl space-y-5 mb-12">
          <p className="eyebrow">05 — The Women</p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17] leading-[1.12]">
            The Women Who Changed the Possibilities
          </h2>
          <p className="text-sm sm:text-base text-[#58524B] leading-relaxed">
            Archival placeholders across civilizations, eras, and walks of life — awaiting verified
            historical entries and lived memory.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Filter women by category">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`px-3.5 py-1.5 text-xs tracking-[0.06em] border transition-colors cursor-pointer ${
              selectedCategory === "All"
                ? "bg-[#1C1A17] border-[#1C1A17] text-[#FBF9F5]"
                : "border-[#1C1A17]/18 text-[#58524B] hover:border-[#1C1A17]/40 hover:text-[#1C1A17]"
            }`}
          >
            All ({WOMEN_ARCHIVE_PLACEHOLDERS.length})
          </button>
          {WOMAN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs tracking-[0.04em] border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#8B3A2B] border-[#8B3A2B] text-[#FBF9F5]"
                  : "border-[#1C1A17]/18 text-[#58524B] hover:border-[#8B3A2B] hover:text-[#1C1A17]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Archival Placeholder Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWomen.map((card) => (
            <article
              key={card.id}
              className="bg-[#FBF9F5] border border-[#1C1A17]/13 p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em]">
                  <span className="text-[#8B3A2B]">{card.category}</span>
                </div>
                <h3 className="font-display text-2xl text-[#1C1A17] leading-snug">
                  {card.slotTitle}
                </h3>
                <p className="text-xs text-[#7A7269] tracking-[0.04em]">
                  {card.civilizationRegion} &middot; {card.periodPlaceholder}
                </p>
                <p className="text-sm text-[#58524B] leading-relaxed">{card.archivalPrompt}</p>
              </div>
              <p className="pt-4 border-t border-[#1C1A17]/10 text-[11px] italic text-[#9A7B47]">
                {card.citationStatus}
              </p>
            </article>
          ))}
        </div>

        {/* Important Message */}
        <div className="mt-16 max-w-3xl space-y-4 border-l-2 border-[#8B3A2B] pl-6 py-1">
          <p className="text-base sm:text-lg text-[#58524B]">
            We do not want Matria to remember only famous women.
          </p>
          <p className="font-display text-2xl sm:text-3xl text-[#1C1A17] leading-snug">
            A civilization is also built by millions of women whose names history never recorded.
          </p>
        </div>

        {/* Contribution Form */}
        <div className="mt-12 bg-[#FBF9F5] border border-[#1C1A17]/15 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="eyebrow">Contribute to the Archive</p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#1C1A17]">
                Tell us about a woman who deserves to be remembered.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowWomanForm((v) => !v)}
              className="self-start sm:self-auto px-5 py-2.5 text-xs uppercase tracking-[0.16em] border border-[#1C1A17] text-[#1C1A17] hover:bg-[#1C1A17] hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              {showWomanForm ? "Hide Form" : "Share a Story"}
            </button>
          </div>

          {showWomanForm && (
            <div className="pt-6 border-t border-[#1C1A17]/12">
              <ContributionForm
                questionKey="woman_to_remember"
                questionTitle="A Woman Who Deserves to Be Remembered"
                section="05. The Women"
                category="history"
                singlePerUser={false}
                showPerspectiveSelector
                extraFields={[
                  {
                    key: "womanNameOrRole",
                    label: "Name (or role if unnamed in history)",
                    placeholder: "e.g., Enheduanna, or 'My grandmother who kept a village school'",
                    required: true,
                  },
                  {
                    key: "womanCategory",
                    label: "Category",
                    placeholder: "Thinker, Scientist, Mother, Worker, Ordinary woman, etc.",
                  },
                  {
                    key: "regionAndEra",
                    label: "Culture, Region & Era",
                    placeholder: "e.g., 14th-century Mali, or Contemporary rural Maharashtra",
                  },
                  {
                    key: "sourceLinkOrCitation",
                    label: "Source or Oral History Note (optional)",
                    placeholder: "Book, historical record, or family memory (avoid private details)",
                  },
                ]}
                promptLabel="What did she do, endure, create, or teach?"
                placeholder="Share why her life, thought, or quiet endurance should not be forgotten..."
                submitLabel="Add to Remembrance Archive"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

