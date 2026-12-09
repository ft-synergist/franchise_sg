export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
        posthog?: {
            capture?: (eventName: string, properties?: Record<string, unknown>) => void;
        };
    }
}

/**
 * Fires a lightweight, privacy-respecting client product event to GA4 and/or PostHog when configured.
 * Safe no-op during SSR or when analytics keys are unset.
 */
export function trackEvent(eventName: string, params?: AnalyticsParams): void {
    if (typeof window === 'undefined') return;

    const cleanParams: Record<string, string | number | boolean> = {};
    if (params) {
        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined) {
                cleanParams[key] = value;
            }
        }
    }

    try {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, cleanParams);
        }
        if (typeof window.posthog?.capture === 'function') {
            window.posthog.capture(eventName, cleanParams);
        }
    } catch {
        // Never allow analytics failures to break user interactions
    }
}
