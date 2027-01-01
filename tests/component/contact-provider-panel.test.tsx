import { axe } from "jest-axe";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactProviderPanel } from "@/app/components/contact/ContactProviderPanel";
import type { ContactProviderConfig } from "@/lib/contact-provider";

const config: ContactProviderConfig = {
  provider: "formspree",
  endpoint: "https://formspree.io/f/abc123xy",
};

function fillForm() {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Subject"), {
    target: { value: "Research collaboration" },
  });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: "I would like to discuss a language tooling project." },
  });
}

function abortablePendingRequest(_input: RequestInfo | URL, init?: RequestInit) {
  return new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => {
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ContactProviderPanel", () => {
  /** Validates: Requirements 8.6, 10.5 */
  it("renders direct contact actions and no form when configuration is invalid or absent", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<ContactProviderPanel config={null} email="emran@example.com" />);

    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Write by email.*Opens your email app/u })).toHaveAttribute(
      "href",
      "mailto:emran@example.com",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  /** Validates: Requirements 8.3, 8.5 */
  it("renders an accessible configured form and validates all fields before sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const { container } = render(
      <ContactProviderPanel config={config} email="emran@example.com" />,
    );

    expect((await axe(container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Check the highlighted fields and try again.",
    );
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Subject")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Message")).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  /** Validates: Requirements 8.4 */
  it("announces success and clears fields after a successful submission", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true } as Response));
    const user = userEvent.setup();
    render(<ContactProviderPanel config={config} email="emran@example.com" />);
    fillForm();

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Message sent. Jehadur will reply by email.",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Subject")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });

  /** Validates: Requirements 8.5 */
  it("preserves failed submissions and exposes the email fallback", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false } as Response));
    const user = userEvent.setup();
    render(<ContactProviderPanel config={config} email="emran@example.com" />);
    fillForm();

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The contact provider could not send your message. Your message is still here.",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Message")).toHaveValue(
      "I would like to discuss a language tooling project.",
    );
    expect(screen.getByRole("link", { name: /Email Jehadur directly.*Opens your email app/u })).toHaveAttribute(
      "href",
      "mailto:emran@example.com",
    );
  });

  /** Validates: Requirements 8.5 */
  it("allows cancellation and preserves the pending submission", async () => {
    vi.stubGlobal("fetch", vi.fn(abortablePendingRequest));
    const user = userEvent.setup();
    render(<ContactProviderPanel config={config} email="emran@example.com" />);
    fillForm();

    await user.click(screen.getByRole("button", { name: "Send message" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sending cancelled. Your message is still here.",
    );
    expect(screen.getByLabelText("Subject")).toHaveValue("Research collaboration");
  });

  /** Validates: Requirements 8.5 */
  it("times out stalled providers and preserves the pending submission", async () => {
    vi.stubGlobal("fetch", vi.fn(abortablePendingRequest));
    const user = userEvent.setup();
    render(
      <ContactProviderPanel config={config} email="emran@example.com" timeoutMs={10} />,
    );
    fillForm();

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The contact provider took too long. Your message is still here.",
    );
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
    expect(screen.getByRole("link", { name: /Email Jehadur directly.*Opens your email app/u })).toBeVisible();
  });
});
