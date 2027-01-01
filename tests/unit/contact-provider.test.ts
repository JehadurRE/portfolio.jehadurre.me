import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ContactSubmissionError,
  ContactValidationError,
  createContactAdapter,
  resolveContactProviderConfig,
  validateContactFormInput,
  type ContactFormInput,
} from "@/lib/contact-provider";

const validInput: ContactFormInput = {
  name: "  Ada Lovelace  ",
  email: "  ada@example.com ",
  subject: "  Research collaboration  ",
  message: "  I would like to discuss a language tooling project.  ",
};

const validConfig = {
  provider: "formspree" as const,
  endpoint: "https://formspree.io/f/abc123xy",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("contact provider trust boundary", () => {
  /** Validates: Requirements 8.3, 8.6, 10.5 */
  it("enables only complete public Formspree endpoint configuration", () => {
    expect(
      resolveContactProviderConfig({
        provider: "formspree",
        publicEndpoint: "https://formspree.io/f/abc123xy",
      }),
    ).toEqual(validConfig);

    expect(resolveContactProviderConfig({})).toBeNull();
    expect(
      resolveContactProviderConfig({
        provider: "other-provider",
        publicEndpoint: "https://formspree.io/f/abc123xy",
      }),
    ).toBeNull();
    expect(
      resolveContactProviderConfig({
        provider: "formspree",
        publicEndpoint: "http://formspree.io/f/abc123xy",
      }),
    ).toBeNull();
    expect(
      resolveContactProviderConfig({
        provider: "formspree",
        publicEndpoint: "https://token:secret@formspree.io/f/abc123xy",
      }),
    ).toBeNull();
    expect(
      resolveContactProviderConfig({
        provider: "formspree",
        publicEndpoint: "https://formspree.io/f/abc123xy?api_key=private",
      }),
    ).toBeNull();
  });

  /** Validates: Requirements 8.3, 10.5 */
  it("trims valid fields and rejects invalid fields with field-specific errors", () => {
    expect(validateContactFormInput(validInput)).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Research collaboration",
      message: "I would like to discuss a language tooling project.",
    });

    expect(() =>
      validateContactFormInput({
        name: " ",
        email: "not-an-email",
        subject: " ",
        message: "short",
      }),
    ).toThrow(ContactValidationError);

    try {
      validateContactFormInput({
        name: " ",
        email: "not-an-email",
        subject: " ",
        message: "short",
      });
    } catch (error) {
      expect(error).toBeInstanceOf(ContactValidationError);
      expect((error as ContactValidationError).fieldErrors).toEqual({
        name: "Enter your name.",
        email: "Enter a valid email address.",
        subject: "Enter a subject.",
        message: "Enter at least 10 characters.",
      });
    }
  });

  /** Validates: Requirements 8.3, 10.5 */
  it("sends only validated form fields to the configured public endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true } as Response);
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    await createContactAdapter(validConfig).submit(validInput, controller.signal);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(validConfig.endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Ada Lovelace",
        email: "ada@example.com",
        subject: "Research collaboration",
        message: "I would like to discuss a language tooling project.",
      }),
      signal: controller.signal,
    });
  });

  /** Validates: Requirements 8.5 */
  it("rejects unsuccessful provider responses without reading or exposing response data", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false } as Response);
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createContactAdapter(validConfig).submit(validInput, new AbortController().signal),
    ).rejects.toBeInstanceOf(ContactSubmissionError);
  });
});
