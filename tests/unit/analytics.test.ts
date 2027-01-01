import { afterEach, describe, expect, it, vi } from "vitest";
import {
  analyticsAdapter,
  configureAnalyticsAdapter,
  noOpAnalyticsAdapter,
  sanitizeAnalyticsMetadata,
  serializeEngagementEvent,
  type AnalyticsAdapter,
} from "@/lib/analytics";

afterEach(() => {
  configureAnalyticsAdapter(null);
  vi.restoreAllMocks();
});

describe("analytics privacy boundary", () => {
  it("uses a request-free no-op adapter by default", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    expect(() => {
      analyticsAdapter.track("open_repository", {
        projectSlug: "bijoy2unicode",
      });
      noOpAnalyticsAdapter.track("download_resume", { placement: "hero" });
    }).not.toThrow();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("passes only event-specific allow-listed metadata to a configured adapter", () => {
    const destination: AnalyticsAdapter = { track: vi.fn() };
    configureAnalyticsAdapter(destination);

    analyticsAdapter.track("open_repository", {
      projectSlug: "bijoy2unicode",
      name: "Private Name",
      email: "private@example.com",
      address: "Private address",
      subject: "Private subject",
      message: "Private message",
      token: "private-token",
    });

    expect(destination.track).toHaveBeenCalledOnce();
    expect(destination.track).toHaveBeenCalledWith("open_repository", {
      projectSlug: "bijoy2unicode",
    });
  });

  it("rejects user-authored or invalid values even when they use an approved key", () => {
    expect(
      sanitizeAnalyticsMetadata("open_repository", {
        projectSlug: "person@example.com",
      }),
    ).toEqual({});
    expect(
      sanitizeAnalyticsMetadata("download_resume", {
        placement: "Private message entered by a visitor",
      }),
    ).toEqual({});
    expect(
      sanitizeAnalyticsMetadata("start_contact", {
        method: "private@example.com",
      }),
    ).toEqual({});
  });

  it("serializes named events without contact fields or their contents", () => {
    const serialized = serializeEngagementEvent("view_case_study", {
      projectSlug: "relaywire",
      name: "Serialization Test Name",
      email: "serialization-test@example.com",
      address: "123 Privacy Lane",
      subject: "Serialization Test Subject",
      message: "Serialization test message body",
    });

    expect(JSON.parse(serialized)).toEqual({
      event: "view_case_study",
      metadata: { projectSlug: "relaywire" },
    });
    expect(serialized).not.toContain("Serialization Test Name");
    expect(serialized).not.toContain("serialization-test@example.com");
    expect(serialized).not.toContain("123 Privacy Lane");
    expect(serialized).not.toContain("Serialization Test Subject");
    expect(serialized).not.toContain("Serialization test message body");
  });

  it("contains synchronous throws and asynchronous rejections from destinations", async () => {
    const synchronousFailure: AnalyticsAdapter = {
      track() {
        throw new Error("analytics unavailable");
      },
    };
    configureAnalyticsAdapter(synchronousFailure);

    expect(() => analyticsAdapter.track("start_contact", { method: "email" })).not.toThrow();

    const asynchronousFailure: AnalyticsAdapter = {
      track() {
        return Promise.reject(new Error("analytics unavailable"));
      },
    };
    configureAnalyticsAdapter(asynchronousFailure);

    expect(() => analyticsAdapter.track("download_resume", { placement: "contact" })).not.toThrow();
    await Promise.resolve();
  });

  it("restores the request-free default when configuration is removed", () => {
    const destination: AnalyticsAdapter = { track: vi.fn() };
    configureAnalyticsAdapter(destination);
    analyticsAdapter.track("start_contact", { method: "section" });

    configureAnalyticsAdapter(null);
    analyticsAdapter.track("start_contact", { method: "email" });

    expect(destination.track).toHaveBeenCalledOnce();
  });
});
