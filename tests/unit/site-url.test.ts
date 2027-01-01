import { describe, expect, it } from "vitest";
import { siteUrl } from "@/lib/site-url";

describe("siteUrl", () => {
  it("applies a base path exactly once to routes and assets", () => {
    expect(siteUrl("/work/project", { basePath: "/portfolio" })).toBe(
      "/portfolio/work/project",
    );
    expect(
      siteUrl("/portfolio/model/avatar.glb", { basePath: "/portfolio" }),
    ).toBe("/portfolio/model/avatar.glb");
  });

  it("preserves query strings and fragments", () => {
    expect(siteUrl("/work?q=bangla#results", { basePath: "/portfolio" })).toBe(
      "/portfolio/work?q=bangla#results",
    );
  });

  it("creates absolute HTTPS URLs for metadata and Structured Data", () => {
    expect(
      siteUrl("/research/paper", {
        absolute: true,
        basePath: "/portfolio",
        origin: "https://example.com",
      }),
    ).toBe("https://example.com/portfolio/research/paper");
  });

  it("rejects external and protocol-relative paths", () => {
    expect(() => siteUrl("https://malicious.example/work")).toThrow(
      "only accepts internal paths",
    );
    expect(() => siteUrl("//malicious.example/work")).toThrow(
      "only accepts internal paths",
    );
  });
});
