import posthog from 'posthog-js';

export type CtaPlacement = 'header' | 'hero' | 'how_it_works' | 'final';

interface Events {
  book_call_click: { placement: CtaPlacement };
}

/** Sends a named event to PostHog, which components/PostHog.tsx starts. */
export function track<E extends keyof Events>(event: E, props: Events[E]): void {
  posthog.capture(event, props);
}
