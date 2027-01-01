import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("static export configuration", () => {
  it("keeps the GitHub Pages export target serverless", async () => {
    const configUrl = pathToFileURL(resolve("next.config.mjs")).href;
    const { default: nextConfig } = await import(configUrl);

    expect(nextConfig).toMatchObject({
      output: "export",
      basePath: "/jehadurre.me",
      trailingSlash: true,
    });
  });
});
