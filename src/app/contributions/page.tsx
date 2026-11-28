"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { COMMUNITY_FILTERS } from "@/lib/content";
import { fetchApprovedContributions } from "@/lib/contributions";
import { isFirebaseConfigured } from "@/lib/firebase";
import { ContributionRecord } from "@/lib/types";

export default function ContributionsPage() {
  const [contributions, setContributions] = useState<ContributionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    let mounted = true;
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    fetchApprovedContributions()
      .then((items) => {
        if (mounted) {
          setContributions(items);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const def = COMMUNITY_FILTERS.find((f) => f.id === activeFilter);
    if (!def || def.id === "all") return contributions;

    return contributions.filter((item) => {
      if (def.id === "womens_voices") {
        return item.category === "womens_voice" || item.voicePerspective === "woman";
      }
      if (def.id === "mens_voices") {
        return item.category === "mens_voice" || item.voicePerspective === "man";
      }
      return item.category === def.matchCategory;
    });
  }, [activeFilter, contributions]);

  const sortedFiltered = useMemo(() => {
    return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [filtered]);

  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
        <header className="max-w-3xl space-y-5">
          <p className="eyebrow">Public Archive &middot; Moderated Voices</p>
          <h1 className="font-display text-5xl sm:text-6xl font-normal text-[#1C1A17] leading-[1.08]">
            What Contributors Are Thinking
          </h1>
          <p className="text-base sm:text-lg text-[#58524B] leading-relaxed">
            Selected ideas, questions, historical additions, and criticisms reviewed by moderators.
            Nothing appears publicly without approval, and private responses are never exposed.
          </p>
          <div className="pt-1">
            <Link
              href="/foundation"
              className="inline-flex px-5 py-2.5 text-xs uppercase tracking-[0.16em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors"
            >
              Add Your Voice
            </Link>
          </div>
        </header>

        {/* Filter Bar */}
        <div
          className="flex flex-wrap gap-2 pb-6 border-b border-[#1C1A17]/14"
          role="tablist"
          aria-label="Filter public contributions"
        >
          {COMMUNITY_FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`px-4 py-2 text-xs tracking-[0.06em] border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#8B3A2B] border-[#8B3A2B] text-[#FBF9F5]"
                    : "border-[#1C1A17]/18 text-[#58524B] hover:border-[#1C1A17]/40 hover:text-[#1C1A17]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-16 text-sm text-[#7A7269]">Loading moderated archive...</div>
        ) : !isFirebaseConfigured ? (
          <div className="border border-[#1C1A17]/15 bg-[#F3EEE5]/50 p-10 space-y-3 max-w-2xl">
            <p className="font-display text-2xl text-[#1C1A17]">
              Archive ready for Firebase connection.
            </p>
            <p className="text-sm text-[#58524B] leading-relaxed">
              Once your Firebase credentials are configured in <code>.env.local</code> and
              contributions are approved in the admin dashboard, public responses will appear here.
            </p>
          </div>
        ) : sortedFiltered.length === 0 ? (
          <div className="border border-[#1C1A17]/15 bg-[#F3EEE5]/45 p-10 sm:p-14 space-y-4 max-w-2xl">
            <p className="font-display text-3xl text-[#1C1A17]">
              No approved contributions in this view yet.
            </p>
            <p className="text-sm sm:text-base text-[#58524B] leading-relaxed">
              Submissions remain private until reviewed. Be among the first to share a question,
              principle, historical source, or criticism.
            </p>
            <Link
              href="/foundation"
              className="inline-block text-xs uppercase tracking-[0.16em] text-[#8B3A2B] underline underline-offset-4 pt-2"
            >
              Contribute to the founding inquiry &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {sortedFiltered.map((item) => (
              <article
                key={item.id}
                className={`p-8 border flex flex-col justify-between space-y-6 ${
                  item.featured
                    ? "bg-[#F3EEE5]/65 border-[#8B3A2B]/35"
                    : "bg-[#FBF9F5] border-[#1C1A17]/14"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.15em]">
                    <span className="text-[#8B3A2B]">
                      {item.category.replace("_", " ")}
                    </span>
                    {item.featured && (
                      <span className="text-[#9A7B47] border border-[#9A7B47]/40 px-2 py-0.5">
                        Featured
                      </span>
                    )}
                  </div>

                  <h2 className="text-xs uppercase tracking-[0.1em] text-[#7A7269]">
                    {item.editedTitle || item.questionTitle}
                  </h2>

                  {item.choiceValue && (
                    <p className="text-xs font-medium text-[#1C1A17]">
                      Position: {item.choiceValue}
                    </p>
                  )}

                  <blockquote className="font-display text-2xl text-[#1C1A17] leading-relaxed whitespace-pre-line">
                    &ldquo;{item.response}&rdquo;
                  </blockquote>
                </div>

                <footer className="pt-4 border-t border-[#1C1A17]/10 flex items-center justify-between text-xs text-[#7A7269]">
                  <span>
                    &mdash;{" "}
                    {item.anonymity === "first_name" && item.displayName
                      ? item.displayName
                      : "Anonymous"}
                  </span>
                  {item.voicePerspective !== "unspecified" && (
                    <span className="capitalize">{item.voicePerspective}&apos;s voice</span>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

