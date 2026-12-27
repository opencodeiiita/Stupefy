# Stupefy Brand Identity Submission — `SriRamkunamsetty`

A clean, geometric, vector-first visual identity for **Stupefy** — *"Write in Markdown. Publish beautifully."*

## Files Included

| File | Description |
| --- | --- |
| `logo-light.svg` | Logo mark only for light backgrounds (`64×64` viewBox) |
| `logo-dark.svg` | Logo mark only for dark backgrounds (`64×64` viewBox) |
| `wordmark-light.svg` | Logo mark + editable `"Stupefy"` wordmark for light backgrounds (`240×64` viewBox) |
| `wordmark-dark.svg` | Logo mark + editable `"Stupefy"` wordmark for dark backgrounds (`240×64` viewBox) |
| `favicon.svg` | Rounded-square dark badge favicon (`64×64` viewBox) |
| `favicon-32x32.png` | `32×32 px` PNG favicon export |
| `favicon-180x180.png` | `180×180 px` PNG Apple touch / app icon export |
| `social-preview.png` | `1280×640 px` GitHub Open Graph / social preview banner |
| `source.svg` | Layered, editable master vector source (`#layer-background`, `#layer-logo-badge`, `#layer-typography`, `#layer-badges`) |

## Design Concept & Thought Process

Stupefy is a modular, Markdown-first static site generator built in TypeScript and Node.js. Rather than borrowing literal magic/fantasy tropes (such as wands or characters from third-party franchises), the mark focuses on what Stupefy actually does: **turning structured source text into crisp, published websites**.

- **Twin Chevrons (`<` `>`):** Two symmetric, round-capped chevrons echo code/HTML brackets, Markdown structure, and the folds of an open page.
- **Central Four-Point Spark:** Centered cleanly between the chevrons, the geometric star represents the "stupefy" moment — when plain Markdown compiles into a polished static site.
- **Integer Grid Geometry:** All anchor points sit on a clean `64×64` coordinate grid with generous stroke weight (`6–6.5px`) so the mark stays crisp and instantly recognizable even down to `16px`.

## Color Palette

| Role | Light Background | Dark Background | Usage |
| --- | --- | --- | --- |
| **Primary Ink** | `#0F172A` | `#F8FAFC` | Left chevron, wordmark text |
| **Accent Indigo** | `#4F46E5` | `#818CF8` | Right chevron, highlight borders |
| **Spark Cyan** | `#06B6D4` | `#22D3EE` | Central four-point spark |
| **Canvas / Surface** | `#FFFFFF` / `#F8FAFC` | `#0F172A` | Background surfaces |
| **Secondary Text** | `#64748B` | `#CBD5E1` / `#94A3B8` | Taglines and muted labels |

## Typography

- **Primary Font:** `Inter`
- **Fallback Stack:** `system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`
- **Wordmark Weight:** `700` (Bold) / `800` (ExtraBold on hero banner), tracking `-0.03em` to `-0.04em`
- Wordmark text in `wordmark-*.svg` and `source.svg` is kept as real editable SVG `<text>` (not flattened outlines).

## Minimum Size & Clear Space

- **Minimum icon size:** `16 × 16 px` (use `favicon.svg` / `favicon-32x32.png` for browser tabs)
- **Minimum wordmark width:** `96 px`
- **Clear space:** Maintain padding of at least **25% of the logo mark width** (`16px` on a `64px` mark) on all four sides, free of competing text or graphics.

## Editable Source

All vector files (`*.svg`) are clean, hand-authored, layered SVGs with semantic `<g id="...">` groups and zero embedded rasters. Open `source.svg` directly in **Figma**, **Penpot**, **Inkscape**, or any SVG editor to adjust colors, gradients, typography, or layout.

## License & Originality

- **License:** MIT License (matching the Stupefy repository).
- **Originality:** 100% original geometric vector artwork created for Stupefy during OpenCode '26. Contains no third-party trademarks, characters, or franchise imagery.
