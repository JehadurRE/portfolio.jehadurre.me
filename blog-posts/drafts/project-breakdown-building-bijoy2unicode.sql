INSERT INTO public.blog_posts (
  title,
  slug,
  excerpt,
  content,
  cover_image,
  category,
  tags,
  published_at,
  read_time,
  seo_title,
  seo_description,
  is_published
) VALUES (
  'Project Breakdown: Building bijoy2unicode for Legacy Bengali Text Conversion',
  'project-breakdown-building-bijoy2unicode',
  'A deep dive into the architecture and development of bijoy2unicode, a full-stack tool for converting legacy Bijoy and Sutonny MJ text to Unicode Bengali.',
  '# Project Breakdown: Building bijoy2unicode for Legacy Bengali Text Conversion

Every language has its unique digital history, and for Bengali (Bangla), a significant chapter was written using legacy encoding systems like Bijoy and fonts like Sutonny MJ. Before Unicode became the universal standard, these ASCII-based encodings were the backbone of Bengali desktop publishing. While Unicode is now everywhere, millions of legacy documents and text fragments remain stuck in the past.

This challenge led me to build **bijoy2unicode**—a comprehensive solution to convert legacy Bijoy text and Word documents into modern Unicode Bengali. In this project breakdown, I will walk you through the architectural decisions, the core string manipulation logic, and how I structured the project as a modern monorepo using TypeScript and Next.js.

## What You''ll Learn
- The historical context and technical challenge of Bengali legacy encodings.
- How to structure a modern TypeScript monorepo for both a library and a web application.
- The core algorithm for mapping complex ASCII character sequences to Unicode grapheme clusters.
- Handling `.docx` file conversions using CloudConvert in a Next.js environment.

## The Problem with Legacy Encodings

Legacy encodings like Bijoy mapped Bengali characters onto standard English ASCII keys. For example, typing "A" might produce the Bengali vowel "আ". While this worked for printing, it broke completely when trying to search, index, or share text digitally, because computers saw the data as gibberish English characters rather than native Bengali script.

Converting this text is not a simple one-to-one character mapping. Bengali script features complex conjuncts (যুক্তাক্ষর), pre-base vowels (কার) that appear *before* the consonant they modify, and post-base marks. A reliable converter must parse these sequences contextually.

## Architecting the Monorepo

I wanted `bijoy2unicode` to be useful in two ways:
1. As an **npm package** for developers to integrate into their own Node.js or browser applications.
2. As a **web application** for non-technical users to drag-and-drop files or paste text for instant conversion.

To manage this seamlessly, I chose a monorepo structure.

```plaintext
bijoy2unicode/
├── packages/
│   └── bijoy2unicode/       # The core npm package
│       ├── src/
│       │   ├── mapping.ts   # The ASCII-to-Unicode dictionary
│       │   ├── convert.ts   # The core string conversion logic
│       │   └── docx.ts      # File handling utilities
│       ├── package.json
│       └── tsconfig.json
├── bijoy2unicode-app/       # The Next.js 16 Web UI
│   ├── app/
│   ├── components/
│   └── package.json
└── package.json             # Root workspace configuration
```

This structure allows the Next.js app to import the local `@jehadurre/bijoy2unicode` package directly, making it incredibly easy to test changes to the core conversion logic against the real user interface without publishing intermediate versions.

## The Core Conversion Algorithm

The heart of the npm package is the `convertBijoyToUnicode` function. Because Bengali vowels can appear before consonants (like "ি" mapping to ASCII "w"), the text must be pre-processed before direct replacement.

Here is a simplified version of the algorithmic approach I took:

```typescript
import { preConversionMap, coreConversionMap, postConversionMap } from ''./mapping'';

export function convertBijoyToUnicode(legacyText: string): string {
  let unicodeText = legacyText;

  // 1. Pre-process: Handle pre-base vowels (e.g., e-kar, i-kar)
  // In Bijoy, the vowel is typed *before* the consonant. In Unicode, it comes *after*.
  // Example: "wK" (কি) -> Here "w" is ''ি'' and "K" is ''ক''.
  unicodeText = unicodeText.replace(/w([K-V])/g, ''$1ি'');

  // Apply all pre-conversion regex replacements
  for (const [pattern, replacement] of preConversionMap) {
    unicodeText = unicodeText.replace(pattern, replacement);
  }

  // 2. Core Character Mapping: Replace all static mappings
  for (const [legacyChar, unicodeChar] of coreConversionMap) {
    unicodeText = unicodeText.split(legacyChar).join(unicodeChar);
  }

  // 3. Post-process: Fix specific conjuncts and zero-width joiners
  for (const [pattern, replacement] of postConversionMap) {
    unicodeText = unicodeText.replace(pattern, replacement);
  }

  return unicodeText;
}
```

The real complexity lies in the `mapping.ts` file, which contains hundreds of regex patterns and string replacements carefully ordered to avoid overlapping substitutions. It took significant testing against real-world documents to refine these patterns and handle edge cases like nested conjuncts.

## Building the Next.js App

For the web application, I used **Next.js 16** with the App Router. The UI needed to be intuitive, so I implemented a drag-and-drop interface for `.docx` files.

While string conversion happens entirely client-side for speed and privacy, converting `.docx` files retaining their internal XML formatting requires heavier lifting. For this, I integrated the CloudConvert API.

```typescript
// app/api/convert/route.ts
import { NextResponse } from ''next/server'';
import CloudConvert from ''cloudconvert'';

const cloudConvert = new CloudConvert(process.env.CLOUDCONVERT_API_KEY);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get(''file'') as Blob;

    // CloudConvert logic to extract text, apply our npm package, and rebuild the .docx
    // (Implementation details abstracted for brevity)

    return new NextResponse(convertedFileBlob, {
      headers: {
        ''Content-Type'': ''application/vnd.openxmlformats-officedocument.wordprocessingml.document'',
        ''Content-Disposition'': ''attachment; filename="converted.docx"'',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: ''Conversion failed'' }, { status: 500 });
  }
}
```

This hybrid approach allows the app to be lightning-fast for copy-pasted text (zero latency, zero server cost) while gracefully handling complex document structures via serverless functions.

## Common Mistakes and How to Avoid Them

When building string manipulation libraries and monorepos, keep these gotchas in mind:

1. **Ordering Matters in String Replacement:** If you replace "a" with "b", and then "ab" with "c", the order of operations changes the result. Always process larger, more complex grapheme clusters (like three-letter conjuncts) before single characters.
2. **ESM vs CJS Compatibility:** Because `bijoy2unicode` is an npm package, it needs to work in both modern ESM environments (like Vite and Next.js) and older CommonJS Node scripts. Ensure your `tsup` or `rollup` configuration emits both formats and your `package.json` `exports` field is configured correctly.
3. **Regex Performance:** Hundreds of sequential regex `.replace()` calls can bottleneck performance on large documents. Where possible, use `.split().join()` for static string replacements, as it is often faster in V8 than compiling and executing a regular expression.

## Conclusion

Building `bijoy2unicode` was a rewarding exercise in solving a highly localized problem using modern, scalable web technologies. By structuring it as a monorepo, I ensure that the core logic remains decoupled and reusable, while the Next.js application provides an accessible interface for everyday users.

Have you ever had to build tools to handle legacy data formats? I''d love to hear about your approach. Let''s connect and discuss on LinkedIn!

---
*Did this help? Share it on [Twitter/X](https://twitter.com/intent/tweet?text=Building%20bijoy2unicode%3A%20Legacy%20Bengali%20to%20Unicode%20Conversion&url=https://jehadurre.me/blog/project-breakdown-building-bijoy2unicode) or [connect with Jehad on LinkedIn](https://linkedin.com/in/jehadurre).*',
  '/blog/project-breakdown-building-bijoy2unicode-cover.jpg',
  'Project',
  ARRAY['typescript', 'npm', 'nextjs', 'bengali', 'monorepo'],
  '2026-08-11 00:00:00+00',
  6,
  'Building bijoy2unicode: Legacy Bengali to Unicode Conversion',
  'A deep dive into the architecture and development of bijoy2unicode, a full-stack tool for converting legacy Bijoy and Sutonny MJ text to Unicode Bengali.',
  true
);
