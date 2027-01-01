import React, { useEffect, useRef } from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignatureExperience } from "@/app/components/signature/SignatureExperience";

const { canvasCreated, sceneState } = vi.hoisted(() => ({
  canvasCreated: vi.fn(),
  sceneState: { shouldFail: false },
}));
let intersectionCallback: IntersectionObserverCallback | undefined;
let finePointerPreference = false;
let reducedMotionPreference = false;

vi.mock("@react-three/fiber", () => ({
  Canvas: ({
    children,
    dpr,
    frameloop,
    onCreated,
  }: {
    children?: React.ReactNode;
    dpr: number;
    frameloop: string;
    onCreated?: (state: { gl: { domElement: HTMLCanvasElement } }) => void;
  }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
      if (!canvasRef.current) return;
      canvasCreated();
      onCreated?.({ gl: { domElement: canvasRef.current } });
    }, [onCreated]);

    return (
      <>
        <canvas
          data-dpr={dpr}
          data-frameloop={frameloop}
          data-testid="webgl-canvas"
          ref={canvasRef}
        />
        {children}
      </>
    );
  },
}));

vi.mock("@/app/components/signature/SignatureScene", () => ({
  SignatureScene: () => {
    if (sceneState.shouldFail) throw new Error("avatar asset unavailable");
    return null;
  },
}));

function setDocumentVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: state,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  canvasCreated.mockClear();
  sceneState.shouldFail = false;
  intersectionCallback = undefined;
  finePointerPreference = false;
  reducedMotionPreference = false;

  Object.defineProperty(window, "WebGLRenderingContext", {
    configurable: true,
    value: class WebGLRenderingContext {},
  });
  Object.defineProperty(window, "devicePixelRatio", {
    configurable: true,
    value: 3,
  });
  Object.defineProperty(navigator, "hardwareConcurrency", {
    configurable: true,
    value: 8,
  });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => ({
      addEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches:
        (query === "(prefers-reduced-motion: reduce)" &&
          reducedMotionPreference) ||
        (query === "(hover: hover) and (pointer: fine)" &&
          finePointerPreference),
      media: query,
      onchange: null,
      removeEventListener: vi.fn(),
    })),
  });
  Object.defineProperty(window, "IntersectionObserver", {
    configurable: true,
    value: class IntersectionObserver {
      constructor(callback: IntersectionObserverCallback) {
        intersectionCallback = callback;
      }

      disconnect() {}
      observe() {}
      takeRecords() {
        return [];
      }
      unobserve() {}
      root = null;
      rootMargin = "0px";
      thresholds = [0, 0.01];
    },
  });
  setDocumentVisibility("visible");
});

describe("SignatureExperience Motion Controller", () => {
  /** Validates: Requirements 2.5, 6.7 */
  it("uses one stable static composition when Reduced Motion is active", () => {
    reducedMotionPreference = true;

    const { getByTestId, queryByTestId } = render(
      <SignatureExperience quality="high" reducedMotion={false} />,
    );

    expect(getByTestId("alternative-rendering")).toHaveAttribute(
      "data-rendering-state",
      "reduced-motion",
    );
    expect(queryByTestId("webgl-canvas")).toBeNull();
  });

  /** Validates: Requirements 2.7, 7.4 */
  it("pauses the frame loop off-screen and while the document is hidden", async () => {
    const { getByTestId } = render(
      <SignatureExperience quality="high" reducedMotion={false} />,
    );

    expect(getByTestId("webgl-canvas")).toHaveAttribute("data-frameloop", "never");

    act(() => {
      intersectionCallback?.(
        [{ intersectionRatio: 1, isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    await waitFor(() =>
      expect(getByTestId("webgl-canvas")).toHaveAttribute("data-frameloop", "always"),
    );

    act(() => setDocumentVisibility("hidden"));
    await waitFor(() =>
      expect(getByTestId("webgl-canvas")).toHaveAttribute("data-frameloop", "never"),
    );

    act(() => setDocumentVisibility("visible"));
    act(() => {
      intersectionCallback?.(
        [{ intersectionRatio: 0, isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    await waitFor(() =>
      expect(getByTestId("webgl-canvas")).toHaveAttribute("data-frameloop", "never"),
    );
  });

  /** Validates: Requirement 2.6 */
  it("falls back permanently after one WebGL context loss", async () => {
    const { getByTestId, queryByTestId } = render(
      <SignatureExperience quality="medium" reducedMotion={false} />,
    );
    const canvas = getByTestId("webgl-canvas");
    const contextLoss = new Event("webglcontextlost", { cancelable: true });

    act(() => canvas.dispatchEvent(contextLoss));

    await waitFor(() =>
      expect(getByTestId("alternative-rendering")).toHaveAttribute(
        "data-rendering-state",
        "failure",
      ),
    );
    expect(contextLoss.defaultPrevented).toBe(true);
    expect(queryByTestId("webgl-canvas")).toBeNull();
    expect(canvasCreated).toHaveBeenCalledTimes(1);
  });

  /** Validates: Requirement 2.6 */
  it("uses the Alternative Rendering when WebGL is unavailable", () => {
    Object.defineProperty(window, "WebGLRenderingContext", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(window, "WebGL2RenderingContext", {
      configurable: true,
      value: undefined,
    });

    const { getByTestId, queryByTestId } = render(
      <SignatureExperience quality="medium" reducedMotion={false} />,
    );

    expect(getByTestId("alternative-rendering")).toHaveAttribute(
      "data-rendering-state",
      "no-webgl",
    );
    expect(queryByTestId("webgl-canvas")).toBeNull();
  });

  /** Validates: Requirements 2.3, 7.4 */
  it("applies bounded fine-pointer movement and resets it on pointer leave", async () => {
    finePointerPreference = true;
    const { getByTestId } = render(
      <SignatureExperience quality="medium" reducedMotion={false} />,
    );
    const frame = getByTestId("signature-experience");
    vi.spyOn(frame, "getBoundingClientRect").mockReturnValue({
      bottom: 450,
      height: 400,
      left: 100,
      right: 700,
      toJSON: () => ({}),
      top: 50,
      width: 600,
      x: 100,
      y: 50,
    });

    fireEvent.pointerMove(frame, { clientX: 2_000, clientY: -1_000 });

    await waitFor(() => {
      expect(frame).toHaveAttribute("data-parallax-x", "0.650");
      expect(frame).toHaveAttribute("data-parallax-y", "0.450");
    });

    fireEvent.pointerLeave(frame);
    await waitFor(() => {
      expect(frame).toHaveAttribute("data-parallax-x", "0.000");
      expect(frame).toHaveAttribute("data-parallax-y", "0.000");
    });
  });

  /** Validates: Requirements 2.6, 7.5 */
  it("keeps the Alternative Rendering when a scene asset fails", async () => {
    sceneState.shouldFail = true;
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const { getByTestId, queryByTestId } = render(
      <SignatureExperience quality="medium" reducedMotion={false} />,
    );

    await waitFor(() =>
      expect(getByTestId("alternative-rendering")).toHaveAttribute(
        "data-rendering-state",
        "failure",
      ),
    );
    expect(queryByTestId("webgl-canvas")).toBeNull();
    consoleError.mockRestore();
  });

  /** Validates: Requirements 2.3, 7.4 */
  it("passes the capability-capped pixel ratio to the canvas", () => {
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: 4,
    });

    const { getByTestId } = render(
      <SignatureExperience quality="high" reducedMotion={false} />,
    );

    expect(getByTestId("webgl-canvas")).toHaveAttribute("data-dpr", "1.5");
  });
});
