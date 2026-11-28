"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, UserCheck, LogOut } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const NAV_ITEMS = [
  { href: "/#why-matria", label: "Why Matria" },
  { href: "/#history", label: "History" },
  { href: "/#the-women", label: "The Women" },
  { href: "/foundation", label: "Foundation" },
  { href: "/contributions", label: "Contributions" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const {
    user,
    authType,
    isConfigured,
    signInWithGoogle,
    startAnonymousSession,
    logout,
    authError,
    clearAuthError,
    userContributions,
  } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/92 backdrop-blur-md border-b border-[#1C1A17]/12">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-3 font-display text-2xl tracking-[0.22em] font-medium text-[#1C1A17] hover:text-[#8B3A2B] transition-colors"
        >
          <img
            src="/matria-logo.jpg"
            alt="Matria emblem"
            className="w-8 h-8 rounded-full object-cover border border-[#1C1A17]/20"
          />
          <span>MATRIA</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href !== "/" && !item.href.startsWith("/#") && pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] tracking-[0.04em] transition-colors ${
                  active
                    ? "text-[#8B3A2B] font-medium"
                    : "text-[#58524B] hover:text-[#1C1A17]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              setSessionModalOpen((v) => !v);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 text-[12px] tracking-[0.04em] px-3 py-1.5 border border-[#1C1A17]/18 text-[#58524B] hover:text-[#1C1A17] hover:border-[#1C1A17]/35 transition-colors cursor-pointer"
          >
            {authType === "google" ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-[#8B3A2B]" />
                <span>{user?.displayName?.split(" ")[0] || "Signed In"}</span>
              </>
            ) : user ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-[#9A7B47]" />
                <span>Anonymous Session</span>
              </>
            ) : (
              <span>Participant Session</span>
            )}
          </button>

          <Link
            href="/foundation"
            className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-[12px] uppercase tracking-[0.12em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors"
          >
            Contribute
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 text-[#1C1A17] hover:text-[#8B3A2B] cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Session / Identity Popover */}
      {sessionModalOpen && (
        <div className="border-t border-[#1C1A17]/12 bg-[#F3eee5]/95 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
            <div className="space-y-1 max-w-xl">
              <p className="text-[#1C1A17] font-medium">
                {!isConfigured
                  ? "Local Preview Mode (Firebase not connected yet)"
                  : authType === "google"
                  ? `Signed in via Google (${user?.displayName || "Contributor"})`
                  : user
                  ? "Participating with an Anonymous Firebase Session"
                  : "No active session yet — one begins automatically when you submit"}
              </p>
              <p className="text-xs text-[#58524B] leading-relaxed">
                Matria uses Firebase sessions so each person&apos;s answers are recorded without
                duplication. You may stay completely anonymous, or link Google to preserve your{" "}
                {userContributions.length} recorded contribution
                {userContributions.length === 1 ? "" : "s"} across devices.
              </p>
              {authError && <p className="text-xs text-[#8B3A2B]">{authError}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isConfigured && authType !== "google" && (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="px-3.5 py-2 text-xs uppercase tracking-[0.1em] border border-[#1C1A17]/30 text-[#1C1A17] hover:bg-[#1C1A17] hover:text-[#FBF9F5] transition-colors cursor-pointer"
                >
                  {user ? "Link Google Account" : "Sign in with Google"}
                </button>
              )}
              {isConfigured && !user && (
                <button
                  type="button"
                  onClick={() => startAnonymousSession()}
                  className="px-3.5 py-2 text-xs uppercase tracking-[0.1em] bg-[#1C1A17] text-[#FBF9F5] hover:bg-[#8B3A2B] transition-colors cursor-pointer"
                >
                  Start Anonymous Session
                </button>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#58524B] hover:text-[#8B3A2B] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              )}
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="px-2.5 py-2 text-xs text-[#7A7269] hover:text-[#1C1A17] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1C1A17]/12 bg-[#FBF9F5] px-5 py-5 space-y-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm text-[#1C1A17] hover:text-[#8B3A2B]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#1C1A17]/12 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSessionModalOpen(true);
              }}
              className="text-left text-xs uppercase tracking-[0.12em] text-[#58524B] py-1"
            >
              Session &amp; Identity ({authType === "google" ? "Google" : user ? "Anonymous" : "Not started"})
            </button>
            <Link
              href="/foundation"
              onClick={() => setMobileOpen(false)}
              className="inline-flex justify-center py-2.5 text-xs uppercase tracking-[0.14em] bg-[#1C1A17] text-[#FBF9F5]"
            >
              Contribute Your Idea
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

