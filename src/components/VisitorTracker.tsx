"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageVisit } from "@/lib/analytics";

export function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) {
      trackPageVisit(pathname);
    }
  }, [pathname]);

  return null;
}
