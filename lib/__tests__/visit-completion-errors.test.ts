import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

/**
 * /api/visits/[id]/complete refuses a completion with a machine-readable code, and each visit
 * form turns that code into something a technician can act on. A code with no branch falls
 * through to the generic "Completion failed", which says nothing about what is wrong -- the
 * technician taps Complete, nothing happens, and the visit silently stays IN_PROGRESS.
 *
 * That shipped: MISSING_REQUIRED_CHECKLIST was handled in the residential form and not in the
 * commercial one, so every commercial stop with an unticked required item failed mutely. It was
 * found on 2026-12-01 on a real device, after it had cost a re-shoot of the App Review recording.
 *
 * Only the 4xx business-rule codes are checked. UNAUTHORIZED / NOT_FOUND / FORBIDDEN are not
 * things a technician can fix at the poolside, and the generic message is the right answer.
 */
const ROUTE = "app/api/visits/[id]/complete/route.ts";
const FORMS = [
  "app/dashboard/visits/[id]/visit-form.tsx",
  "app/dashboard/visits/[id]/residential-visit-form.tsx",
];
const NOT_ACTIONABLE = new Set(["UNAUTHORIZED", "NOT_FOUND", "FORBIDDEN"]);

describe("every completion refusal reaches the technician", () => {
  const codes = [...readFileSync(ROUTE, "utf8").matchAll(/error: "([A-Z_]+)"/g)]
    .map((m) => m[1]!)
    .filter((c) => !NOT_ACTIONABLE.has(c));

  it("finds the refusals to check", () => {
    // If the route is restructured and this stops matching, the test below would pass vacuously.
    expect(codes.length).toBeGreaterThanOrEqual(5);
    expect(codes).toContain("MISSING_REQUIRED_CHECKLIST");
  });

  for (const form of FORMS) {
    it(`${form.split("/").pop()} handles each one by name`, () => {
      const source = readFileSync(form, "utf8");
      for (const code of codes) {
        expect(source, `no branch for ${code} -- it would show "Completion failed"`).toContain(
          `data.error === "${code}"`,
        );
      }
    });
  }
});
