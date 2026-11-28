"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContributionForm } from "@/components/ContributionForm";
import { useAuth } from "@/components/AuthProvider";
import { fetchApprovedContributions, fetchPublicStats } from "@/lib/contributions";
import { ContributionCategory, ContributionRecord, PublicStats } from "@/lib/types";
import { FOUNDING_QUESTIONS } from "@/lib/content";

const BECOME_OPTIONS: {
  id: string;
  label: string;
  subtitle: string;
  category: ContributionCategory;
}[] = [
  {
    id: "Religion",
    label: "RELIGION",
    subtitle: "With reverence, shared symbols, ethics, and spiritual belonging.",
    category: "religion",
  },
  {
    id: "Philosophy",
    label: "PHILOSOPHY",
    subtitle: "An open ethical and intellectual framework without dogma.",
    category: "philosophy",
  },
  {
    id: "Community",
    label: "COMMUNITY",
    subtitle: "A lived gathering space of solidarity, care, and mutual protection.",
    category: "community",
  },
];

export function WhatMatriaCouldBecomeSection() {
  const { userContributions } = useAuth();
  const existing = userContributions.find((c) => c.questionKey === "what_could_become");
  const [selectedOption, setSelectedOption] = useState<string>(existing?.choiceValue ?? "");

  useEffect(() => {
    if (existing?.choiceValue) {
      setSelectedOption(existing.choiceValue);
    }
  }, [existing?.choiceValue]);

  const activeCategory: ContributionCategory =
    BECOME_OPTIONS.find((o) => o.id === selectedOption)?.category ?? "future";

  return (
    <section id="what-matria-could-become" className="py-24 sm:py-32 hairline-t">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl space-y-6 mb-14">
          <p className="eyebrow">07 — Form &amp; Direction</p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17] leading-[1.12]">
            A Religion? A Philosophy? A Movement? Something Else?
          </h2>
          <div className="space-y-3 text-base sm:text-lg text-[#58524B] leading-relaxed">
            <p>We don&apos;t know what Matria should ultimately become.</p>
            <p>Perhaps it becomes a religion.</p>
            <p>Perhaps a philosophy.</p>
            <p>Perhaps a spiritual community.</p>
            <p>Perhaps a social movement.</p>
            <p>Perhaps something that does not yet have a name.</p>
            <p className="text-[#1C1A17] font-medium pt-2">
              The people who participate in this experiment should help decide.
            </p>
          </div>
        </div>

        {/* 3 Large Selectable Cards + Something Else */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          {BECOME_OPTIONS.map((opt) => {
            const isSelected = selectedOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedOption(opt.id)}
                className={`text-left p-8 border transition-all cursor-pointer flex flex-col justify-between min-h-[180px] ${
                  isSelected
                    ? "bg-[#1C1A17] border-[#1C1A17] text-[#FBF9F5]"
                    : "bg-[#FBF9F5] border-[#1C1A17]/18 text-[#1C1A17] hover:border-[#8B3A2B]"
                }`}
              >
                <span className="font-display text-3xl tracking-[0.06em]">{opt.label}</span>
                <span
                  className={`text-sm leading-relaxed mt-4 ${
                    isSelected ? "text-[#FBF9F5]/80" : "text-[#58524B]"
                  }`}
                >
                  {opt.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSelectedOption("Something Else")}
          className={`w-full text-left px-8 py-5 border transition-all cursor-pointer flex items-center justify-between ${
            selectedOption === "Something Else"
              ? "bg-[#8B3A2B] border-[#8B3A2B] text-[#FBF9F5]"
              : "bg-[#F3EEE5]/50 border-[#1C1A17]/18 text-[#1C1A17] hover:border-[#8B3A2B]"
          }`}
        >
          <span className="font-display text-2xl tracking-[0.06em]">SOMETHING ELSE</span>
          <span
            className={`text-xs uppercase tracking-[0.14em] ${
              selectedOption === "Something Else" ? "text-[#FBF9F5]/85" : "text-[#7A7269]"
            }`}
          >
            Propose a different form
          </span>
        </button>

        {(selectedOption || existing) && (
          <div className="mt-8 p-7 sm:p-9 border border-[#1C1A17]/15 bg-[#F3EEE5]/45">
            <ContributionForm
              questionKey="what_could_become"
              questionTitle="What Matria Could Become"
              section="07. Form & Direction"
              category={activeCategory}
              choiceValueOverride={selectedOption || existing?.choiceValue || ""}
              showPerspectiveSelector
              promptLabel={`Why do you think Matria should become ${
                selectedOption || existing?.choiceValue || "this"
              }?`}
              placeholder="Explain your reasoning, hopes, or cautions..."
              submitLabel="Submit Perspective"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function BiggestQuestionSection() {
  const [open, setOpen] = useState(false);

  return (
    <section id="biggest-question" className="py-28 sm:py-36 bg-[#181614] text-[#FBF9F5]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B38A82]">
          12 — The Central Paradox
        </p>
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.08] text-[#FBF9F5]">
          Can women become powerful without becoming what they once fought against?
        </h2>
        <div className="space-y-4 text-base sm:text-lg text-[#FBF9F5]/78 leading-relaxed max-w-2xl">
          <p>
            If Matria eventually seeks greater female political power, how can it prevent that power
            from becoming another form of domination?
          </p>
          <p className="text-[#FBF9F5]">
            This question must remain at the center of the project.
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="px-7 py-3.5 text-xs uppercase tracking-[0.18em] border border-[#FBF9F5]/45 text-[#FBF9F5] hover:bg-[#FBF9F5] hover:text-[#181614] transition-colors cursor-pointer"
          >
            {open ? "CLOSE" : "YOUR ANSWER"}
          </button>
        </div>

        {open && (
          <div className="pt-6 border-t border-[#FBF9F5]/15">
            <ContributionForm
              questionKey="biggest_question"
              questionTitle="Can women become powerful without becoming what they once fought against?"
              section="12. The Biggest Question"
              category="politics"
              showPerspectiveSelector
              dark
              promptLabel="How can power be held without recreating domination?"
              placeholder="Share principles, historical warnings, institutional safeguards, or doubts..."
              submitLabel="Record Your Answer"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function FoundingQuestionsGateway() {
  const { userContributions } = useAuth();
  const answeredCount = FOUNDING_QUESTIONS.filter((q) =>
    userContributions.some((c) => c.questionKey === q.key)
  ).length;

  return (
    <section id="founding-questions" className="py-24 sm:py-32 hairline-t bg-[#F3EEE5]/50">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="max-w-2xl space-y-5">
          <p className="eyebrow">10 — The Founding Questions</p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17] leading-[1.12]">
            Help Us Build the Foundation
          </h2>
          <p className="text-base sm:text-lg text-[#58524B] leading-relaxed">
            Thirteen open questions about belief, rejection, the sacred, motherhood, fatherhood,
            men, power, love, violence, money, religion, rituals, and whether a living philosophy
            should have a book.
          </p>
          {answeredCount > 0 && (
            <p className="text-xs uppercase tracking-[0.16em] text-[#8B3A2B]">
              You have answered {answeredCount} of {FOUNDING_QUESTIONS.length} questions in your
              session
            </p>
          )}
        </div>

        <Link
          href="/foundation"
          className="inline-flex items-center gap-3 px-7 py-4 text-xs uppercase tracking-[0.18em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors shrink-0 self-start"
        >
          <span>Answer the 13 Questions</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

export function FoundingDocumentAndVoicesSection() {
  const [stats, setStats] = useState<PublicStats>({
    ideasCount: 0,
    contributorsCount: 0,
    principlesCount: 0,
    updatedAt: null,
  });
  const [voices, setVoices] = useState<ContributionRecord[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicStats(), fetchApprovedContributions()])
      .then(([s, approved]) => {
        if (!active) return;
        setStats(s);
        const featuredFirst = [...approved].sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );
        setVoices(featuredFirst.slice(0, 3));
      })
      .catch(() => {
        // Keep 0 counts gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* 13. THE FOUNDING DOCUMENT */}
      <section id="founding-document" className="py-24 sm:py-32 hairline-t">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl space-y-5 mb-16">
            <p className="eyebrow">13 — The Founding Document</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17] leading-[1.12]">
              The First Draft Doesn&apos;t Exist Yet.
            </h2>
            <div className="space-y-3 text-base sm:text-lg text-[#58524B] leading-relaxed">
              <p>One day, the ideas gathered here may become a founding document.</p>
              <p>A philosophy. A doctrine. A collection of principles. Perhaps even a sacred text.</p>
              <p>But it should not be written by one person alone.</p>
              <p className="text-[#1C1A17] font-medium pt-1">
                It should emerge from thousands of voices.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#1C1A17]/15 divide-y sm:divide-y-0 sm:divide-x divide-[#1C1A17]/15">
            <div className="py-8 sm:px-8 first:sm:pl-0">
              <p className="font-display text-5xl sm:text-6xl text-[#1C1A17]">
                {stats.ideasCount}
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#7A7269] mt-2">
                ideas collected
              </p>
            </div>
            <div className="py-8 sm:px-8">
              <p className="font-display text-5xl sm:text-6xl text-[#1C1A17]">
                {stats.contributorsCount}
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#7A7269] mt-2">
                contributors
              </p>
            </div>
            <div className="py-8 sm:px-8">
              <p className="font-display text-5xl sm:text-6xl text-[#1C1A17]">
                {stats.principlesCount}
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#7A7269] mt-2">
                founding principles
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 14. SELECTED PUBLIC CONTRIBUTIONS PREVIEW */}
      <section className="py-24 sm:py-28 hairline-t bg-[#F3EEE5]/40">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="eyebrow">14 — Selected Voices</p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#1C1A17]">
                What Early Contributors Are Asking
              </h2>
            </div>
            <Link
              href="/contributions"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#8B3A2B] hover:text-[#1C1A17] transition-colors"
            >
              <span>Browse All Approved Contributions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {voices.length === 0 ? (
            <div className="border border-[#1C1A17]/14 bg-[#FBF9F5] p-8 sm:p-10 space-y-2">
              <p className="font-display text-2xl text-[#1C1A17]">
                The public archive is awaiting its first approved entries.
              </p>
              <p className="text-sm text-[#58524B] max-w-xl leading-relaxed">
                Nothing submitted appears automatically. Once contributors share their ideas and
                moderators review them, selected thoughts will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {voices.map((v) => (
                <blockquote
                  key={v.id}
                  className="bg-[#FBF9F5] border border-[#1C1A17]/14 p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#8B3A2B]">
                      {v.editedTitle || v.questionTitle}
                    </p>
                    <p className="font-display text-xl text-[#1C1A17] leading-relaxed">
                      &ldquo;{v.response.slice(0, 220)}
                      {v.response.length > 220 ? "..." : ""}&rdquo;
                    </p>
                  </div>
                  <footer className="text-xs text-[#7A7269] pt-4 border-t border-[#1C1A17]/10">
                    &mdash;{" "}
                    {v.anonymity === "first_name" && v.displayName ? v.displayName : "Anonymous"}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

