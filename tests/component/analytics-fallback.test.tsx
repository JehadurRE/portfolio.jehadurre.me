import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EngagementLink } from "@/app/components/EngagementLink";
import {
  configureAnalyticsAdapter,
  type AnalyticsAdapter,
} from "@/lib/analytics";

afterEach(() => {
  cleanup();
  configureAnalyticsAdapter(null);
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

describe("analytics interaction fallback", () => {
  /** Validates: Requirements 10.7, 11.3 */
  it("keeps engagement links functional without analytics requests", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    render(
      <EngagementLink
        event="start_contact"
        eventMetadata={{ method: "section" }}
        href="#contact"
      >
        Start contact
      </EngagementLink>,
    );

    await user.click(screen.getByRole("link", { name: "Start contact" }));

    await waitFor(() => expect(window.location.hash).toBe("#contact"));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  /** Validates: Requirements 7.5, 10.7, 11.3 */
  it("contains synchronous and asynchronous adapter failures without blocking navigation", async () => {
    const synchronousFailure: AnalyticsAdapter = {
      track() {
        throw new Error("analytics unavailable");
      },
    };
    configureAnalyticsAdapter(synchronousFailure);
    const user = userEvent.setup();
    const { rerender } = render(
      <EngagementLink event="start_contact" href="#contact">
        Start contact
      </EngagementLink>,
    );

    await user.click(screen.getByRole("link", { name: "Start contact" }));
    await waitFor(() => expect(window.location.hash).toBe("#contact"));

    window.history.replaceState(null, "", "/");
    configureAnalyticsAdapter({
      track() {
        return Promise.reject(new Error("analytics unavailable"));
      },
    });
    rerender(
      <EngagementLink event="download_resume" href="#resume">
        Download résumé
      </EngagementLink>,
    );

    await user.click(screen.getByRole("link", { name: "Download résumé" }));
    await waitFor(() => expect(window.location.hash).toBe("#resume"));
  });
});
