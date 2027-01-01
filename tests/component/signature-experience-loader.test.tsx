import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignatureExperienceLoader } from "@/app/components/signature/SignatureExperienceLoader";

let idleCallback: IdleRequestCallback | undefined;
let intersectionCallback: IntersectionObserverCallback | undefined;

class TestIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "160px";
  readonly thresholds = [0];

  constructor(callback: IntersectionObserverCallback) {
    intersectionCallback = callback;
  }

  disconnect = vi.fn();
  observe = vi.fn();
  takeRecords = vi.fn(() => []);
  unobserve = vi.fn();
}

function LoadedExperience() {
  return <div data-testid="loaded-signature-experience" />;
}

beforeEach(() => {
  idleCallback = undefined;
  intersectionCallback = undefined;
  vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);
  vi.stubGlobal(
    "requestIdleCallback",
    vi.fn((callback: IdleRequestCallback) => {
      idleCallback = callback;
      return 1;
    }),
  );
  vi.stubGlobal("cancelIdleCallback", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SignatureExperienceLoader", () => {
  /** Validates: Requirements 7.2, 7.3 */
  it("renders a fixed-size Alternative Rendering before requesting the Three.js island", () => {
    const loadExperience = vi.fn();

    render(
      <SignatureExperienceLoader
        loadExperience={loadExperience}
        quality="medium"
        reducedMotion={false}
      />,
    );

    expect(loadExperience).not.toHaveBeenCalled();
    expect(screen.getByTestId("alternative-rendering")).toHaveAttribute(
      "data-rendering-state",
      "loading",
    );
    expect(screen.getByTestId("signature-experience-loader")).toHaveStyle({
      aspectRatio: "720 / 600",
    });
    expect(document.querySelector("canvas")).toBeNull();
  });

  /** Validates: Requirements 7.1, 7.2 */
  it("loads the Three.js island when the hero becomes visible", async () => {
    const loadExperience = vi.fn().mockResolvedValue({
      SignatureExperience: LoadedExperience,
    });

    render(
      <SignatureExperienceLoader
        loadExperience={loadExperience}
        quality="medium"
        reducedMotion={false}
      />,
    );

    expect(loadExperience).not.toHaveBeenCalled();

    act(() => {
      intersectionCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    await waitFor(() => expect(loadExperience).toHaveBeenCalledOnce());
    expect(await screen.findByTestId("loaded-signature-experience")).toBeInTheDocument();
    expect(screen.getByTestId("signature-experience-loader")).toHaveAttribute(
      "data-load-state",
      "loaded",
    );
  });

  /** Validates: Requirements 7.2, 7.5 */
  it("keeps the Alternative Rendering when the deferred bundle fails", async () => {
    const loadExperience = vi.fn().mockRejectedValue(new Error("bundle unavailable"));

    render(
      <SignatureExperienceLoader
        loadExperience={loadExperience}
        quality="medium"
        reducedMotion={false}
      />,
    );

    await act(async () => {
      idleCallback?.({
        didTimeout: false,
        timeRemaining: () => 25,
      });
    });

    await waitFor(() =>
      expect(screen.getByTestId("signature-experience-loader")).toHaveAttribute(
        "data-load-state",
        "failure",
      ),
    );
    expect(screen.getByTestId("alternative-rendering")).toHaveAttribute(
      "data-rendering-state",
      "failure",
    );
  });

  /** Validates: Requirements 7.2, 7.5 */
  it("does not request optional 3D code for the static Reduced Motion presentation", () => {
    const loadExperience = vi.fn();

    render(
      <SignatureExperienceLoader
        loadExperience={loadExperience}
        quality="medium"
        reducedMotion
      />,
    );

    expect(loadExperience).not.toHaveBeenCalled();
    expect(screen.getByTestId("alternative-rendering")).toHaveAttribute(
      "data-rendering-state",
      "reduced-motion",
    );
  });
});
