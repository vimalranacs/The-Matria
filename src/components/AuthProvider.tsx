"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { checkIsAdmin, fetchUserContributions } from "@/lib/contributions";
import { ContributionRecord } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isConfigured: boolean;
  isAdmin: boolean;
  authType: "anonymous" | "google" | "email" | null;
  userContributions: ContributionRecord[];
  refreshUserContributions: () => Promise<void>;
  startAnonymousSession: () => Promise<User | null>;
  signInWithGoogle: () => Promise<User | null>;
  signInAdminWithEmail: (email: string, password: string) => Promise<User | null>;
  logout: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [userContributions, setUserContributions] = useState<ContributionRecord[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserContext = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setUserContributions([]);
      setIsAdmin(false);
      return;
    }
    try {
      const [mine, adminFlag] = await Promise.all([
        fetchUserContributions(currentUser.uid).catch(() => []),
        checkIsAdmin(currentUser.uid, currentUser.email).catch(() => false),
      ]);
      setUserContributions(mine);
      setIsAdmin(adminFlag);
    } catch {
      setUserContributions([]);
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await loadUserContext(nextUser);
      setLoading(false);
    });

    return () => unsub();
  }, [loadUserContext]);

  const refreshUserContributions = useCallback(async () => {
    if (!user) return;
    const mine = await fetchUserContributions(user.uid).catch(() => []);
    setUserContributions(mine);
  }, [user]);

  const startAnonymousSession = useCallback(async () => {
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) return null;
    try {
      if (auth.currentUser) return auth.currentUser;
      const cred = await signInAnonymously(auth);
      return cred.user;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not start anonymous session.");
      return null;
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase is not configured yet.");
      return null;
    }
    const provider = new GoogleAuthProvider();
    try {
      if (auth.currentUser && auth.currentUser.isAnonymous) {
        try {
          const linked = await linkWithPopup(auth.currentUser, provider);
          await loadUserContext(linked.user);
          return linked.user;
        } catch (linkErr: unknown) {
          const code = (linkErr as { code?: string })?.code;
          if (code === "auth/credential-already-in-use" || code === "auth/email-already-in-use") {
            const signed = await signInWithPopup(auth, provider);
            await loadUserContext(signed.user);
            return signed.user;
          }
          throw linkErr;
        }
      }
      const cred = await signInWithPopup(auth, provider);
      await loadUserContext(cred.user);
      return cred.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/popup-closed-by-user") {
        return null;
      }
      if (code === "auth/unauthorized-domain") {
        setAuthError(
          "This domain is not yet in Firebase Authorized Domains. Add it in Firebase Console → Authentication → Settings → Authorized domains."
        );
        return null;
      }
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed.");
      return null;
    }
  }, [loadUserContext]);

  const signInAdminWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      const auth = getFirebaseAuth();
      if (!auth) {
        setAuthError("Firebase is not configured yet.");
        return null;
      }
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await loadUserContext(cred.user);
        return cred.user;
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Email sign-in failed.");
        return null;
      }
    },
    [loadUserContext]
  );

  const logout = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setUserContributions([]);
    setIsAdmin(false);
  }, []);

  const authType: "anonymous" | "google" | "email" | null = !user
    ? null
    : user.isAnonymous
    ? "anonymous"
    : user.providerData.some((p) => p.providerId === "google.com")
    ? "google"
    : "email";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured: isFirebaseConfigured,
        isAdmin,
        authType,
        userContributions,
        refreshUserContributions,
        startAnonymousSession,
        signInWithGoogle,
        signInAdminWithEmail,
        logout,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

