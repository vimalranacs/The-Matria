import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { signInAnonymously, User } from "firebase/auth";
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from "./firebase";
import {
  AnonymityPreference,
  ContributionCategory,
  ContributionRecord,
  ModerationStatus,
  PublicStats,
  ThemeStat,
  VoicePerspective,
} from "./types";

const RATE_LIMIT_COOLDOWN_MS = 8000;

export function hashText(input: string): string {
  const normalized = input.trim().toLowerCase().replace(/\s+/g, " ");
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const part2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `${part1}${part2}`;
}

function sanitizeKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value && typeof value === "object" && "toDate" in value && typeof (value as { toDate: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function mapDocToContribution(id: string, data: Record<string, unknown>): ContributionRecord {
  return {
    id,
    uid: String(data.uid ?? ""),
    authType: data.authType === "google" ? "google" : "anonymous",
    category: (data.category as ContributionCategory) ?? "philosophy",
    voicePerspective: (data.voicePerspective as VoicePerspective) ?? "unspecified",
    questionKey: String(data.questionKey ?? ""),
    questionTitle: String(data.questionTitle ?? ""),
    section: String(data.section ?? ""),
    response: String(data.response ?? ""),
    choiceValue: typeof data.choiceValue === "string" ? data.choiceValue : null,
    secondaryFields:
      data.secondaryFields && typeof data.secondaryFields === "object"
        ? (data.secondaryFields as Record<string, string>)
        : null,
    anonymity: data.anonymity === "first_name" ? "first_name" : "anonymous",
    displayName: typeof data.displayName === "string" ? data.displayName : null,
    editedTitle: typeof data.editedTitle === "string" ? data.editedTitle : null,
    status: (data.status as ModerationStatus) ?? "PENDING",
    featured: Boolean(data.featured),
    contentHash: String(data.contentHash ?? ""),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function ensureAuthSession(): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error("Firebase is not configured in environment variables yet.");
  }
  if (auth.currentUser) {
    return auth.currentUser;
  }
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export interface SubmitContributionInput {
  questionKey: string;
  questionTitle: string;
  section: string;
  category: ContributionCategory;
  voicePerspective?: VoicePerspective;
  response: string;
  choiceValue?: string | null;
  secondaryFields?: Record<string, string> | null;
  anonymity: AnonymityPreference;
  displayName?: string | null;
  /** If true, enforces one entry per user per questionKey. If false, deduplicates by content hash so distinct items (like different women/history events) can be added without duplicating the same entry. */
  singlePerUser?: boolean;
  /** Optional key suffix for deduplicating multi-entry archival items (e.g., person name or event title). */
  dedupeSeed?: string;
  /** Anti-bot honeypot field; must be empty. */
  honeypot?: string;
}

export async function submitContribution(
  input: SubmitContributionInput
): Promise<{ id: string; updated: boolean }> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    throw new Error("Submission rejected by spam filter.");
  }

  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase is not connected yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local to record contributions."
    );
  }

  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firestore is unavailable in this environment.");
  }

  const trimmedResponse = input.response.trim();
  if (trimmedResponse.length < 3) {
    throw new Error("Please write at least a few characters before submitting.");
  }
  if (trimmedResponse.length > 5000) {
    throw new Error("Response exceeds the 5,000-character limit.");
  }

  const cleanDisplayName =
    input.anonymity === "first_name" && input.displayName
      ? input.displayName.trim().slice(0, 40)
      : null;

  if (input.anonymity === "first_name" && (!cleanDisplayName || cleanDisplayName.length < 1)) {
    throw new Error("Please enter a first name or choose Anonymous.");
  }

  const user = await ensureAuthSession();
  const authType: "anonymous" | "google" = user.providerData.some(
    (p) => p.providerId === "google.com"
  )
    ? "google"
    : "anonymous";

  const cleanQuestionKey = sanitizeKey(input.questionKey);
  const contentHash = hashText(input.dedupeSeed || trimmedResponse);
  const singlePerUser = input.singlePerUser !== false;

  const docId = singlePerUser
    ? `${user.uid}__${cleanQuestionKey}`
    : `${user.uid}__${cleanQuestionKey.slice(0, 38)}_${contentHash.slice(0, 16)}`;

  const contributionRef = doc(db, "contributions", docId);
  const existingSnap = await getDoc(contributionRef);

  const sanitizedSecondary =
    input.secondaryFields && Object.keys(input.secondaryFields).length > 0
      ? Object.fromEntries(
          Object.entries(input.secondaryFields)
            .slice(0, 8)
            .map(([k, v]) => [k.slice(0, 40), String(v ?? "").trim().slice(0, 1500)])
            .filter(([, v]) => v.length > 0)
        )
      : null;

  const finalSecondary =
    sanitizedSecondary && Object.keys(sanitizedSecondary).length > 0
      ? sanitizedSecondary
      : null;

  if (existingSnap.exists()) {
    const existingData = existingSnap.data();
    if (!singlePerUser) {
      throw new Error(
        "This exact entry has already been recorded under your session. Thank you for helping keep the archive free of duplicates."
      );
    }
    if (existingData.status !== "PENDING") {
      throw new Error(
        "Your response to this question has already been recorded and reviewed by moderators."
      );
    }

    await updateDoc(contributionRef, {
      authType,
      category: input.category,
      voicePerspective: input.voicePerspective ?? "unspecified",
      questionTitle: input.questionTitle.slice(0, 240),
      section: input.section.slice(0, 80),
      response: trimmedResponse,
      choiceValue: input.choiceValue ? input.choiceValue.slice(0, 120) : null,
      secondaryFields: finalSecondary,
      anonymity: input.anonymity,
      displayName: input.anonymity === "first_name" ? cleanDisplayName : null,
      contentHash,
      updatedAt: serverTimestamp(),
    });

    return { id: docId, updated: true };
  }

  // Enforce cooldown via rate_limits/{uid}
  const rateLimitRef = doc(db, "rate_limits", user.uid);
  const rateSnap = await getDoc(rateLimitRef);
  let nextCount = 1;

  if (rateSnap.exists()) {
    const rateData = rateSnap.data();
    const lastDate = toDate(rateData.lastSubmittedAt);
    if (lastDate && Date.now() - lastDate.getTime() < RATE_LIMIT_COOLDOWN_MS) {
      const waitSec = Math.ceil(
        (RATE_LIMIT_COOLDOWN_MS - (Date.now() - lastDate.getTime())) / 1000
      );
      throw new Error(
        `Please pause ${waitSec} second${waitSec === 1 ? "" : "s"} between submissions.`
      );
    }
    nextCount = typeof rateData.count === "number" ? rateData.count + 1 : 2;
  }

  const batch = writeBatch(db);

  if (rateSnap.exists()) {
    batch.update(rateLimitRef, {
      lastSubmittedAt: serverTimestamp(),
      count: nextCount,
    });
  } else {
    batch.set(rateLimitRef, {
      lastSubmittedAt: serverTimestamp(),
      count: 1,
    });
  }

  batch.set(contributionRef, {
    uid: user.uid,
    authType,
    category: input.category,
    voicePerspective: input.voicePerspective ?? "unspecified",
    questionKey: cleanQuestionKey,
    questionTitle: input.questionTitle.slice(0, 240),
    section: input.section.slice(0, 80),
    response: trimmedResponse,
    choiceValue: input.choiceValue ? input.choiceValue.slice(0, 120) : null,
    secondaryFields: finalSecondary,
    anonymity: input.anonymity,
    displayName: input.anonymity === "first_name" ? cleanDisplayName : null,
    editedTitle: null,
    status: "PENDING",
    featured: false,
    contentHash,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return { id: docId, updated: false };
}

export async function fetchUserContributions(uid: string): Promise<ContributionRecord[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "contributions"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapDocToContribution(d.id, d.data()));
}

export async function fetchApprovedContributions(): Promise<ContributionRecord[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "contributions"),
    where("status", "==", "APPROVED"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapDocToContribution(d.id, d.data()));
}

export async function fetchPublicStats(): Promise<PublicStats> {
  const db = getFirebaseDb();
  if (!db) {
    return { ideasCount: 0, contributorsCount: 0, principlesCount: 0, updatedAt: null };
  }

  try {
    const statsRef = doc(db, "stats", "public");
    const statsSnap = await getDoc(statsRef);
    if (statsSnap.exists()) {
      const data = statsSnap.data();
      return {
        ideasCount: Number(data.ideasCount ?? 0),
        contributorsCount: Number(data.contributorsCount ?? 0),
        principlesCount: Number(data.principlesCount ?? 0),
        updatedAt: toDate(data.updatedAt),
      };
    }
  } catch {
    // Fallback below if stats/public has not been initialized yet
  }

  try {
    const approved = await fetchApprovedContributions();
    const contributors = new Set(approved.map((c) => c.uid)).size;
    const principles = approved.filter((c) =>
      c.questionKey.startsWith("foundation_") ||
      c.category === "philosophy" ||
      c.category === "religion"
    ).length;

    return {
      ideasCount: approved.length,
      contributorsCount: contributors,
      principlesCount: principles,
      updatedAt: null,
    };
  } catch {
    return { ideasCount: 0, contributorsCount: 0, principlesCount: 0, updatedAt: null };
  }
}

export async function checkIsAdmin(uid: string, email?: string | null): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    const adminSnap = await getDoc(doc(db, "admins", uid));
    if (adminSnap.exists()) return true;
  } catch {
    // fallback to email check
  }
  if (email) {
    try {
      const emailSnap = await getDoc(doc(db, "admin_emails", email));
      if (emailSnap.exists()) return true;
    } catch {
      // ignore
    }
  }
  return false;
}

export async function fetchAllContributionsAdmin(): Promise<ContributionRecord[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(collection(db, "contributions"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapDocToContribution(d.id, d.data()));
}

export async function moderateContribution(
  id: string,
  updates: {
    status?: ModerationStatus;
    featured?: boolean;
    editedTitle?: string | null;
    category?: ContributionCategory;
  }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.featured !== undefined) payload.featured = updates.featured;
  if (updates.editedTitle !== undefined) {
    payload.editedTitle = updates.editedTitle?.trim() || null;
  }
  if (updates.category !== undefined) payload.category = updates.category;

  await updateDoc(doc(db, "contributions", id), payload);
}

export async function deleteContributionAdmin(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");
  await deleteDoc(doc(db, "contributions", id));
}

export async function syncPublicStatsFromAll(
  contributions: ContributionRecord[]
): Promise<PublicStats> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");

  const approved = contributions.filter((c) => c.status === "APPROVED");
  const activeContributions = contributions.filter((c) => c.status !== "REJECTED");
  const uniqueContributors = new Set(activeContributions.map((c) => c.uid)).size;
  const principlesCount = approved.filter(
    (c) =>
      c.questionKey.startsWith("foundation_") ||
      c.questionKey === "what_could_become" ||
      c.questionKey === "biggest_question"
  ).length;

  const nextStats = {
    ideasCount: approved.length,
    contributorsCount: uniqueContributors,
    principlesCount,
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, "stats", "public"), nextStats);

  return {
    ideasCount: approved.length,
    contributorsCount: uniqueContributors,
    principlesCount,
    updatedAt: new Date(),
  };
}

const THEME_KEYWORDS: { label: string; terms: string[] }[] = [
  { label: "Safety & dignity", terms: ["safe", "safety", "protect", "harassment", "respect", "dignity"] },
  { label: "Political representation", terms: ["politic", "government", "vote", "power", "represent", "leader", "law"] },
  { label: "Motherhood & care", terms: ["mother", "care", "child", "children", "family", "birth", "nurture"] },
  { label: "Religion & spirituality", terms: ["religion", "sacred", "god", "goddess", "ritual", "spirit", "faith", "dogma"] },
  { label: "Men & solidarity", terms: ["men", "man", "father", "ally", "brother", "husband", "son"] },
  { label: "Violence & peace", terms: ["violence", "war", "peace", "weapon", "abuse", "harm"] },
  { label: "Education & truth", terms: ["education", "school", "learn", "history", "voice", "listen", "truth"] },
  { label: "Economy & labor", terms: ["money", "capitalism", "work", "wage", "property", "economic", "labor"] },
];

export function computeThemeAnalysis(contributions: ContributionRecord[]): ThemeStat[] {
  const valid = contributions.filter((c) => c.status !== "REJECTED");
  const total = valid.length;
  if (total === 0) {
    return [];
  }

  return THEME_KEYWORDS.map((theme) => {
    const matches = valid.filter((c) => {
      const combined = `${c.response} ${c.choiceValue ?? ""} ${Object.values(c.secondaryFields ?? {}).join(" ")}`.toLowerCase();
      return theme.terms.some((term) => combined.includes(term));
    }).length;

    return {
      label: theme.label,
      count: matches,
      percentage: Math.round((matches / total) * 100),
    };
  })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);
}

