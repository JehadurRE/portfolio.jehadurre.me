import { act } from "react";
import { cleanup, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import ResearchDetailPage from "@/app/research/[slug]/page";
import ResearchPage from "@/app/research/page";
import WritingDetailPage from "@/app/writing/[slug]/page";
import WritingPage from "@/app/writing/page";
import { contentRepository } from "@/content";

async function expectNoAxeViolations(container: HTMLElement) {
  let results: Awaited<ReturnType<typeof axe>> | undefined;
  await act(async () => {
    results = await axe(container);
  });
  if (!results) throw new Error("axe did not return accessibility results");
  expect(results.violations).toEqual([]);
}

async function expectKeyboardLinkOrder(container: HTMLElement) {
  const user = userEvent.setup();
  const links = [...container.querySelectorAll<HTMLAnchorElement>("a[href]")];

  expect(links.length).toBeGreaterThan(0);
  expect(
    container.querySelector('[tabindex]:not([tabindex="-1"]):not([tabindex="0"])'),
  ).toBeNull();

  for (const link of links) {
    await user.tab();
    expect(link).toHaveFocus();
  }
}

afterEach(cleanup);

describe("research route accessibility", () => {
  it("keeps the research index axe-clean and keyboard navigable", async () => {
    const { container } = render(
      <main>
        <ResearchPage />
      </main>,
    );

    await expectNoAxeViolations(container);
    await expectKeyboardLinkOrder(container);
  });

  it("keeps a representative research detail route axe-clean and keyboard navigable", async () => {
    const output =
      contentRepository.researchOutputs.find(({ status }) => status === "ongoing") ??
      contentRepository.researchOutputs[0];
    if (!output) throw new Error("Missing representative research output");

    const page = await ResearchDetailPage({
      params: Promise.resolve({ slug: output.slug }),
    });
    const { container } = render(<main>{page}</main>);

    await expectNoAxeViolations(container);
    await expectKeyboardLinkOrder(container);
  });
});

describe("writing route accessibility", () => {
  it("keeps the writing index axe-clean and keyboard navigable", async () => {
    const { container } = render(
      <main>
        <WritingPage />
      </main>,
    );

    await expectNoAxeViolations(container);
    await expectKeyboardLinkOrder(container);
  });

  it("keeps a representative writing detail route axe-clean and keyboard navigable", async () => {
    const entry = contentRepository.writing[0];
    if (!entry) throw new Error("Missing representative writing entry");

    const page = await WritingDetailPage({
      params: Promise.resolve({ slug: entry.slug }),
    });
    const { container } = render(<main>{page}</main>);

    await expectNoAxeViolations(container);
    await expectKeyboardLinkOrder(container);
  });
});
