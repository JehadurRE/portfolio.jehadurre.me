import { act } from "react";
import Link from "next/link";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchPalette } from "@/app/components/search/SearchPalette";
import { DeepLinkFocus } from "@/app/components/site-shell/DeepLinkFocus";
import { searchIndex } from "@/content/search-index";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

afterEach(() => {
  document.body.style.overflow = "";
  window.history.replaceState(null, "", "/");
});

describe("global Search Palette", () => {
  /** Validates: Requirements 5.2, 5.6, 6.1, 6.3 */
  it("opens as a labelled dialog, filters content, and is axe-clean", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<SearchPalette documents={searchIndex} />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    const dialog = screen.getByRole("dialog", { name: "Search the portfolio" });
    const searchbox = within(dialog).getByRole("searchbox", {
      name: "Search projects, research, writing, credentials, and sections",
    });

    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(searchbox).toHaveFocus();

    await user.type(searchbox, "TypeScript Unicode");
    expect(within(dialog).getByRole("link", { name: /Bijoy2Unicode/u })).toBeInTheDocument();
    expect(within(dialog).queryByRole("link", { name: /rattle-mermaid/u })).not.toBeInTheDocument();

    let results: Awaited<ReturnType<typeof axe>> | undefined;
    await act(async () => {
      results = await axe(baseElement);
    });
    expect(results?.violations).toEqual([]);
  });

  /** Validates: Requirements 5.5, 5.6, 6.3 */
  it("supports the global shortcut, arrow selection, Enter activation, and focus restoration", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SearchPalette documents={searchIndex} />
        <section id="capabilities">Capabilities destination</section>
        <DeepLinkFocus />
      </>,
    );

    const trigger = screen.getByRole("button", { name: "Search" });
    trigger.focus();
    await user.keyboard("{Control>}k{/Control}");

    const dialog = screen.getByRole("dialog", { name: "Search the portfolio" });
    const searchbox = within(dialog).getByRole("searchbox");
    expect(searchbox).toHaveFocus();

    await user.type(searchbox, "Capabilities");
    await user.keyboard("{ArrowDown}");
    const capabilityLink = within(dialog).getByRole("link", {
      name: /Capabilities/u,
    });
    expect(capabilityLink).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.location.hash).toBe("#capabilities");
    await waitFor(() =>
      expect(screen.getByText("Capabilities destination")).toHaveFocus(),
    );

    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  /** Validates: Requirements 5.6, 6.1, 6.3 */
  it("traps Tab focus inside the dialog and wraps at both boundaries", async () => {
    const user = userEvent.setup();
    render(<SearchPalette documents={searchIndex} />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    const dialog = screen.getByRole("dialog");
    const closeButton = within(dialog).getByRole("button", { name: "Close search" });
    const selectedResult = within(dialog).getAllByRole("link").find(
      (link) => link.getAttribute("tabindex") === "0",
    );
    expect(selectedResult).toBeDefined();

    closeButton.focus();
    await user.tab({ shift: true });
    expect(selectedResult).toHaveFocus();

    await user.tab();
    expect(closeButton).toHaveFocus();
  });

  /** Validates: Requirements 5.7, 7.5 */
  it("falls back to direct browsing when index initialization fails", () => {
    const malformedDocuments = [
      { title: "Incomplete search document" },
    ] as unknown as typeof searchIndex;

    render(
      <nav aria-label="Persistent navigation">
        <Link href="/research">Research</Link>
        <SearchPalette documents={malformedDocuments} />
      </nav>,
    );

    expect(screen.queryByRole("button", { name: "Search" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Search is unavailable");
    expect(screen.getByRole("link", { name: "Browse work directly." })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "Research" })).toHaveAttribute(
      "href",
      "/research",
    );
  });
});
