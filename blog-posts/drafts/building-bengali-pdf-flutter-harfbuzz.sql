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
  is_published,
  views
) VALUES (
  'building-bengali-pdf-flutter-harfbuzz',
  'Project Breakdown: Native Bengali PDF Generation in Flutter',
  'Deep dive into bengali_pdf - a Flutter package using HarfBuzz and Dart to correctly shape and render searchable Bengali text in PDFs across native platforms.',
  '# Project Breakdown: Native Bengali PDF Generation in Flutter

One of the most persistent challenges in cross-platform development is proper text rendering for complex scripts. While Flutter handles Bengali UI text beautifully on most platforms, generating a PDF document with correctly shaped Bengali text—complete with conjuncts and modifiers—is an entirely different beast.

In this deep dive, I''ll walk through the architecture and decisions behind `bengali_pdf`, a package I built to provide HarfBuzz-shaped, searchable Bengali PDF text for Flutter native platforms.

## What You''ll Learn
- The problem with standard PDF generation for Indic scripts
- Why integrating HarfBuzz was the only viable solution
- How I bridged C++ (HarfBuzz) with Dart using FFI

## The Text Shaping Problem in PDFs

If you''ve ever tried to generate a PDF containing Bengali text using standard libraries, you likely encountered the "broken text" issue. Characters like `ক্র` or `স্থ` render as distinct, unconnected glyphs instead of their proper conjunct forms.

This happens because most lightweight PDF libraries lack a complex text shaping engine. They simply map unicode values to glyphs sequentially. Bengali, like many Indic scripts, requires contextual shaping—a character''s appearance depends on the characters around it.

```dart
// The naive approach that fails for Bengali:
final pdf = Document();
pdf.addPage(
  Page(
    build: (Context context) {
      // This will look broken in the resulting PDF!
      return Text(''প্রোগ্রামিং'', style: TextStyle(font: myFont));
    },
  ),
);
```

To fix this, we need an engine capable of reading the font''s OpenType tables and determining the correct glyph sequence and positioning.

## Enter HarfBuzz

HarfBuzz is the industry-standard text shaping engine used by Chrome, Firefox, Android, and Flutter itself. If HarfBuzz can shape text for the screen, it can shape it for a PDF.

The challenge? HarfBuzz is a C++ library. Standard Flutter PDF packages run entirely in Dart. To bridge this gap, I needed to bring HarfBuzz into the Dart environment for PDF generation.

## The Architecture of bengali_pdf

The core idea behind `bengali_pdf` is to intercept the text *before* it hits the PDF document, shape it using HarfBuzz, and then inject the exact, pre-calculated glyphs and positions into the PDF stream.

Here is the breakdown of the stack:

1. **Native Layer (C++/CMake):** This layer houses the HarfBuzz library. It exposes a clean C API that accepts a string of text and font data, returning an array of glyph IDs and their exact X/Y positions.
2. **Dart FFI Binding:** Using Dart''s Foreign Function Interface (FFI), I created bindings to communicate with the C++ layer.
3. **Dart PDF Integration:** This is where the magic happens. I built a custom widget/text element that takes the shaped glyph data from the FFI layer and constructs the low-level PDF dictionary entries to render them precisely.

```dart
// Conceptual snippet of how the Dart side interacts with the shaping engine
Future<List<ShapedGlyph>> shapeBengaliText(String text, Uint8List fontData) async {
  // 1. Allocate memory for text and font in the native heap
  final textPointer = text.toNativeUtf8();

  // 2. Call the C++ HarfBuzz wrapper via FFI
  final resultPointer = bindings.shape_text(textPointer, ...);

  // 3. Parse the results back into Dart objects
  final glyphs = parseGlyphData(resultPointer);

  // 4. Free native memory
  calloc.free(textPointer);

  return glyphs;
}
```

## Making the Text Searchable

Rendering the correct glyphs is only half the battle. A major requirement was that the resulting PDF text must be searchable and selectable.

When you draw custom glyphs to a PDF page, the PDF viewer loses the semantic meaning of those shapes. To maintain searchability, `bengali_pdf` uses a technique called a ToUnicode CMap.

A CMap (Character Map) is embedded in the PDF and tells the PDF viewer: "Glyph ID 45 maps back to the Unicode characters for ''ক্'' and ''র''". By meticulously generating this mapping based on the HarfBuzz output, the PDF viewer can reconstruct the original Bengali text when a user copies it or searches within the document.

## Common Mistakes and How to Avoid Them

Working with native code and complex text layouts introduced several hurdles:

1. **Memory Leaks in FFI:** When moving strings and byte arrays between Dart and C++, you are responsible for memory management. Failing to free a pointer created via `calloc` in Dart will rapidly consume memory during large PDF generation. Always use `try/finally` blocks to ensure cleanup.
2. **Font Subsetting:** Embedding an entire Bengali font (which can be megabytes in size) into a PDF bloats the file. `bengali_pdf` has to carefully track which glyphs are actually used and strip out the unused ones before embedding the font.
3. **Platform Build Variations:** Compiling HarfBuzz via CMake for Android, iOS, macOS, and Windows requires meticulous configuration. Small discrepancies in CMakeLists.txt can lead to obscure runtime crashes on specific platforms.

## Conclusion

Building `bengali_pdf` was a deep dive into the fascinating, complex world of typography and cross-platform native integration. By combining the power of HarfBuzz with Dart FFI, it solves a critical accessibility and localization issue for Flutter developers targeting Bengali-speaking users.

Have you tackled complex text shaping or FFI in your projects? Let me know your approach!

---
*Did this help? Share it on [Twitter/X](https://twitter.com/intent/tweet?text=Project%20Breakdown%3A%20Native%20Bengali%20PDF%20Generation%20in%20Flutter&url=https://jehadurre.me/blog/building-bengali-pdf-flutter-harfbuzz) or [connect with Jehad on LinkedIn](https://linkedin.com/in/jehadurre).*',
  'Project',
  '{"flutter", "dart", "pdf", "harfbuzz", "c++", "bengali"}',
  '/blog/building-bengali-pdf-flutter-harfbuzz-cover.jpg',
  '2026-08-02',
  '2026-08-02',
  5,
  'Building Native Bengali PDF Support in Flutter with HarfBuzz',
  'How I built bengali_pdf to solve complex text shaping for Bengali in Flutter PDFs, utilizing HarfBuzz, C++, and Dart for native platform support.',
  true,
  0
);
