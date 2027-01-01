import { act } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactSection } from "@/app/components/HomeNarrative";
import { ContactProviderPanel } from "@/app/components/contact/ContactProviderPanel";
import { SearchPalette } from "@/app/components/search/SearchPalette";
import { searchIndex } from "@/content/search-index";
import type { ContactProviderConfig } from "@/lib/contact-provider";

const config: ContactProviderConfig = {
  provider: "formspree",
  endpoint: "https://formspree.io/f/abc123xy",
};

async function expectNoAxeViolations(element: Element) {
  let results: Awaited<ReturnType<typeof axe>> | undefined;
  await act(async () => {
    results = await axe(element);
  });
  expect(results?.violations).toEqual([]);
}

function fillValidContactForm() {
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: "Ada Lovelace" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Subject"), {
    target: { value: "Research collaboration" },
  });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: "I would like to discuss a language tooling project." },
  });
}

afterEach(() => {
  document.body.style.overflow = "";
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("global search and contact accessibility", () => {
  /** Validates: Requirements 5.6, 6.1, 6.3, 11.3 */
  it("exposes labelled dialog, instructions, results, and live-region semantics", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<SearchPalette documents={searchIndex} />);

    await user.keyboard("{Control>}k{/Control}");

    const dialog = screen.getByRole("dialog", { name: "Search the portfolio" });
    const searchbox = within(dialog).getByRole("searchbox");
    const status = within(dialog).getByRole("status");
    const descriptionId = dialog.getAttribute("aria-describedby");

    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId ?? "")).toHaveTextContent(
      "Use the arrow keys",
    );
    expect(searchbox).toHaveAttribute("aria-controls");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent(/results/u);

    await expectNoAxeViolations(baseElement);
  });

  /** Validates: Requirements 6.1, 8.3, 8.4, 8.5, 11.3 */
  it("keeps the named form, validation errors, and submission status accessible", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true } as Response);
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const { baseElement } = render(
      // The panel always renders inside the page's main landmark.
      <main>
        <ContactProviderPanel config={config} email="emran@example.com" />
      </main>,
    );

    expect(screen.getByRole("form", { name: "Send a message" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Send message" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Check the highlighted fields and try again.");

    for (const label of ["Name", "Email", "Subject", "Message"]) {
      const field = screen.getByLabelText(label);
      const errorId = field.getAttribute("aria-describedby");
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(errorId).toBeTruthy();
      expect(document.getElementById(errorId ?? "")).not.toBeEmptyDOMElement();
    }

    await expectNoAxeViolations(baseElement);

    fillValidContactForm();
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Message sent. Jehadur will reply by email.",
    );
    await expectNoAxeViolations(baseElement);
  });

  /** Validates: Requirements 6.1, 8.6, 8.7, 11.3 */
  it("identifies unconfigured email actions and external contact destinations", async () => {
    const { container } = render(<ContactSection />);

    expect(screen.queryByRole("form")).not.toBeInTheDocument();

    const emailLinks = container.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]');
    expect(emailLinks.length).toBeGreaterThan(0);
    for (const link of emailLinks) {
      expect(link).toHaveAccessibleName(/opens your email app/iu);
    }

    const externalLinks = container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]');
    expect(externalLinks.length).toBeGreaterThan(0);
    for (const link of externalLinks) {
      expect(link).toHaveAccessibleName(/opens in a new tab/iu);
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    }

    await expectNoAxeViolations(container);
  });
});
