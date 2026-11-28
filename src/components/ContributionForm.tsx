"use client";

import React, { useEffect, useState } from "react";
import { Check, Lock, PenLine } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { submitContribution } from "@/lib/contributions";
import { AnonymityPreference, ContributionCategory, VoicePerspective } from "@/lib/types";

export interface ExtraFieldConfig {
  key: string;
  label: string;
  placeholder: string;
  required?: boolean;
  multiline?: boolean;
}

interface ContributionFormProps {
  questionKey: string;
  questionTitle: string;
  section: string;
  category: ContributionCategory;
  defaultPerspective?: VoicePerspective;
  showPerspectiveSelector?: boolean;
  promptLabel?: string;
  placeholder?: string;
  choiceOptions?: string[];
  choiceValueOverride?: string | null;
  conditionalFollowUpOn?: string[];
  conditionalFollowUpPrompt?: string;
  extraFields?: ExtraFieldConfig[];
  singlePerUser?: boolean;
  submitLabel?: string;
  dark?: boolean;
  onSubmitted?: () => void;
}

export function ContributionForm({
  questionKey,
  questionTitle,
  section,
  category,
  defaultPerspective = "unspecified",
  showPerspectiveSelector = false,
  promptLabel,
  placeholder = "Write thoughtfully. Disagreement, nuance, and questions are welcome...",
  choiceOptions,
  choiceValueOverride,
  conditionalFollowUpOn,
  conditionalFollowUpPrompt,
  extraFields,
  singlePerUser = true,
  submitLabel = "Record Response",
  dark = false,
  onSubmitted,
}: ContributionFormProps) {
  const { user, isConfigured, userContributions, refreshUserContributions } = useAuth();

  const existingRecord = singlePerUser
    ? userContributions.find((c) => c.questionKey === questionKey)
    : undefined;

  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [response, setResponse] = useState("");
  const [choiceValue, setChoiceValue] = useState<string>(choiceValueOverride ?? "");
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const [anonymity, setAnonymity] = useState<AnonymityPreference>("anonymous");
  const [displayName, setDisplayName] = useState("");
  const [perspective, setPerspective] = useState<VoicePerspective>(defaultPerspective);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (choiceValueOverride !== undefined && choiceValueOverride !== null) {
      setChoiceValue(choiceValueOverride);
    }
  }, [choiceValueOverride]);

  useEffect(() => {
    if (existingRecord && isEditingExisting) {
      setResponse(existingRecord.response);
      setChoiceValue(existingRecord.choiceValue ?? "");
      setExtraValues(existingRecord.secondaryFields ?? {});
      setAnonymity(existingRecord.anonymity);
      setDisplayName(existingRecord.displayName ?? "");
      setPerspective(existingRecord.voicePerspective);
    }
  }, [existingRecord, isEditingExisting]);

  const activeChoice = choiceValueOverride ?? choiceValue;
  const needsConditionalFollowUp =
    !conditionalFollowUpOn ||
    !activeChoice ||
    conditionalFollowUpOn.includes(activeChoice);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (choiceOptions && !activeChoice) {
      setError("Please select one of the options above.");
      return;
    }

    // Build combined response text if extraFields are primary (e.g. Criticize Matria)
    let primaryResponse = response.trim();
    const cleanedExtras: Record<string, string> = {};

    if (extraFields && extraFields.length > 0) {
      for (const field of extraFields) {
        const val = (extraValues[field.key] ?? "").trim();
        if (field.required && !val) {
          setError(`Please complete "${field.label}".`);
          return;
        }
        if (val) {
          cleanedExtras[field.key] = val;
        }
      }
      if (!primaryResponse && Object.keys(cleanedExtras).length > 0) {
        primaryResponse = Object.entries(cleanedExtras)
          .map(([k, v]) => {
            const def = extraFields.find((f) => f.key === k);
            return `${def?.label ?? k}: ${v}`;
          })
          .join("\n\n");
      }
    }

    if (!needsConditionalFollowUp && activeChoice && !primaryResponse) {
      primaryResponse = `Selected: ${activeChoice}`;
    }

    if (primaryResponse.length < 3) {
      setError("Please share a response (at least a few characters) before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const dedupeSeed = !singlePerUser
        ? `${primaryResponse}|${Object.values(cleanedExtras).join("|")}`
        : undefined;

      const result = await submitContribution({
        questionKey,
        questionTitle,
        section,
        category,
        voicePerspective: perspective,
        response: primaryResponse,
        choiceValue: activeChoice || null,
        secondaryFields: Object.keys(cleanedExtras).length > 0 ? cleanedExtras : null,
        anonymity,
        displayName: anonymity === "first_name" ? displayName : null,
        singlePerUser,
        dedupeSeed,
        honeypot,
      });

      await refreshUserContributions();
      setIsEditingExisting(false);
      setSuccessMsg(
        result.updated
          ? "Your pending contribution was updated without creating a duplicate."
          : "Recorded. Your contribution is held privately in the moderation queue until reviewed."
      );
      if (!singlePerUser) {
        setResponse("");
        setExtraValues({});
      }
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record your response.");
    } finally {
      setSubmitting(false);
    }
  };

  if (existingRecord && !isEditingExisting) {
    return (
      <div
        className={`p-6 border ${
          dark
            ? "border-[#FBF9F5]/20 bg-[#FBF9F5]/5 text-[#FBF9F5]"
            : "border-[#1C1A17]/15 bg-[#F3EEE5]/60 text-[#1C1A17]"
        } space-y-3`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
            <Check className="w-4 h-4 text-[#8B3A2B]" />
            <span>
              Recorded in your session ({existingRecord.status})
            </span>
          </div>
          {existingRecord.status === "PENDING" && (
            <button
              type="button"
              onClick={() => {
                setSuccessMsg(null);
                setIsEditingExisting(true);
              }}
              className={`inline-flex items-center gap-1.5 text-xs underline underline-offset-4 cursor-pointer ${
                dark ? "text-[#FBF9F5]/80 hover:text-[#FBF9F5]" : "text-[#58524B] hover:text-[#1C1A17]"
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Edit pending response
            </button>
          )}
        </div>

        {existingRecord.choiceValue && (
          <p className="text-xs uppercase tracking-[0.12em] opacity-75">
            Choice: {existingRecord.choiceValue}
          </p>
        )}

        <p className="text-sm leading-relaxed whitespace-pre-line opacity-90">
          {existingRecord.response}
        </p>

        <p className="text-xs opacity-65">
          Attribution:{" "}
          {existingRecord.anonymity === "first_name" && existingRecord.displayName
            ? existingRecord.displayName
            : "Anonymous"}
          {" · "}Duplicate submissions for the same prompt are disabled per session.
        </p>
      </div>
    );
  }

  const inputBase = dark
    ? "w-full bg-[#1C1A17] border border-[#FBF9F5]/22 text-[#FBF9F5] placeholder:text-[#FBF9F5]/40 px-4 py-3 text-sm focus:border-[#B38A82]"
    : "w-full bg-[#FBF9F5] border border-[#1C1A17]/20 text-[#1C1A17] placeholder:text-[#7A7269] px-4 py-3 text-sm focus:border-[#8B3A2B]";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Anti-bot honeypot */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {!isConfigured && (
        <div
          className={`px-4 py-3 text-xs border ${
            dark
              ? "border-[#9A7B47]/50 bg-[#9A7B47]/10 text-[#FBF9F5]/85"
              : "border-[#9A7B47]/40 bg-[#9A7B47]/8 text-[#58524B]"
          }`}
        >
          Firebase environment keys are not configured yet. Add your project credentials in{" "}
          <code>.env.local</code> to store live submissions.
        </div>
      )}

      {choiceOptions && choiceOptions.length > 0 && choiceValueOverride === undefined && (
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={questionTitle}>
          {choiceOptions.map((option) => {
            const selected = choiceValue === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setChoiceValue(option)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#8B3A2B] border-[#8B3A2B] text-[#FBF9F5]"
                    : dark
                    ? "border-[#FBF9F5]/25 text-[#FBF9F5]/85 hover:border-[#FBF9F5]/60"
                    : "border-[#1C1A17]/22 text-[#1C1A17] hover:border-[#8B3A2B]"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      {extraFields && extraFields.length > 0 && (
        <div className="space-y-4">
          {extraFields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label
                htmlFor={`${questionKey}-${field.key}`}
                className={`block text-xs uppercase tracking-[0.12em] ${
                  dark ? "text-[#FBF9F5]/80" : "text-[#58524B]"
                }`}
              >
                {field.label} {field.required && <span className="text-[#8B3A2B]">*</span>}
              </label>
              {field.multiline ? (
                <textarea
                  id={`${questionKey}-${field.key}`}
                  rows={3}
                  value={extraValues[field.key] ?? ""}
                  onChange={(e) =>
                    setExtraValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder={field.placeholder}
                  className={inputBase}
                />
              ) : (
                <input
                  id={`${questionKey}-${field.key}`}
                  type="text"
                  value={extraValues[field.key] ?? ""}
                  onChange={(e) =>
                    setExtraValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder={field.placeholder}
                  className={inputBase}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {needsConditionalFollowUp && (promptLabel !== "" || !extraFields) && (
        <div className="space-y-2">
          {(conditionalFollowUpPrompt && activeChoice && conditionalFollowUpOn?.includes(activeChoice)) ||
          promptLabel ? (
            <label
              htmlFor={`textarea-${questionKey}`}
              className={`block text-sm font-medium ${
                dark ? "text-[#FBF9F5]" : "text-[#1C1A17]"
              }`}
            >
              {conditionalFollowUpPrompt && activeChoice && conditionalFollowUpOn?.includes(activeChoice)
                ? conditionalFollowUpPrompt
                : promptLabel}
            </label>
          ) : null}
          <textarea
            id={`textarea-${questionKey}`}
            rows={4}
            maxLength={5000}
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder={placeholder}
            className={inputBase}
          />
        </div>
      )}

      {/* Attribution & Perspective Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name={`anon-${questionKey}`}
                checked={anonymity === "anonymous"}
                onChange={() => setAnonymity("anonymous")}
                className="accent-[#8B3A2B]"
              />
              <span>Anonymous</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name={`anon-${questionKey}`}
                checked={anonymity === "first_name"}
                onChange={() => setAnonymity("first_name")}
                className="accent-[#8B3A2B]"
              />
              <span>Display first name</span>
            </label>
          </div>

          {anonymity === "first_name" && (
            <input
              type="text"
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="First name or initials"
              className={`px-3 py-1.5 text-xs border w-44 ${
                dark
                  ? "bg-[#1C1A17] border-[#FBF9F5]/25 text-[#FBF9F5]"
                  : "bg-[#FBF9F5] border-[#1C1A17]/22 text-[#1C1A17]"
              }`}
            />
          )}

          {showPerspectiveSelector && (
            <select
              aria-label="Perspective"
              value={perspective}
              onChange={(e) => setPerspective(e.target.value as VoicePerspective)}
              className={`px-3 py-1.5 text-xs border ${
                dark
                  ? "bg-[#1C1A17] border-[#FBF9F5]/25 text-[#FBF9F5]"
                  : "bg-[#FBF9F5] border-[#1C1A17]/22 text-[#1C1A17]"
              }`}
            >
              <option value="unspecified">Perspective: Unspecified</option>
              <option value="woman">Perspective: Woman</option>
              <option value="man">Perspective: Man</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isEditingExisting && (
            <button
              type="button"
              onClick={() => setIsEditingExisting(false)}
              className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100 cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={`px-6 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer disabled:opacity-50 ${
              dark
                ? "bg-[#FBF9F5] text-[#1C1A17] hover:bg-[#B38A82] hover:text-[#1C1A17]"
                : "bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B]"
            }`}
          >
            {submitting
              ? "Recording..."
              : isEditingExisting
              ? "Update Pending Response"
              : submitLabel}
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs text-[#8B3A2B] bg-[#8B3A2B]/8 border border-[#8B3A2B]/25 px-3.5 py-2.5">
          {error}
        </p>
      )}
      {successMsg && (
        <p className="text-xs text-[#1C1A17] bg-[#9A7B47]/15 border border-[#9A7B47]/35 px-3.5 py-2.5 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#8B3A2B] shrink-0" />
          <span>{successMsg}</span>
        </p>
      )}

      <PrivacyNotice dark={dark} />
      {!user && isConfigured && (
        <p className={`text-[11px] ${dark ? "text-[#FBF9F5]/50" : "text-[#7A7269]"}`}>
          An anonymous Firebase session will be created automatically upon submission so your input
          cannot be duplicated.
        </p>
      )}
    </form>
  );
}

