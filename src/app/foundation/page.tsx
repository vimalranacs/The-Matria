"use client";

import React from "react";
import Link from "next/link";
import { FOUNDING_QUESTIONS } from "@/lib/content";
import { ContributionForm } from "@/components/ContributionForm";
import { useAuth } from "@/components/AuthProvider";

export default function FoundationPage() {
  const { user, authType, signInWithGoogle, isConfigured, userContributions } = useAuth();

  const answeredCount = FOUNDING_QUESTIONS.filter((q) =>
    userContributions.some((c) => c.questionKey === q.key)
  ).length;

  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <header className="space-y-6 pb-14 border-b border-[#1C1A17]/14">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="eyebrow">The Founding Questions</p>
            <Link
              href="/contributions"
              className="text-xs uppercase tracking-[0.14em] text-[#8B3A2B] hover:text-[#1C1A17] transition-colors"
            >
              Read Approved Voices &rarr;
            </Link>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-normal text-[#1C1A17] leading-[1.08]">
            Help Us Build the Foundation
          </h1>

          <p className="text-base sm:text-lg text-[#58524B] leading-relaxed max-w-2xl">
            Answer as many or as few questions as you wish. Each answer is recorded once per
            session so your contributions cannot be duplicated, and remains private until reviewed.
          </p>

          {/* Progress & Optional Identity Bar */}
          <div className="p-5 bg-[#F3EEE5]/65 border border-[#1C1A17]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.14em] text-[#1C1A17]">
                Session Progress: {answeredCount} / {FOUNDING_QUESTIONS.length} answered
              </p>
              <p className="text-xs text-[#7A7269]">
                {authType === "google"
                  ? `Linked to Google (${user?.displayName || "Verified session"})`
                  : user
                  ? "Participating anonymously — optional Google sign-in keeps your answers across devices."
                  : "Anonymous session starts automatically when you submit your first answer."}
              </p>
            </div>
            {isConfigured && authType !== "google" && (
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="px-4 py-2 text-xs uppercase tracking-[0.14em] border border-[#1C1A17]/25 text-[#1C1A17] hover:bg-[#1C1A17] hover:text-[#FBF9F5] transition-colors shrink-0 cursor-pointer"
              >
                {user ? "Link Google Account" : "Sign in with Google"}
              </button>
            )}
          </div>
        </header>

        {/* Questions List */}
        <div className="divide-y divide-[#1C1A17]/14">
          {FOUNDING_QUESTIONS.map((q) => (
            <section key={q.key} id={q.key} className="py-12 sm:py-16 space-y-6">
              <div className="space-y-2.5">
                <span className="text-xs font-mono text-[#8B3A2B] tracking-[0.15em]">
                  QUESTION {q.number}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#1C1A17]">
                  {q.question}
                </h2>
                <p className="text-sm sm:text-base text-[#58524B] max-w-2xl">{q.helper}</p>
              </div>

              <ContributionForm
                questionKey={q.key}
                questionTitle={q.question}
                section={`Founding Question ${q.number}`}
                category={q.category}
                showPerspectiveSelector
                choiceOptions={q.choiceOptions}
                conditionalFollowUpOn={q.hasChoice ? ["Yes", "Maybe"] : undefined}
                conditionalFollowUpPrompt={q.conditionalFollowUpPrompt}
                placeholder="Write your reflection..."
                submitLabel="Save Answer"
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

