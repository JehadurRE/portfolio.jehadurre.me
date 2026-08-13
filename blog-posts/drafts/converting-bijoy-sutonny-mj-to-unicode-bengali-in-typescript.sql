INSERT INTO public.blog_posts (
  title,
  slug,
  excerpt,
  content,
  cover_image,
  category,
  tags,
  published_at,
  reading_time,
  seo_title,
  seo_description,
  is_published
) VALUES (
  'Converting Bijoy / Sutonny MJ to Unicode Bengali in TypeScript',
  'converting-bijoy-sutonny-mj-to-unicode-bengali-in-typescript',
  'A deep dive into building Bijoy2Unicode, a TypeScript tool to convert legacy Sutonny MJ Bangla text to modern Unicode seamlessly in the browser or Node.js.',
  '# Converting Bijoy / Sutonny MJ to Unicode Bengali in TypeScript

For decades, the standard way to write Bengali text on computers was using Bijoy and the Sutonny MJ font family. This legacy system didn''t use standard encoding characters; instead, it mapped English ASCII characters (like ''k'', ''l'', ''j'') to Bengali glyphs visually. While this worked for printing, it created a massive problem for the modern web: the text is completely unsearchable and appears as gibberish without the specific font installed.

As a developer working with Bengali text, I frequently encountered this issue. Many older documents, government files, and legacy databases still use Sutonny MJ. To solve this, I built **[Bijoy2Unicode](https://github.com/JehadurRE/Bijoy2Unicode)**, a TypeScript library that can accurately parse and convert this legacy text into standard Unicode Bengali, running anywhere JavaScript runs.

In this project deep dive, we''ll explore the challenges of parsing non-standard encoding and the architecture of the conversion engine.

## What You''ll Learn
- The difference between ASCII-mapped fonts (like Bijoy) and Unicode.
- How to structure a text parsing engine using regular expressions and mapping dictionaries.
- Techniques for handling complex Bengali conjuncts (juktakkhor) and pre/post-base vowels (kar).
- How to publish a modern TypeScript library for both Node and the browser.

## The Problem: Visual Mapping vs. Semantic Encoding

When you type ''K'' using the Bijoy layout, the computer registers the English ASCII character ''K''. The Sutonny MJ font simply replaces the visual representation of ''K'' with the Bengali letter ''ক'' (Ka).

However, standard Unicode assigns a unique, universal code point to every character in almost every language. The Unicode point for ''ক'' is `U+0995`.

If you copy a Sutonny MJ string like `Avwg evsjvq Mvb MvB` and paste it into a modern browser without the font, it remains ASCII. But if you pass it through a converter, it becomes the proper Unicode sequence: `আমি বাংলায় গান গাই`.

The challenge isn''t just a simple 1-to-1 character swap. Bengali script has complex rendering rules.

## The Core Conversion Engine

The heart of Bijoy2Unicode is a multi-step replacement pipeline. Because certain combinations of characters form conjuncts, and vowel signs (kars) can appear *before* the consonant they modify visually (but *after* it phonetically in Unicode), the order of operations is crucial.

### 1. Pre-Processing and Normalization

First, we handle special cases and normalize the input. We need a comprehensive dictionary mapping Bijoy character sequences to their Unicode equivalents.

```typescript
// A simplified excerpt from the mapping dictionary
export const preConversionMap: Record<string, string> = {
  ''ç'': ''ঁ'',
  ''æ'': ''অ'',
  ''å'': ''া'',
  ''অv'': ''আ'',
  ''v'': ''া'',
  ''w'': ''ি'',
  // ... hundreds of other mappings
};
```

### 2. Handling Vowel Signs (Kars)

One of the trickiest parts is handling vowel signs like ''ি'' (i-kar) or ''ে'' (e-kar). In Bijoy typing, you often type the *vowel sign first*, then the consonant, mimicking how it looks visually.

In Unicode, you *always* type the consonant first, followed by the vowel sign. Our engine must locate these specific pre-base vowels and swap their position with the adjacent consonant cluster.

```typescript
// Example logic for reordering pre-base vowels
function reorderPreBaseVowels(text: string): string {
  // Regex to find a pre-base vowel (like ''w'' in Bijoy) followed by a consonant cluster
  const preBaseVowelRegex = /([wwe])([kKggN...]+)/g;

  return text.replace(preBaseVowelRegex, (match, vowel, consonant) => {
    // Swap the order: consonant + vowel
    return consonant + mapVowelToUnicode(vowel);
  });
}
```

### 3. Resolving Conjuncts (Juktakkhor)

Bengali has hundreds of consonant conjuncts. In Bijoy, these are often typed using a link character (usually ''»'' or similar) between two consonants. We need to detect these patterns and replace them with the Unicode equivalent: Consonant 1 + Hasanta (্) + Consonant 2.

```typescript
function resolveConjuncts(text: string): string {
  // Example: Convert "K»L" (ক + ্ক + খ) to "কখ" internally, then to Unicode
  // The actual implementation relies on extensive regex patterns and map lookups

  let processed = text;
  for (const [bijoy, unicode] of Object.entries(conjunctMap)) {
    processed = processed.split(bijoy).join(unicode);
  }
  return processed;
}
```

## Building for the Modern Web

I chose TypeScript for this project to ensure type safety and developer experience. The library is compiled into both CommonJS (for legacy Node environments) and ES Modules (for modern bundlers like Vite, Webpack, and browser usage).

Because it has zero external dependencies and relies entirely on native string manipulation and regex, it''s incredibly fast and lightweight.

## Common Mistakes and How to Avoid Them

1. **Incorrect Order of Replacements:** If you replace single characters before replacing multi-character conjuncts, you will break the conjuncts. Always replace the longest matching patterns first.
2. **Ignoring Edge Cases:** Text copied from old PDFs often contains hidden whitespace, zero-width joiners, or inconsistent use of link characters. Robust normalization before conversion is essential.
3. **Assuming 1-to-1 Mapping:** Do not try to solve this with a simple `for` loop character replacement. The position swapping required for vowels makes regex and multi-pass parsing mandatory.

## Conclusion

Building Bijoy2Unicode was a deep dive into the fascinating, and sometimes frustrating, world of text encoding and typography. By bridging the gap between legacy systems and modern Unicode standards, tools like this help preserve and digitize vast amounts of Bengali literature and records.

If you are working with Bengali text in your JavaScript applications, check out the repository on GitHub and give it a try!

---
*Did this help? Share it on [Twitter/X](https://twitter.com/intent/tweet?text=Converting%20Bijoy%20%2F%20Sutonny%20MJ%20to%20Unicode%20Bengali%20in%20TypeScript&url=https://jehadurre.me/blog/converting-bijoy-sutonny-mj-to-unicode-bengali-in-typescript) or [connect with Jehad on LinkedIn](https://linkedin.com/in/jehadurre).*',
  '/blog/converting-bijoy-sutonny-mj-to-unicode-bengali-in-typescript-cover.jpg',
  'Project',
  ARRAY['typescript', 'javascript', 'unicode', 'bangla', 'parsing'],
  '2026-08-13 00:00:00+00',
  6,
  'How to Convert Bijoy / Sutonny MJ to Unicode Bengali with TypeScript',
  'Learn the architecture and logic behind Bijoy2Unicode, a TypeScript library for parsing and converting legacy Sutonny MJ Bangla text to Unicode.',
  true
);
