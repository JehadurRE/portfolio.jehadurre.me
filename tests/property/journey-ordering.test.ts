import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { JourneyEntry } from "@/content";
import { journeyKindOrder, sortJourneyEntries } from "@/lib/journey";

const kindArbitrary = fc.constantFrom(...journeyKindOrder);
const dateArbitrary = fc
  .tuple(
    fc.integer({ min: 2010, max: 2027 }),
    fc.integer({ min: 1, max: 12 }),
    fc.integer({ min: 1, max: 28 }),
  )
  .map(
    ([year, month, day]) =>
      `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  );
const slugArbitrary = fc.stringMatching(/^[a-z][a-z0-9-]{1,18}[a-z0-9]$/u);

const journeyEntriesArbitrary = fc
  .uniqueArray(slugArbitrary, { minLength: 0, maxLength: 25 })
  .chain((slugs) =>
    fc.tuple(
      ...slugs.map((slug) =>
        fc.record({
          slug: fc.constant(slug),
          kind: kindArbitrary,
          title: fc.constant(`Milestone ${slug}`),
          startDate: dateArbitrary,
          summary: fc.constant(`Verified summary for ${slug}.`),
        }),
      ),
    ),
  );

// **Validates: Requirement 4.5**
describe("Property 4: Journey ordering", () => {
  it("sorts newest first with deterministic kind and slug tie-breaks without losing or duplicating records", () => {
    fc.assert(
      fc.property(journeyEntriesArbitrary, (entries) => {
        const snapshot = [...entries] as JourneyEntry[];
        const sorted = sortJourneyEntries(snapshot);

        // Must preserve length and exact set of slugs (no loss or duplication)
        expect(sorted).toHaveLength(snapshot.length);
        expect(new Set(sorted.map((item) => item.slug))).toEqual(
          new Set(snapshot.map((item) => item.slug)),
        );

        // Must not mutate input array
        expect(snapshot.map((item) => item.slug)).toEqual(
          entries.map((item) => item.slug),
        );

        // Must satisfy pairwise ordering invariant
        for (let i = 1; i < sorted.length; i += 1) {
          const prev = sorted[i - 1];
          const curr = sorted[i];
          const dateCmp = curr.startDate.localeCompare(prev.startDate);
          if (dateCmp !== 0) {
            expect(dateCmp).toBeLessThan(0);
          } else {
            const kindCmp =
              journeyKindOrder.indexOf(prev.kind) -
              journeyKindOrder.indexOf(curr.kind);
            if (kindCmp !== 0) {
              expect(kindCmp).toBeLessThan(0);
            } else {
              expect(prev.slug.localeCompare(curr.slug)).toBeLessThanOrEqual(0);
            }
          }
        }

        // Reversed input order must yield identical sorted result
        const fromReversed = sortJourneyEntries([...snapshot].reverse());
        expect(fromReversed.map((item) => item.slug)).toEqual(
          sorted.map((item) => item.slug),
        );
      }),
      { numRuns: 100 },
    );
  });
});
