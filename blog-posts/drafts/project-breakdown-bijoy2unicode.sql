INSERT INTO blog_posts (
  slug,
  title,
  excerpt,
  content,
  category,
  tags,
  cover_image,
  published_at,
  updated_at,
  reading_time,
  seo_title,
  seo_description,
  is_published
) VALUES (
  'project-breakdown-bijoy2unicode',
  'Project Breakdown: Building a Bijoy to Unicode Converter',
  'A deep dive into the architecture, challenges, and lessons learned while building a tool to convert legacy Bijoy / Sutonny MJ Bangla text to Unicode in the browser and Node.js.',
  '# Project Breakdown: Building a Bijoy to Unicode Converter

Converting legacy Bangla text formats to modern Unicode standards is a surprisingly complex challenge. For years, the Bengali publishing industry relied on proprietary encodings like Bijoy and specific fonts like Sutonny MJ. While these tools were revolutionary in their time, they create significant interoperability issues on the modern web, where Unicode is the universal standard.

In this project breakdown, I''ll walk through the architecture, technical decisions, and challenges I faced while building **Bijoy2Unicode**—a fast, reliable tool to convert legacy Bijoy / Sutonny MJ Bangla text and Word documents to Unicode Bengali, designed to run both in the browser and on Node.js.

## What You''ll Learn
- The historical context of Bangla encoding and why conversion is necessary.
- How to structure a text parsing and replacement engine in TypeScript.
- Strategies for handling complex linguistic rules and contextual character replacements.
- Lessons learned in optimizing string manipulation for performance.

## The Problem: Legacy Encoding vs. Unicode

Before Unicode became ubiquitous, typing in Bengali required specialized software that mapped English keyboard strokes to Bengali glyphs using custom fonts. Bijoy, created by Mustafa Jabbar, became the de facto standard. It used an ASCII-based encoding where specific ASCII characters rendered as Bengali letters when a compatible font (like Sutonny MJ) was applied.

However, if you copy Bijoy text and paste it somewhere without that specific font, it reverts to gibberish (e.g., `Avwg evsjvq Mvb MvB`). To make this text search-friendly, accessible, and compatible with modern systems, it must be converted to standard Unicode Bengali.

This isn''t a simple one-to-one character mapping. Bengali script has complex rules involving conjuncts (juktakkhor), pre-base vowels (like the *e-kar* which is typed before the consonant but pronounced after), and post-base modifiers.

## Architecting the Conversion Engine

To tackle this, I needed an engine that could intelligently parse the legacy text and apply a series of mapping rules. The core requirement was that it needed to be universally usable—meaning it had to run smoothly in a browser (for immediate user-facing tools) and in a Node.js environment (for bulk document processing).

I chose TypeScript for this project to ensure type safety, especially when dealing with large mapping dictionaries and complex rule sets.

### 1. The Mapping Dictionaries

The first step was creating robust dictionaries mapping the ASCII Bijoy characters to their Unicode equivalents.

```typescript
// Example of a mapping dictionary for basic consonants
const consonantMap: Record<string, string> = {
  ''K'': ''ক'',
  ''L'': ''খ'',
  ''M'': ''গ'',
  ''N'': ''ঘ'',
  ''O'': ''ঙ'',
  // ... and so on
};

const vowelMap: Record<string, string> = {
  ''A'': ''অ'',
  ''Av'': ''আ'',
  ''B'': ''ই'',
  // ...
};
```

These dictionaries serve as the foundation, but simply replacing characters in a loop isn''t enough due to the contextual nature of Bengali script.

### 2. The Parsing Logic

The real complexity lies in the parsing logic. Bijoy typing relies on a specific sequence of keystrokes. For example, to type "কি" (ki), you type the *i-kar* (f) first, then the consonant "ক" (K). But in Unicode, the logical order is consonant first, then vowel: "ক" + "ি".

The conversion engine must recognize these out-of-order sequences and rearrange them.

```typescript
function reorderPreBaseVowels(text: string): string {
  // Regex to match a pre-base vowel (like i-kar or e-kar) followed by a consonant cluster
  // In Bijoy, ''f'' is i-kar, ''c'' is e-kar
  const preBaseRegex = /([fc])([K-VZ]+)/g;

  return text.replace(preBaseRegex, (match, vowel, consonant) => {
    // Swap the order for Unicode logical structure
    return consonant + vowel;
  });
}
```

This is a simplified example, but it illustrates the core concept. The actual implementation uses a series of regular expressions and string replacements applied in a very specific order to ensure that rules don''t conflict with each other.

## Handling Complex Conjuncts

Bengali has hundreds of conjunct characters (two or more consonants joined together). In Bijoy, these are often typed using a link character (usually the `g` key, which represents a *hasanta* or *virama*).

For example, to type "ক্ষ" (ksha), you type `K` (ক), then `g` (link), then `N` (ষ). The conversion engine needs to detect this sequence and map it to the correct Unicode sequence: `ক` + `্` (virama) + `ষ`.

This requires multi-pass parsing. First, we identify and standardize the link characters, then we map the surrounding consonants, and finally, we ensure the Unicode virama is correctly placed.

## Performance Optimization

When converting large Word documents, performance becomes a critical factor. Initial versions of the script used numerous chained `.replace()` calls, which caused significant slowdowns on large strings.

To optimize, I implemented a combination of strategies:

1.  **Regex Compilation**: Pre-compiling regular expressions instead of creating them on the fly.
2.  **Chunking**: Processing large documents in smaller chunks to avoid blocking the main thread, especially important for the browser implementation.
3.  **Dictionary Lookups vs. Regex**: Using direct dictionary lookups for simple character replacements and saving the heavy regex operations only for the complex reordering tasks.

```typescript
// Optimized replacement using a single pass for basic characters
function convertBasicCharacters(text: string): string {
  return text.split('''').map(char => {
    return basicMap[char] || char; // Fast dictionary lookup
  }).join('''');
}
```

## Cross-Environment Compatibility

Ensuring the library worked seamlessly in both the browser and Node.js was a priority. I structured the project to export the core conversion logic as pure functions.

For the Node.js implementation, I added utility functions specifically for reading and parsing `.docx` files, extracting the raw text XML, running the conversion, and rebuilding the document. This allows users to batch-convert entire archives of legacy documents effortlessly.

## Common Mistakes and How to Avoid Them

While building this tool, I encountered a few pitfalls that are worth noting for anyone working on text parsing or legacy encoding systems:

1.  **Ignoring Execution Order**: The order in which replacement rules are applied is paramount. If you replace a basic consonant before you resolve a conjunct that contains that consonant, the conjunct rule will fail to match. Always process complex multi-character rules *before* single-character fallbacks.
2.  **Over-relying on Regex**: While powerful, regular expressions can be slow and hard to debug. Where possible, use direct string manipulation or dictionary lookups for simple, static mappings.
3.  **Failing to Handle Edge Cases**: Legacy text often contains typos or non-standard sequences that users found "worked" visually in the old font but break logical parsing. Building in robust fallbacks and error handling is essential to prevent the engine from crashing on malformed input.

## Conclusion

Building **Bijoy2Unicode** was an exercise in understanding linguistic structures and translating them into efficient code. It reinforced the importance of standardizing data formats and the ongoing need for tools that bridge the gap between legacy systems and the modern web. By structuring the logic carefully and prioritizing performance, I was able to create a reliable utility that solves a very real problem for the Bengali-speaking community.

Have you tackled legacy encoding challenges in your projects?

---
*Did this help? Share it on [Twitter/X](https://twitter.com/intent/tweet?text=Project%20Breakdown%3A%20Building%20a%20Bijoy%20to%20Unicode%20Converter&url=https://jehadurre.me/blog/project-breakdown-bijoy2unicode) or [connect with Jehad on LinkedIn](https://linkedin.com/in/jehadurre).*',
  'Project',
  '{"react", "typescript", "bangla", "unicode", "bijoy", "parsing"}',
  '/blog/project-breakdown-bijoy2unicode-cover.jpg',
  '2026-08-12',
  '2026-08-12',
  4,
  'Building a Bijoy to Unicode Bangla Converter in JavaScript',
  'A deep dive into the architecture, challenges, and lessons learned while building a tool to convert legacy Bijoy Bangla text to Unicode.',
  true
);
