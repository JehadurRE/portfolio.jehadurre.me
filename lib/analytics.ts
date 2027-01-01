export const engagementEvents = [
  "view_case_study",
  "open_repository",
  "open_research_evidence",
  "download_resume",
  "start_contact",
] as const;

export type EngagementEvent = (typeof engagementEvents)[number];

const engagementMetadataKeys = {
  view_case_study: ["projectSlug"],
  open_repository: ["projectSlug"],
  open_research_evidence: ["researchSlug"],
  download_resume: ["placement"],
  start_contact: ["method"],
} as const satisfies Record<EngagementEvent, readonly string[]>;

export type EngagementMetadata<E extends EngagementEvent> = Partial<
  Record<(typeof engagementMetadataKeys)[E][number], string>
>;

export type AnalyticsMetadataInput = Readonly<Record<string, unknown>>;
export type SanitizedAnalyticsMetadata = Readonly<Record<string, string>>;

/**
 * Configured destinations receive only events and metadata that have crossed
 * the privacy boundary below. Destinations may perform asynchronous work, but
 * callers never await it and destination failures are contained.
 */
export interface AnalyticsAdapter {
  track(
    event: EngagementEvent,
    metadata?: AnalyticsMetadataInput,
  ): void | Promise<void>;
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const resumePlacements = new Set(["hero", "header", "footer", "contact"]);
const contactMethods = new Set(["section", "email", "form"]);

function isSafeSlug(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 100 &&
    slugPattern.test(value)
  );
}

function isAllowedValue(
  event: EngagementEvent,
  key: string,
  value: unknown,
): value is string {
  if (key === "projectSlug" && (event === "view_case_study" || event === "open_repository")) {
    return isSafeSlug(value);
  }

  if (key === "researchSlug" && event === "open_research_evidence") {
    return isSafeSlug(value);
  }

  if (key === "placement" && event === "download_resume") {
    return typeof value === "string" && resumePlacements.has(value);
  }

  if (key === "method" && event === "start_contact") {
    return typeof value === "string" && contactMethods.has(value);
  }

  return false;
}

/**
 * Copies only event-specific, non-user-authored metadata. Contact-form fields,
 * arbitrary URLs, and every unknown key are discarded rather than serialized.
 */
export function sanitizeAnalyticsMetadata(
  event: EngagementEvent,
  metadata?: AnalyticsMetadataInput,
): SanitizedAnalyticsMetadata {
  if (!metadata) {
    return Object.freeze({});
  }

  const sanitized: Record<string, string> = {};

  for (const key of engagementMetadataKeys[event]) {
    const value = metadata[key];
    if (isAllowedValue(event, key, value)) {
      sanitized[key] = value;
    }
  }

  return Object.freeze(sanitized);
}

/**
 * Serializes the same minimal payload exposed to configured destinations.
 * This helper prevents destination implementations from serializing raw input.
 */
export function serializeEngagementEvent(
  event: EngagementEvent,
  metadata?: AnalyticsMetadataInput,
): string {
  const sanitizedMetadata = sanitizeAnalyticsMetadata(event, metadata);
  const payload =
    Object.keys(sanitizedMetadata).length > 0
      ? { event, metadata: sanitizedMetadata }
      : { event };

  return JSON.stringify(payload);
}

/** The default destination performs no network, storage, or browser work. */
export const noOpAnalyticsAdapter: AnalyticsAdapter = Object.freeze({
  track() {},
});

let configuredAdapter: AnalyticsAdapter = noOpAnalyticsAdapter;

/**
 * Installs an optional destination. Passing null restores the request-free
 * default. The returned cleanup only restores the adapter it installed.
 */
export function configureAnalyticsAdapter(
  adapter: AnalyticsAdapter | null | undefined,
): () => void {
  const previousAdapter = configuredAdapter;
  const nextAdapter = adapter ?? noOpAnalyticsAdapter;
  configuredAdapter = nextAdapter;

  return () => {
    if (configuredAdapter === nextAdapter) {
      configuredAdapter = previousAdapter;
    }
  };
}

function ignoreRejectedTracking(result: void | Promise<void>) {
  if (result && typeof result.then === "function") {
    void result.catch(() => undefined);
  }
}

/**
 * The stable application-facing adapter. It sanitizes metadata before calling
 * an optional destination and never lets analytics failures reach an action.
 */
export const analyticsAdapter: AnalyticsAdapter = {
  track(event, metadata) {
    if (configuredAdapter === noOpAnalyticsAdapter) {
      return;
    }

    try {
      const sanitizedMetadata = sanitizeAnalyticsMetadata(event, metadata);
      const result =
        Object.keys(sanitizedMetadata).length > 0
          ? configuredAdapter.track(event, sanitizedMetadata)
          : configuredAdapter.track(event);
      ignoreRejectedTracking(result);
    } catch {
      // Analytics is optional and must never interrupt a visitor action.
    }
  },
};
