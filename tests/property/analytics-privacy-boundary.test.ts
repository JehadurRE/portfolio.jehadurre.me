import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  engagementEvents,
  serializeEngagementEvent,
  type EngagementEvent,
} from "@/lib/analytics";

const eventArbitrary = fc.constantFrom(...engagementEvents);

const slugPartArbitrary = fc.stringMatching(/^[a-z][a-z0-9]{0,15}$/u);
const slugArbitrary = fc
  .array(slugPartArbitrary, { minLength: 1, maxLength: 4 })
  .map((parts) => parts.join("-"));

const arbitraryMetadataValue = fc.oneof(
  fc.string(),
  fc.integer(),
  fc.boolean(),
  fc.constant(null),
  fc.array(fc.string(), { maxLength: 4 }),
  fc.dictionary(fc.string({ maxLength: 20 }), fc.string(), { maxKeys: 4 }),
);

const arbitraryMetadata = fc.dictionary(
  fc.string({ maxLength: 30 }),
  arbitraryMetadataValue,
  { maxKeys: 20 },
);

const generatedInputArbitrary = fc.record({
  metadata: arbitraryMetadata,
  projectSlug: slugArbitrary,
  researchSlug: slugArbitrary,
  placement: fc.constantFrom("hero", "header", "footer", "contact"),
  method: fc.constantFrom("section", "email", "form"),
  contactMarker: fc.uuid(),
});

const allowedMetadataKey = {
  view_case_study: "projectSlug",
  open_repository: "projectSlug",
  open_research_evidence: "researchSlug",
  download_resume: "placement",
  start_contact: "method",
} as const satisfies Record<EngagementEvent, string>;

function expectedMetadataValue(
  event: EngagementEvent,
  generated: Omit<
    typeof generatedInputArbitrary extends fc.Arbitrary<infer Value>
      ? Value
      : never,
    "metadata" | "contactMarker"
  >,
): string {
  return generated[allowedMetadataKey[event]];
}

// **Validates: Requirements 10.6**
describe("Property 5: Analytics privacy boundary", () => {
  it("serializes only event-specific metadata and excludes all contact-form contents", () => {
    fc.assert(
      fc.property(eventArbitrary, generatedInputArbitrary, (event, generated) => {
        const contactContents = {
          name: `Private Contact Name ${generated.contactMarker}`,
          email: `private-${generated.contactMarker}@example.invalid`,
          subject: `Private Contact Subject ${generated.contactMarker}`,
          message: `Private contact message ${generated.contactMarker}`,
        };
        const metadata = {
          ...generated.metadata,
          projectSlug: generated.projectSlug,
          researchSlug: generated.researchSlug,
          placement: generated.placement,
          method: generated.method,
          ...contactContents,
        };

        const serialized = serializeEngagementEvent(event, metadata);
        const payload = JSON.parse(serialized) as {
          event: EngagementEvent;
          metadata?: Record<string, string>;
        };
        const allowedKey = allowedMetadataKey[event];

        expect(Object.keys(payload).sort()).toEqual(["event", "metadata"]);
        expect(payload.event).toBe(event);
        expect(payload.metadata).toEqual({
          [allowedKey]: expectedMetadataValue(event, generated),
        });
        expect(Object.keys(payload.metadata ?? {})).toEqual([allowedKey]);

        for (const [field, content] of Object.entries(contactContents)) {
          expect(payload.metadata).not.toHaveProperty(field);
          expect(serialized).not.toContain(JSON.stringify(content));
        }
      }),
      { numRuns: 100 },
    );
  });
});
