import { sendGTMEvent } from "@next/third-parties/google";

/**
 * Single source of truth for every event this app can emit.
 *
 * Naming: snake_case everywhere (GA4 convention). Where a GA4-recommended
 * event exists (https://support.google.com/analytics/answer/9267735) we use
 * its exact name so GTM's built-in GA4 event templates apply without
 * remapping. Everything else is a deliberate custom event, not an
 * approximation of a recommended one.
 *
 * GTM is the only tag loaded by this app (see components/analytics/GoogleTagManager).
 * GA4, Meta Pixel, and TikTok Pixel are configured as Tags *inside* the GTM
 * container, each triggered off these same dataLayer events — the app never
 * talks to a vendor SDK directly. That keeps this file the only place that
 * knows an event exists; adding a new ad platform later is a GTM-console
 * change, not a code change.
 */
type EventPayloads = {
  /** Virtual pageview for client-side App Router navigations. GTM's default
   *  "Initialization - All Pages" trigger only fires once per hard load, so
   *  the GA4 Configuration tag in GTM must be set to fire on THIS custom
   *  event instead (not on Initialization) — otherwise the first pageview
   *  double-counts. See components/analytics/RouteTracker.tsx. */
  page_view: { page_path: string; page_title?: string };

  /** Contact form submitted and confirmed accepted by the backend
   *  (the Cloudflare Worker in workers/contact/src/index.ts returned
   *  ok: true). Never fire this from an optimistic UI state — see
   *  ContactSection.tsx for why that was a bug. */
  generate_lead: { form_id: "contact_section"; event_category: string };

  /** Client-side validation failed, or the backend rejected/failed the
   *  submission. `reason` distinguishes the two in reporting. */
  form_error: { form_id: "contact_section"; reason: "validation" | "submit_failed" };

  /** A service or article card was clicked from a listing (home services
   *  grid, blog carousel). Maps to GA4's select_content. */
  select_content: { content_type: "service" | "article"; item_id: string };

  /** Generic CTA/contact-method click (header/footer "ปรึกษาฟรี" buttons,
   *  tel/LINE/email links) that isn't a full form submission. */
  cta_click: { cta_id: string; cta_location: string };
};

export type AnalyticsEvent = keyof EventPayloads;
export type EventPayload<E extends AnalyticsEvent> = EventPayloads[E];

/**
 * Push a typed event to the dataLayer via @next/third-parties. No-ops
 * (with a dev-console note) when NEXT_PUBLIC_GTM_ID isn't set, so this is
 * always safe to call — components never need to check whether analytics
 * is configured.
 */
export function trackEvent<E extends AnalyticsEvent>(event: E, payload: EventPayloads[E]) {
  if (!process.env.NEXT_PUBLIC_GTM_ID) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[analytics] NEXT_PUBLIC_GTM_ID not set, skipping "${event}"`, payload);
    }
    return;
  }
  sendGTMEvent({ event, ...payload });
}
