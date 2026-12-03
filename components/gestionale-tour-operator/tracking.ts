/*
 * Page-wide state of the landing, shared by its client components (one copy per browser tab):
 * the dataLayer events for GTM, the UTM parameters of the visit and the answers given in the
 * exit popup, which go with the lead.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

/** Pushes an event to GTM's dataLayer, never throwing. */
export function track(event: string, params: Record<string, unknown> = {}) {
  try {
    (window.dataLayer = window.dataLayer || []).push({ event, ...params });
  } catch {}
}

/** Exit popup answers: { partenze, problema }. */
export const answers: Record<string, string> = {};

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
];

/** The visit's UTM parameters: from the address, else from earlier in the session. */
export function readUtm() {
  const qs = new URLSearchParams(location.search);
  const utm: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    let v = qs.get(k);
    try {
      if (v) sessionStorage.setItem(k, v);
      else v = sessionStorage.getItem(k);
    } catch {}
    if (v) utm[k] = v;
  }
  return utm;
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** CTA towards the form at the top: scrolls it to the middle of the screen, then focuses it. */
export function goToForm(where: string) {
  track("cta_click", { where });
  document
    .getElementById("prenota")
    ?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
  setTimeout(() => {
    document
      .querySelector<HTMLInputElement>("#prenota input[name=azienda]")
      ?.focus({ preventScroll: true });
  }, 550);
}
