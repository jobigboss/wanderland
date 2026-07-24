"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/analytics/events";

/**
 * Fires a virtual page_view on every App Router client-side navigation.
 *
 * Why this exists: GTM's default "Initialization - All Pages" trigger only
 * fires once per hard document load. App Router navigations swap content
 * without a full reload, so without this, only the very first page of a
 * session would ever be counted. The GA4 Configuration tag in GTM must be
 * set to trigger on the "page_view" custom event (not on Initialization) —
 * see lib/analytics/events.ts for why doing both would double-count.
 *
 * The ref guard prevents a duplicate push when React Strict Mode
 * double-invokes this effect in development.
 */
function RouteTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    if (lastTracked.current === url) return;
    lastTracked.current = url;
    trackEvent("page_view", { page_path: url });
  }, [pathname, searchParams]);

  return null;
}

export default function RouteTracker() {
  return (
    <Suspense fallback={null}>
      <RouteTrackerInner />
    </Suspense>
  );
}
