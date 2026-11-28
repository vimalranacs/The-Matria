import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1C1A17]/12 bg-[#F3EEE5]/50">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#1C1A17]/12">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-3">
              <img
                src="/matria-logo.jpg"
                alt="Matria emblem"
                className="w-9 h-9 rounded-full object-cover border border-[#1C1A17]/20"
              />
              <p className="font-display text-2xl tracking-[0.22em] text-[#1C1A17]">MATRIA</p>
            </div>
            <p className="text-sm text-[#58524B] leading-relaxed max-w-md">
              An early-stage philosophical and spiritual inquiry — listening, gathering questions,
              examining history, and welcoming disagreement before claiming answers.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="eyebrow">Privacy Principle</p>
            <p className="text-xs text-[#58524B] leading-relaxed">
              You don&apos;t have to identify yourself to participate. Don&apos;t submit your phone
              number, address, private contact information or information that could identify another
              person. Personal experiences can be shared anonymously.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="eyebrow">Archive &amp; Inquiry</p>
            <ul className="space-y-2 text-sm text-[#58524B]">
              <li>
                <Link href="/foundation" className="hover:text-[#8B3A2B] transition-colors">
                  Founding Questions
                </Link>
              </li>
              <li>
                <Link href="/contributions" className="hover:text-[#8B3A2B] transition-colors">
                  Public Contributions
                </Link>
              </li>
              <li>
                <Link href="/#criticize" className="hover:text-[#8B3A2B] transition-colors">
                  Criticize Matria
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#8B3A2B] transition-colors text-xs text-[#7A7269]">
                  Moderation &amp; Research Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#7A7269]">
          <p>
            MATRIA — Founding Inquiry Stage. Listen &rarr; Collect &rarr; Question &rarr; Research
            &rarr; Refine &rarr; Build.
          </p>
          <p>All public contributions are reviewed before appearing.</p>
        </div>
      </div>
    </footer>
  );
}

