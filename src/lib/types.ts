export type ContributionCategory =
  | "philosophy"
  | "history"
  | "religion"
  | "politics"
  | "criticism"
  | "community"
  | "future"
  | "womens_voice"
  | "mens_voice";

export type VoicePerspective = "woman" | "man" | "unspecified";

export type AnonymityPreference = "anonymous" | "first_name";

export type ModerationStatus = "PENDING" | "APPROVED" | "REJECTED" | "ARCHIVED";

export interface ContributionRecord {
  id: string;
  uid: string;
  authType: "anonymous" | "google";
  category: ContributionCategory;
  voicePerspective: VoicePerspective;
  questionKey: string;
  questionTitle: string;
  section: string;
  response: string;
  choiceValue: string | null;
  secondaryFields: Record<string, string> | null;
  anonymity: AnonymityPreference;
  displayName: string | null;
  editedTitle: string | null;
  status: ModerationStatus;
  featured: boolean;
  contentHash: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface PublicStats {
  ideasCount: number;
  contributorsCount: number;
  principlesCount: number;
  updatedAt: Date | null;
}

export interface ThemeStat {
  label: string;
  count: number;
  percentage: number;
}

