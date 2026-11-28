import React from "react";
import Link from "next/link";
import { POLITICAL_POWER_QUESTIONS } from "@/lib/content";
import { ContributionForm } from "@/components/ContributionForm";
import {
  HistorySection,
  TheWomenSection,
} from "@/components/HistoryAndWomenSections";
import {
  BiggestQuestionSection,
  FoundingDocumentAndVoicesSection,
  FoundingQuestionsGateway,
  WhatMatriaCouldBecomeSection,
} from "@/components/LandingInteractiveSections";

export default function HomePage() {
  return (
    <div>
      {/* 1. LANDING / HERO */}
      <section className="py-24 sm:py-36 lg:py-44">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/matria-logo.jpg"
                alt="Matria emblem"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#1C1A17]/20 shadow-sm"
              />
              <p className="eyebrow">Founding Inquiry &middot; Stage I</p>
            </div>
            <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-normal tracking-[0.14em] text-[#1C1A17]">
              MATRIA
            </h1>
            <p className="font-display italic text-xl sm:text-2xl text-[#58524B]">
              An unfinished idea about women, power, liberation and humanity.
            </p>
          </div>

          <blockquote className="font-display text-2xl sm:text-4xl md:text-[2.6rem] leading-[1.22] text-[#1C1A17] border-l-2 border-[#8B3A2B] pl-6 sm:pl-8 py-1">
            What would humanity become if the voices, experiences and power of women were no longer
            treated as secondary to civilization?
          </blockquote>

          <div className="max-w-2xl space-y-5 text-base sm:text-lg text-[#58524B] leading-relaxed">
            <p>
              Matria is an attempt to imagine a belief system centered around the collective
              experience and consciousness of women &mdash; their history, their oppression, their
              strength, their care, their resistance and their vision for the future.
            </p>
            <p>It is not finished.</p>
            <p className="text-[#1C1A17] font-medium">We are asking you to help create it.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/foundation"
              className="px-7 py-3.5 text-xs uppercase tracking-[0.18em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors"
            >
              CONTRIBUTE YOUR IDEA
            </Link>
            <a
              href="#why-matria"
              className="px-7 py-3.5 text-xs uppercase tracking-[0.18em] border border-[#1C1A17]/28 text-[#1C1A17] hover:border-[#8B3A2B] hover:text-[#8B3A2B] transition-colors"
            >
              EXPLORE THE IDEA
            </a>
          </div>
        </div>
      </section>

      {/* 2. WHY DOES THIS NEED TO EXIST? */}
      <section id="why-matria" className="py-24 sm:py-32 hairline-t bg-[#F3EEE5]/40">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-3">
            <p className="eyebrow">02 — Inquiry</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17]">
              Why Matria?
            </h2>
          </div>

          <div className="space-y-6 text-base sm:text-lg text-[#58524B] leading-[1.8]">
            <p>
              For most of recorded history, women have lived inside social, political, economic and
              religious systems largely designed and controlled by men.
            </p>
            <p>
              Women have raised children, sustained families, built communities, worked, created,
              fought, taught, healed and resisted &mdash; while often possessing less political and
              institutional power than men.
            </p>
            <p className="text-[#1C1A17]">Matria begins with a simple question:</p>
            <p className="font-display text-2xl sm:text-3xl text-[#1C1A17] leading-snug py-2 border-l-2 border-[#9A7B47] pl-5">
              What happens when the experiences and consciousness of women are placed at the center
              of our understanding of civilization?
            </p>
            <div className="space-y-2.5 text-[#1C1A17]/90">
              <p>Is a different kind of society possible?</p>
              <p>
                Could greater female political and social power contribute to a more liberated
                humanity?
              </p>
              <p>What would such a world look like?</p>
            </div>
            <p>We don&apos;t claim to have the final answers.</p>
            <p className="text-[#1C1A17] font-medium">
              We want to investigate the questions together.
            </p>
          </div>
        </div>
      </section>

      {/* 3. THE CORE IDEA */}
      <section id="idea" className="py-24 sm:py-32 hairline-t">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-14">
          <div className="space-y-4">
            <p className="eyebrow">03 — The Hypothesis</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17]">
              The Idea
            </h2>
          </div>

          <div className="p-8 sm:p-12 border border-[#1C1A17]/15 bg-[#F3EEE5]/45 space-y-6">
            <p className="font-display text-3xl sm:text-4xl text-[#1C1A17] leading-[1.2]">
              The liberation of women is not separate from the liberation of humanity.
            </p>
            <p className="text-base sm:text-lg text-[#58524B] leading-relaxed">
              Matria explores the possibility that humanity can become more peaceful, compassionate,
              just and free when women possess genuine and substantial power in the political,
              social, intellectual and economic structures of civilization.
            </p>
          </div>

          <div className="max-w-3xl space-y-5 text-base sm:text-lg text-[#58524B] leading-relaxed">
            <p className="eyebrow text-[#8B3A2B]">Clarification</p>
            <p>Matria does not mean that every woman is good or every man is bad.</p>
            <p>
              It does not claim that women are biologically perfect or naturally incapable of
              violence, corruption or oppression.
            </p>
            <p>It begins with another proposition:</p>
            <p className="font-display text-2xl sm:text-3xl text-[#1C1A17] leading-snug pt-2">
              A civilization shaped predominantly through one gender&apos;s experience may have
              failed to understand what civilization could become when the other half of humanity
              participates equally in shaping it.
            </p>
          </div>
        </div>
      </section>

      {/* 4. WOMEN'S HISTORY */}
      <HistorySection />

      {/* 5. THE WOMEN */}
      <TheWomenSection />

      {/* 6. THE QUESTION */}
      <section id="the-question" className="py-28 sm:py-36 hairline-t">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="space-y-6">
            <p className="eyebrow">06 — Open Investigation</p>
            <h2 className="font-display text-4xl sm:text-6xl md:text-[4rem] font-normal text-[#1C1A17] leading-[1.08]">
              What would the world look like if women had equal or greater political power?
            </h2>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 border-t border-[#1C1A17]/15 pt-10">
            {POLITICAL_POWER_QUESTIONS.map((q, idx) => (
              <li
                key={q}
                className="flex items-baseline gap-4 pb-4 border-b border-[#1C1A17]/10"
              >
                <span className="text-xs font-mono text-[#8B3A2B] shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl text-[#1C1A17]">{q}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-2">
            <p className="font-display text-3xl sm:text-4xl text-[#1C1A17]">We don&apos;t know.</p>
            <p className="text-base sm:text-lg text-[#58524B]">
              That&apos;s precisely why we want to investigate it.
            </p>
          </div>
        </div>
      </section>

      {/* 7. WHAT MATRIA COULD BECOME */}
      <WhatMatriaCouldBecomeSection />

      {/* 8. WOMEN'S SPACE */}
      <section id="womens-space" className="py-24 sm:py-32 hairline-t bg-[#F3EEE5]/45">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="space-y-4">
            <p className="eyebrow">08 — Sanctuary &amp; Testimony</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17]">
              A Space for Women
            </h2>
          </div>

          <div className="space-y-6 text-base sm:text-lg text-[#58524B] leading-relaxed max-w-2xl">
            <p>
              Matria should eventually become a space where women can speak about their experiences
              without having those experiences immediately dismissed, minimized or turned into
              debates.
            </p>
            <p className="font-display text-2xl sm:text-3xl text-[#1C1A17] leading-relaxed">
              A mother. A daughter. A sister. A wife. A worker. A student. A survivor. A leader.
              An ordinary woman.
            </p>
            <p className="text-[#1C1A17] font-medium">Every experience matters.</p>
          </div>

          <div className="bg-[#FBF9F5] border border-[#1C1A17]/15 p-7 sm:p-10 space-y-6">
            <div className="space-y-2">
              <h3 className="font-display text-2xl sm:text-3xl text-[#1C1A17]">
                What would make a community feel genuinely safe for women?
              </h3>
              <p className="text-xs text-[#7A7269]">
                Anonymous by default. Please do not include traumatic private details or identifying
                information about yourself or others.
              </p>
            </div>
            <ContributionForm
              questionKey="womens_space"
              questionTitle="What would make a community feel genuinely safe for women?"
              section="08. A Space for Women"
              category="womens_voice"
              defaultPerspective="woman"
              placeholder="Share what safety, dignity, listening, and intellectual space require..."
              submitLabel="Submit Anonymously"
            />
          </div>
        </div>
      </section>

      {/* 9. MEN'S PLACE */}
      <section id="mens-place" className="py-24 sm:py-32 hairline-t">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="space-y-4">
            <p className="eyebrow">09 — Solidarity &amp; Dialogue</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17]">
              And Where Do Men Belong?
            </h2>
          </div>

          <div className="space-y-5 text-base sm:text-lg text-[#58524B] leading-relaxed max-w-2xl">
            <p>Matria is not built around the hatred of men.</p>
            <p>Men are also invited into the conversation.</p>
            <p>
              A man can be a son, brother, husband, father, friend, teacher, protector, survivor,
              thinker or ally.
            </p>
            <p>
              Men can participate in imagining a civilization where women possess genuine power
              without creating another hierarchy of domination.
            </p>
            <p className="font-display text-2xl sm:text-3xl text-[#1C1A17] pt-2">
              If women are liberated, what should the role of men become?
            </p>
          </div>

          <div className="bg-[#F3EEE5]/50 border border-[#1C1A17]/15 p-7 sm:p-10 space-y-6">
            <h3 className="font-display text-2xl sm:text-3xl text-[#1C1A17]">
              What would make men feel that they have a meaningful place in this future?
            </h3>
            <ContributionForm
              questionKey="mens_place"
              questionTitle="What would make men feel that they have a meaningful place in this future?"
              section="09. And Where Do Men Belong?"
              category="mens_voice"
              defaultPerspective="man"
              showPerspectiveSelector
              placeholder="Reflect on dignity, responsibility, alliance, and shared liberation..."
              submitLabel="Submit Response"
            />
          </div>
        </div>
      </section>

      {/* 10. THE FOUNDING QUESTIONS GATEWAY */}
      <FoundingQuestionsGateway />

      {/* 11. CRITICIZE MATRIA */}
      <section id="criticize" className="py-24 sm:py-32 hairline-t">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="space-y-4 max-w-2xl">
            <p className="eyebrow text-[#8B3A2B]">11 — Dissent &amp; Scrutiny</p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal text-[#1C1A17]">
              Don&apos;t Agree With Us? Good.
            </h2>
            <div className="space-y-3 text-base sm:text-lg text-[#58524B] leading-relaxed pt-2">
              <p>Matria should not become an echo chamber.</p>
              <p>If this idea is going to become meaningful, it must survive criticism.</p>
              <p>
                Tell us where we are wrong. Challenge our assumptions. Show us contradictory
                evidence. Tell us what you think is dangerous about this idea.
              </p>
              <p className="text-[#1C1A17] font-medium">
                The strongest version of Matria should be able to answer its strongest critics.
              </p>
            </div>
          </div>

          <div className="bg-[#F3EEE5]/45 border border-[#1C1A17]/18 p-7 sm:p-10">
            <ContributionForm
              questionKey="criticize_matria"
              questionTitle="Critique & Counter-Arguments Against Matria"
              section="11. Criticize Matria"
              category="criticism"
              showPerspectiveSelector
              extraFields={[
                {
                  key: "disagreeWith",
                  label: "What do you disagree with?",
                  placeholder: "Identify premises, philosophical leaps, or historical claims you reject...",
                  multiline: true,
                  required: true,
                },
                {
                  key: "concerns",
                  label: "What concerns you about Matria?",
                  placeholder: "Risks of essentialism, exclusion, unintended consequences, or dogma...",
                  multiline: true,
                },
                {
                  key: "gettingWrong",
                  label: "What do you think Matria is getting wrong?",
                  placeholder: "Where does the framing distort reality or miss complexity?",
                  multiline: true,
                },
                {
                  key: "evidence",
                  label: "What evidence should we consider?",
                  placeholder: "Historical counterexamples, empirical studies, or philosophical texts...",
                  multiline: true,
                },
              ]}
              promptLabel=""
              submitLabel="Submit Criticism"
            />
          </div>
        </div>
      </section>

      {/* 12. THE BIGGEST QUESTION */}
      <BiggestQuestionSection />

      {/* 13 & 14. THE FOUNDING DOCUMENT + SELECTED VOICES */}
      <FoundingDocumentAndVoicesSection />

      {/* 15. FINAL CTA */}
      <section className="py-28 sm:py-36 hairline-t">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-8">
          <p className="eyebrow">15 — An Open Invitation</p>
          <h2 className="font-display text-5xl sm:text-6xl font-normal text-[#1C1A17]">
            Matria is not finished.
          </h2>
          <div className="space-y-3 text-base sm:text-lg text-[#58524B] leading-relaxed">
            <p>Maybe it should never be finished.</p>
            <p>
              A living philosophy should be capable of learning from the people who carry it.
            </p>
            <div className="pt-3 space-y-1.5 text-[#1C1A17] font-medium">
              <p>If you have an idea, give it to us.</p>
              <p>If you disagree, challenge us.</p>
              <p>If you believe in the possibility, help us build it.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/foundation"
              className="px-8 py-4 text-xs uppercase tracking-[0.18em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors"
            >
              ENTER YOUR IDEA
            </Link>
            <Link
              href="/contributions"
              className="px-8 py-4 text-xs uppercase tracking-[0.18em] border border-[#1C1A17]/28 text-[#1C1A17] hover:border-[#8B3A2B] hover:text-[#8B3A2B] transition-colors"
            >
              READ WHAT OTHERS THINK
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

