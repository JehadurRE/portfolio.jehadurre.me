import { z } from "zod";

export const contactFormLimits = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 3, max: 160 },
  message: { min: 10, max: 5_000 },
} as const;

const contactFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(contactFormLimits.name.min, "Enter your name.")
      .max(contactFormLimits.name.max, "Keep your name under 100 characters."),
    email: z
      .string()
      .trim()
      .max(contactFormLimits.email.max, "Keep your email under 254 characters.")
      .pipe(z.email("Enter a valid email address.")),
    subject: z
      .string()
      .trim()
      .min(contactFormLimits.subject.min, "Enter a subject.")
      .max(contactFormLimits.subject.max, "Keep the subject under 160 characters."),
    message: z
      .string()
      .trim()
      .min(contactFormLimits.message.min, "Enter at least 10 characters.")
      .max(contactFormLimits.message.max, "Keep the message under 5,000 characters."),
  })
  .strict();

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ValidContactFormInput = z.output<typeof contactFormSchema>;
export type ContactField = keyof ContactFormInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactProviderConfig = Readonly<{
  provider: "formspree";
  endpoint: string;
}>;

export interface ContactAdapter {
  isConfigured(): boolean;
  submit(input: ContactFormInput, signal: AbortSignal): Promise<void>;
}

export class ContactValidationError extends Error {
  readonly fieldErrors: ContactFieldErrors;

  constructor(fieldErrors: ContactFieldErrors) {
    super("Contact form input is invalid.");
    this.name = "ContactValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export class ContactSubmissionError extends Error {
  constructor() {
    super("The contact provider rejected the submission.");
    this.name = "ContactSubmissionError";
  }
}

export function validateContactFormInput(input: ContactFormInput): ValidContactFormInput {
  const result = contactFormSchema.safeParse(input);
  if (result.success) {
    return result.data;
  }

  const fieldErrors: ContactFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      field in input &&
      fieldErrors[field as ContactField] === undefined
    ) {
      fieldErrors[field as ContactField] = issue.message;
    }
  }

  throw new ContactValidationError(fieldErrors);
}

function isValidFormspreeEndpoint(value: string): boolean {
  let endpoint: URL;
  try {
    endpoint = new URL(value);
  } catch {
    return false;
  }

  return (
    endpoint.protocol === "https:" &&
    endpoint.origin === "https://formspree.io" &&
    /^\/f\/[a-z0-9]+$/iu.test(endpoint.pathname) &&
    endpoint.username === "" &&
    endpoint.password === "" &&
    endpoint.search === "" &&
    endpoint.hash === ""
  );
}

/**
 * Enables the provider only for a complete, public Formspree configuration.
 * The endpoint is sent to the browser by design, so this parser rejects every
 * key, credential, query parameter, and unsupported provider shape.
 */
export function resolveContactProviderConfig(input: {
  provider?: string;
  publicEndpoint?: string;
}): ContactProviderConfig | null {
  const provider = input.provider?.trim().toLowerCase();
  const endpoint = input.publicEndpoint?.trim();

  if (provider !== "formspree" || !endpoint || !isValidFormspreeEndpoint(endpoint)) {
    return null;
  }

  return Object.freeze({ provider: "formspree", endpoint });
}

class FormspreeContactAdapter implements ContactAdapter {
  constructor(private readonly config: ContactProviderConfig) {}

  isConfigured(): boolean {
    return true;
  }

  async submit(input: ContactFormInput, signal: AbortSignal): Promise<void> {
    const validatedInput = validateContactFormInput(input);
    const response = await fetch(this.config.endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validatedInput),
      signal,
    });

    if (!response.ok) {
      throw new ContactSubmissionError();
    }
  }
}

export function createContactAdapter(config: ContactProviderConfig): ContactAdapter {
  return new FormspreeContactAdapter(config);
}
