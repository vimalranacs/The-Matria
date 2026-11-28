import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";

export interface VisitorStats {
  totalViews: number;
  uniqueVisitors: number;
  homeViews: number;
  foundationViews: number;
  contributionsViews: number;
  updatedAt: Date | null;
}

export interface DailyTrafficRecord {
  date: string;
  views: number;
  uniqueVisitors: number;
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function trackPageVisit(pathname: string): Promise<void> {
  if (!isFirebaseConfigured || typeof window === "undefined") return;
  if (pathname.startsWith("/admin")) return;

  const db = getFirebaseDb();
  if (!db) return;

  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const sessionKey = `matria_pv_${normalizedPath}`;
  if (window.sessionStorage.getItem(sessionKey)) {
    return;
  }
  window.sessionStorage.setItem(sessionKey, "1");

  const isNewUnique = !window.localStorage.getItem("matria_unique_visitor_v1");
  if (isNewUnique) {
    window.localStorage.setItem("matria_unique_visitor_v1", "1");
  }

  const isHome = normalizedPath === "/" ? 1 : 0;
  const isFoundation = normalizedPath === "/foundation" ? 1 : 0;
  const isContributions = normalizedPath === "/contributions" ? 1 : 0;
  const uniqueInc = isNewUnique ? 1 : 0;

  const visitorsRef = doc(db, "analytics", "visitors");
  const todayKey = getTodayKey();
  const dailyRef = doc(db, "analytics_daily", todayKey);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(visitorsRef);
      if (!snap.exists()) {
        tx.set(visitorsRef, {
          totalViews: 1,
          uniqueVisitors: uniqueInc,
          homeViews: isHome,
          foundationViews: isFoundation,
          contributionsViews: isContributions,
          updatedAt: serverTimestamp(),
        });
      } else {
        const d = snap.data();
        tx.update(visitorsRef, {
          totalViews: Number(d.totalViews ?? 0) + 1,
          uniqueVisitors: Number(d.uniqueVisitors ?? 0) + uniqueInc,
          homeViews: Number(d.homeViews ?? 0) + isHome,
          foundationViews: Number(d.foundationViews ?? 0) + isFoundation,
          contributionsViews: Number(d.contributionsViews ?? 0) + isContributions,
          updatedAt: serverTimestamp(),
        });
      }
    });

    await runTransaction(db, async (tx) => {
      const dSnap = await tx.get(dailyRef);
      if (!dSnap.exists()) {
        tx.set(dailyRef, {
          date: todayKey,
          views: 1,
          uniqueVisitors: uniqueInc,
          updatedAt: serverTimestamp(),
        });
      } else {
        const dd = dSnap.data();
        tx.update(dailyRef, {
          date: todayKey,
          views: Number(dd.views ?? 0) + 1,
          uniqueVisitors: Number(dd.uniqueVisitors ?? 0) + uniqueInc,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch {
    // Fail silently if rules aren't published yet so visitor UX is never interrupted
  }
}

export async function fetchVisitorStatsAdmin(): Promise<{
  totals: VisitorStats;
  daily: DailyTrafficRecord[];
}> {
  const db = getFirebaseDb();
  const empty: VisitorStats = {
    totalViews: 0,
    uniqueVisitors: 0,
    homeViews: 0,
    foundationViews: 0,
    contributionsViews: 0,
    updatedAt: null,
  };
  if (!db) return { totals: empty, daily: [] };

  let totals = empty;
  try {
    const snap = await getDoc(doc(db, "analytics", "visitors"));
    if (snap.exists()) {
      const d = snap.data();
      totals = {
        totalViews: Number(d.totalViews ?? 0),
        uniqueVisitors: Number(d.uniqueVisitors ?? 0),
        homeViews: Number(d.homeViews ?? 0),
        foundationViews: Number(d.foundationViews ?? 0),
        contributionsViews: Number(d.contributionsViews ?? 0),
        updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
      };
    }
  } catch {
    // ignore
  }

  let daily: DailyTrafficRecord[] = [];
  try {
    const q = query(
      collection(db, "analytics_daily"),
      orderBy("date", "desc"),
      limit(14)
    );
    const snap = await getDocs(q);
    daily = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        date: String(d.date ?? docSnap.id),
        views: Number(d.views ?? 0),
        uniqueVisitors: Number(d.uniqueVisitors ?? 0),
      };
    });
  } catch {
    // ignore
  }

  return { totals, daily };
}
