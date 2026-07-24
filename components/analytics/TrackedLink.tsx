"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackEvent } from "@/lib/analytics/events";
import type { AnalyticsEvent, EventPayload } from "@/lib/analytics/events";

type TrackedLinkProps<E extends AnalyticsEvent> = ComponentProps<typeof Link> & {
  event: E;
  eventPayload: EventPayload<E>;
};

/**
 * A next/link that also fires an analytics event on click. Exists so
 * server-rendered sections (nav CTAs, service/article listings) can attach
 * click tracking to a single leaf element instead of converting the whole
 * section into a Client Component.
 */
export default function TrackedLink<E extends AnalyticsEvent>({
  event,
  eventPayload,
  onClick,
  ...linkProps
}: TrackedLinkProps<E>) {
  return (
    <Link
      {...linkProps}
      onClick={(e) => {
        trackEvent(event, eventPayload);
        onClick?.(e);
      }}
    />
  );
}
