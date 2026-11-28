"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Archive,
  XCircle,
  Star,
  Download,
  RefreshCw,
  Trash2,
  PenLine,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  computeThemeAnalysis,
  deleteContributionAdmin,
  fetchAllContributionsAdmin,
  moderateContribution,
  syncPublicStatsFromAll,
} from "@/lib/contributions";
import {
  DailyTrafficRecord,
  fetchVisitorStatsAdmin,
  VisitorStats,
} from "@/lib/analytics";
import {
  ContributionCategory,
  ContributionRecord,
  ModerationStatus,
} from "@/lib/types";

const CATEGORIES: ContributionCategory[] = [
  "philosophy",
  "history",
  "religion",
  "politics",
  "criticism",
  "community",
  "future",
  "womens_voice",
  "mens_voice",
];

const STATUS_TABS: (ModerationStatus | "ALL")[] = [
  "PENDING",
  "APPROVED",
  "ARCHIVED",
  "REJECTED",
  "ALL",
];

export default function AdminPage() {
  const {
    user,
    loading,
    isConfigured,
    isAdmin,
    authType,
    signInWithGoogle,
    signInAdminWithEmail,
    logout,
    authError,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contributions, setContributions] = useState<ContributionRecord[]>([]);
  const [visitorTotals, setVisitorTotals] = useState<VisitorStats>({
    totalViews: 0,
    uniqueVisitors: 0,
    homeViews: 0,
    foundationViews: 0,
    contributionsViews: 0,
    updatedAt: null,
  });
  const [dailyTraffic, setDailyTraffic] = useState<DailyTrafficRecord[]>([]);
  const [fetching, setFetching] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ModerationStatus | "ALL">("PENDING");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleValue, setEditTitleValue] = useState("");
  const [editCategoryValue, setEditCategoryValue] = useState<ContributionCategory>("philosophy");
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setFetching(true);
    try {
      const [all, traffic] = await Promise.all([
        fetchAllContributionsAdmin(),
        fetchVisitorStatsAdmin(),
      ]);
      setContributions(all);
      setVisitorTotals(traffic.totals);
      setDailyTraffic(traffic.daily);
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Could not load contributions."
      );
    } finally {
      setFetching(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin, loadData]);

  const metrics = useMemo(() => {
    const total = contributions.length;
    const womens = contributions.filter(
      (c) => c.category === "womens_voice" || c.voicePerspective === "woman"
    ).length;
    const mens = contributions.filter(
      (c) => c.category === "mens_voice" || c.voicePerspective === "man"
    ).length;
    const criticisms = contributions.filter((c) => c.category === "criticism").length;
    const historical = contributions.filter((c) => c.category === "history").length;
    const principles = contributions.filter(
      (c) =>
        c.questionKey.startsWith("foundation_") ||
        c.questionKey === "what_could_become" ||
        c.questionKey === "biggest_question"
    ).length;
    const ideas = contributions.filter(
      (c) => c.category !== "criticism" && c.category !== "history"
    ).length;
    const pending = contributions.filter((c) => c.status === "PENDING").length;

    return {
      total,
      womens,
      mens,
      criticisms,
      ideas,
      principles,
      historical,
      pending,
    };
  }, [contributions]);

  const themeStats = useMemo(() => computeThemeAnalysis(contributions), [contributions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contributions.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.response} ${item.questionTitle} ${item.editedTitle ?? ""} ${
          item.displayName ?? ""
        } ${item.section} ${item.choiceValue ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [contributions, statusFilter, categoryFilter, searchQuery]);

  const handleModerate = async (
    id: string,
    updates: Parameters<typeof moderateContribution>[1]
  ) => {
    setActionMessage(null);
    try {
      await moderateContribution(id, updates);
      const updatedList = contributions.map((c) =>
        c.id === id
          ? {
              ...c,
              ...(updates.status !== undefined ? { status: updates.status } : {}),
              ...(updates.featured !== undefined ? { featured: updates.featured } : {}),
              ...(updates.editedTitle !== undefined
                ? { editedTitle: updates.editedTitle }
                : {}),
              ...(updates.category !== undefined ? { category: updates.category } : {}),
            }
          : c
      );
      setContributions(updatedList);
      await syncPublicStatsFromAll(updatedList);
      setEditingId(null);
      setActionMessage("Moderation updated and public counters synchronized.");
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Permanently delete this entry from Firestore?")) return;
    setActionMessage(null);
    try {
      await deleteContributionAdmin(id);
      const updatedList = contributions.filter((c) => c.id !== id);
      setContributions(updatedList);
      await syncPublicStatsFromAll(updatedList);
      setActionMessage("Entry deleted.");
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleSyncStats = async () => {
    setActionMessage(null);
    try {
      const synced = await syncPublicStatsFromAll(contributions);
      setActionMessage(
        `Public stats synced: ${synced.ideasCount} ideas, ${synced.contributorsCount} contributors, ${synced.principlesCount} principles.`
      );
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : "Could not sync stats.");
    }
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matria-contributions-${statusFilter.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const headers = [
      "id",
      "status",
      "featured",
      "category",
      "perspective",
      "section",
      "questionTitle",
      "editedTitle",
      "choiceValue",
      "response",
      "anonymity",
      "displayName",
      "createdAt",
    ];
    const rows = filtered.map((c) =>
      [
        c.id,
        c.status,
        String(c.featured),
        c.category,
        c.voicePerspective,
        c.section,
        c.questionTitle,
        c.editedTitle ?? "",
        c.choiceValue ?? "",
        c.response,
        c.anonymity,
        c.displayName ?? "",
        c.createdAt ? c.createdAt.toISOString() : "",
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matria-contributions-${statusFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-24 text-sm text-[#7A7269]">
        Verifying authentication state...
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 space-y-5">
        <p className="eyebrow">Moderation &amp; Research Admin</p>
        <h1 className="font-display text-4xl text-[#1C1A17]">Firebase Not Configured</h1>
        <p className="text-sm text-[#58524B] leading-relaxed">
          Configure your Firebase keys in <code>.env.local</code>, deploy{" "}
          <code>firestore.rules</code>, and create your admin record in Firestore to access
          moderation and research analytics. See <code>README.md</code> for step-by-step setup.
        </p>
      </div>
    );
  }

  if (!user || user.isAnonymous) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 space-y-8">
        <div className="space-y-3">
          <p className="eyebrow">Founder &amp; Moderator Access</p>
          <h1 className="font-display text-4xl text-[#1C1A17]">Admin Sign In</h1>
          <p className="text-sm text-[#58524B]">
            Sign in with an authorized moderator account to review pending contributions and inspect
            research themes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => signInWithGoogle()}
          className="w-full py-3 text-xs uppercase tracking-[0.16em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-[#1C1A17]/15" />
          <span className="shrink mx-4 text-xs text-[#7A7269] uppercase tracking-[0.14em]">
            or email
          </span>
          <div className="flex-grow border-t border-[#1C1A17]/15" />
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await signInAdminWithEmail(email, password);
          }}
          className="space-y-4"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            className="w-full bg-[#FBF9F5] border border-[#1C1A17]/20 px-4 py-3 text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full bg-[#FBF9F5] border border-[#1C1A17]/20 px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="w-full py-3 text-xs uppercase tracking-[0.16em] border border-[#1C1A17] text-[#1C1A17] hover:bg-[#1C1A17] hover:text-[#FBF9F5] transition-colors cursor-pointer"
          >
            Sign in with Email
          </button>
        </form>

        {authError && (
          <p className="text-xs text-[#8B3A2B] border border-[#8B3A2B]/25 bg-[#8B3A2B]/8 p-3">
            {authError}
          </p>
        )}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 space-y-6">
        <div className="flex items-center gap-2 text-[#8B3A2B]">
          <ShieldAlert className="w-5 h-5" />
          <p className="eyebrow text-[#8B3A2B]">Admin Authorization Required</p>
        </div>
        <h1 className="font-display text-4xl text-[#1C1A17]">
          This account is not yet registered as a moderator.
        </h1>
        <p className="text-sm text-[#58524B] leading-relaxed">
          Signed in as <strong>{user.email || user.displayName || authType}</strong>. For
          security, admin access is granted directly in Firestore via the <code>admins</code>{" "}
          collection.
        </p>
        <div className="p-5 bg-[#F3EEE5]/70 border border-[#1C1A17]/15 space-y-3 text-xs">
          <p className="font-medium text-[#1C1A17]">
            One-time setup (never needs to be repeated):
          </p>
          <ol className="list-decimal pl-5 space-y-1.5 text-[#58524B]">
            <li>Open Firebase Console &rarr; Firestore Database.</li>
            <li>
              Create a collection named <code>admin_emails</code> (recommended) with Document ID
              equal to your email:
              <div className="mt-1.5 p-2 bg-[#FBF9F5] border border-[#1C1A17]/15 font-mono text-[#1C1A17] select-all">
                {user.email || user.uid}
              </div>
              <span className="block mt-1 text-[#7A7269]">
                (Or create collection <code>admins</code> with Document ID <code>{user.uid}</code>)
              </span>
            </li>
            <li>
              Add any field (e.g. <code>role: &quot;founder&quot;</code>) and save, then refresh
              this page. From now on, signing in with your email/Google logs you straight in.
            </li>
          </ol>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 text-xs uppercase tracking-[0.14em] bg-[#1C1A17] text-[#FBF9F5] cursor-pointer"
          >
            Refresh Access
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="px-5 py-2.5 text-xs uppercase tracking-[0.14em] border border-[#1C1A17]/25 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Top Bar */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1C1A17]/14">
          <div className="space-y-2">
            <p className="eyebrow">Research &amp; Moderation Dashboard</p>
            <h1 className="font-display text-4xl sm:text-5xl text-[#1C1A17]">
              Matria Inquiry Archive
            </h1>
            <p className="text-xs text-[#7A7269]">
              Moderator: {user.email || user.uid}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              disabled={fetching}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.12em] border border-[#1C1A17]/22 hover:border-[#1C1A17] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSyncStats}
              className="px-4 py-2 text-xs uppercase tracking-[0.12em] border border-[#8B3A2B]/40 text-[#8B3A2B] hover:bg-[#8B3A2B] hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Sync Public Stats
            </button>
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.12em] border border-[#1C1A17]/22 hover:border-[#1C1A17] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={exportJSON}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.12em] border border-[#1C1A17]/22 hover:border-[#1C1A17] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> JSON
            </button>
          </div>
        </header>

        {actionMessage && (
          <div className="px-4 py-3 text-xs border border-[#9A7B47]/40 bg-[#9A7B47]/12 text-[#1C1A17]">
            {actionMessage}
          </div>
        )}

        {/* Site Traffic & Visitors */}
        <section className="p-6 sm:p-8 border border-[#1C1A17]/14 bg-[#FBF9F5] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Site Traffic &amp; Visitors</p>
              <p className="text-xs text-[#7A7269] mt-1">
                Privacy-friendly visitor &amp; pageview counts (excluding <code>/admin</code>).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: "Unique visitors", value: visitorTotals.uniqueVisitors },
              { label: "Total page views", value: visitorTotals.totalViews },
              { label: "Home (/) views", value: visitorTotals.homeViews },
              { label: "Foundation views", value: visitorTotals.foundationViews },
              { label: "Contributions views", value: visitorTotals.contributionsViews },
            ].map((v) => (
              <div key={v.label} className="p-4 border border-[#1C1A17]/12 bg-[#F3EEE5]/35">
                <p className="font-display text-3xl text-[#1C1A17]">{v.value}</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#7A7269] mt-1">
                  {v.label}
                </p>
              </div>
            ))}
          </div>

          {dailyTraffic.length > 0 && (
            <div className="pt-2">
              <p className="text-xs uppercase tracking-[0.12em] text-[#58524B] mb-2">
                Recent Daily Traffic
              </p>
              <div className="overflow-x-auto border border-[#1C1A17]/12">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3EEE5]/60 text-[#58524B] uppercase tracking-[0.1em]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Date</th>
                      <th className="py-2.5 px-4 font-medium">Unique Visitors</th>
                      <th className="py-2.5 px-4 font-medium">Page Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1A17]/10">
                    {dailyTraffic.map((d) => (
                      <tr key={d.date}>
                        <td className="py-2 px-4 font-mono text-[#1C1A17]">{d.date}</td>
                        <td className="py-2 px-4 text-[#1C1A17]">{d.uniqueVisitors}</td>
                        <td className="py-2 px-4 text-[#1C1A17]">{d.views}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Real Metrics Grid */}
        <section aria-label="Archive metrics" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total contributions", value: metrics.total },
            { label: "Pending moderation", value: metrics.pending },
            { label: "Women's contributions", value: metrics.womens },
            { label: "Men's contributions", value: metrics.mens },
            { label: "Criticisms", value: metrics.criticisms },
            { label: "Ideas", value: metrics.ideas },
            { label: "Suggested principles", value: metrics.principles },
            { label: "Historical sources", value: metrics.historical },
          ].map((m) => (
            <div key={m.label} className="p-5 border border-[#1C1A17]/14 bg-[#F3EEE5]/40">
              <p className="font-display text-3xl sm:text-4xl text-[#1C1A17]">{m.value}</p>
              <p className="text-[11px] uppercase tracking-[0.13em] text-[#7A7269] mt-1">
                {m.label}
              </p>
            </div>
          ))}
        </section>

        {/* Live Theme Frequency (Computed strictly from stored data) */}
        <section className="p-6 sm:p-8 border border-[#1C1A17]/14 bg-[#FBF9F5] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Most Common Themes (Actual Data)</p>
              <p className="text-xs text-[#7A7269] mt-1">
                Computed live from {contributions.filter((c) => c.status !== "REJECTED").length}{" "}
                non-rejected submissions. Never fabricated.
              </p>
            </div>
          </div>

          {themeStats.length === 0 ? (
            <p className="text-sm text-[#7A7269]">
              No stored submissions yet to analyze recurring themes.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {themeStats.map((t) => (
                <div key={t.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#1C1A17] font-medium">{t.label}</span>
                    <span className="text-[#58524B]">
                      {t.percentage}% ({t.count})
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#1C1A17]/10 overflow-hidden">
                    <div
                      className="h-full bg-[#8B3A2B]"
                      style={{ width: `${t.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Moderation Controls */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] border cursor-pointer ${
                    statusFilter === tab
                      ? "bg-[#1C1A17] border-[#1C1A17] text-[#FBF9F5]"
                      : "border-[#1C1A17]/18 text-[#58524B]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-[#1C1A17]/20 bg-[#FBF9F5]"
              >
                <option value="ALL">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search responses..."
                className="px-3.5 py-2 text-xs border border-[#1C1A17]/20 bg-[#FBF9F5] w-60"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 border border-[#1C1A17]/14 text-sm text-[#7A7269]">
              No contributions match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="p-6 border border-[#1C1A17]/15 bg-[#FBF9F5] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`px-2 py-0.5 uppercase tracking-[0.12em] text-[10px] border ${
                            item.status === "APPROVED"
                              ? "border-[#1C1A17] bg-[#1C1A17] text-[#FBF9F5]"
                              : item.status === "PENDING"
                              ? "border-[#9A7B47] text-[#9A7B47]"
                              : "border-[#1C1A17]/20 text-[#7A7269]"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="uppercase tracking-[0.12em] text-[#8B3A2B]">
                          {item.category}
                        </span>
                        <span className="text-[#7A7269]">
                          {item.section} &middot; {item.voicePerspective} &middot;{" "}
                          {item.anonymity === "first_name" && item.displayName
                            ? item.displayName
                            : "Anonymous"}
                        </span>
                      </div>
                      <span className="text-[#7A7269]">
                        {item.createdAt ? item.createdAt.toLocaleString() : "Pending timestamp"}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="p-4 bg-[#F3EEE5]/70 border border-[#1C1A17]/15 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={editTitleValue}
                            onChange={(e) => setEditTitleValue(e.target.value)}
                            placeholder="Optional displayed title"
                            className="px-3 py-2 text-xs border border-[#1C1A17]/20 bg-[#FBF9F5]"
                          />
                          <select
                            value={editCategoryValue}
                            onChange={(e) =>
                              setEditCategoryValue(e.target.value as ContributionCategory)
                            }
                            className="px-3 py-2 text-xs border border-[#1C1A17]/20 bg-[#FBF9F5]"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleModerate(item.id, {
                                editedTitle: editTitleValue || null,
                                category: editCategoryValue,
                              })
                            }
                            className="px-3.5 py-1.5 text-xs bg-[#1C1A17] text-[#FBF9F5] cursor-pointer"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-1.5 text-xs border border-[#1C1A17]/20 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#58524B]">
                          {item.editedTitle || item.questionTitle}
                        </p>
                        {item.choiceValue && (
                          <p className="text-xs text-[#8B3A2B]">Choice: {item.choiceValue}</p>
                        )}
                        <p className="text-sm text-[#1C1A17] leading-relaxed whitespace-pre-line">
                          {item.response}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="pt-3 border-t border-[#1C1A17]/10 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleModerate(item.id, { status: "APPROVED" })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#1C1A17]/25 hover:bg-[#1C1A17] hover:text-[#FBF9F5] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(item.id, { status: "ARCHIVED" })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#1C1A17]/25 hover:bg-[#F3EEE5] cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" /> Archive
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(item.id, { status: "REJECTED" })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#8B3A2B]/35 text-[#8B3A2B] hover:bg-[#8B3A2B] hover:text-[#FBF9F5] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(item.id, { featured: !item.featured })}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs border cursor-pointer ${
                          item.featured
                            ? "border-[#9A7B47] bg-[#9A7B47]/15 text-[#1C1A17]"
                            : "border-[#1C1A17]/20 text-[#58524B]"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                        {item.featured ? "Featured" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditTitleValue(item.editedTitle || item.questionTitle);
                          setEditCategoryValue(item.category);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#1C1A17]/20 text-[#58524B] hover:text-[#1C1A17] cursor-pointer"
                      >
                        <PenLine className="w-3.5 h-3.5" /> Edit Title/Category
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-[#7A7269] hover:text-[#8B3A2B] ml-auto cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

