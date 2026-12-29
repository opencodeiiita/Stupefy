# Stupefy — Visual Identity & Brand Guidelines

**Project:** [Stupefy](https://github.com/opencodeiiita/Stupefy) — *"Write in Markdown. Publish beautifully."*  
**Author:** `@riddhilahoti-12`  
**Editable Source:** [`source.svg`](./source.svg)  
**License:** MIT (matching the [Stupefy License](../../../../LICENSE))

---

## 1. Design Introduction

Stupefy is a modular, Markdown-first static site generator built with TypeScript and Node.js. This visual identity is crafted around **editorial precision, modular architecture, and typographic clarity**—reflecting how Stupefy transforms plain Markdown into structured, polished static websites.

### Visual Previews

| Light Mark | Dark Mark | Favicon |
| :---: | :---: | :---: |
| ![Stupefy Logo Light](./logo-light.svg) | ![Stupefy Logo Dark](./logo-dark.svg) | ![Stupefy Favicon](./favicon.svg) |

| Light Wordmark | Dark Wordmark |
| :---: | :---: |
| ![Stupefy Wordmark Light](./wordmark-light.svg) | ![Stupefy Wordmark Dark](./wordmark-dark.svg) |

![Stupefy Social Preview](./social-preview.png)

---

## 2. Design Thought Process & Symbolism

Rather than relying on fantasy tropes (wands, lightning bolts, stars), folded-S ribbons, or generic code brackets (`</>`), the Stupefy mark—**The Luminous Arch & Split-Facet Ink Nib**—unites three intentional geometric forms:

1. **The Editorial Arch (`270°` open ring):** Frames the mark like an architectural dome or compiler lens, representing Stupefy's modular Markdown-first structure.
2. **The Downward Split-Facet Ink Nib:** Two beveled indigo blades separated by a crisp central **ink slit** point straight down through the arch's opening—evoking both a classic **fountain pen nib** (*"Write in Markdown"*) and a **Markdown `↓` publish plummet** (*"Publish beautifully"*).
3. **Three Radiating Shine Dashes:** Three symmetric slant dashes (`±32°`) in Warm Amber (`#D97706`) above the Navy Blue arch give the silhouette a subtle **lightbulb / spark-of-clarity** presence—capturing the essence of *"Stupefy"* (astonish with clarity) without resorting to cliché stars.

### Geometry & Proportions

- **Artboard:** `64 × 64` units.
- **Editorial Arch:** Outer radius `18.5`, inner radius `11` (`7.5`-unit stroke thickness), centered at `(32, 35)`.
- **Split-Facet Ink Nib:** Spans `x: 21.8..42.2`, `y: 35.8..59` with a `2.4`-unit central ink slit (`x: 30.8..33.2`).
- **Shine Dashes:** `4 × 7.5` rounded pill dashes (`rx=2`) at `0°` and `±32°` above the arch (`y: 5..12.5`).
- **Small-Size Legibility:** At `16 × 16 px`, the `4`-unit shine dashes scale to `1 px` and the `7.5`-unit arch stroke scales to `1.9 px`, keeping every form distinct and balanced.

---

## 3. Color Palette

The identity uses a crisp, high-contrast **White, Navy Blue, Cyan, Warm Amber, and Black** palette—balancing editorial authority with modern developer clarity.

### Light Background Palette (Primary)

| Role | Name | HEX | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Ink (Writing)** | Ink Black | `#09090B` | Primary body copy, headings, tagline base |
| **Structural Brand (Wordmark & Arch)** | Deep Navy | `#0F294A` | `"Stupefy"` wordmark, editorial arch, favicon border |
| **Brand Accent (Ink Nib)** | Editorial Cyan | `#0891B2` | Split-facet ink nib, primary accents |
| **Illumination Accent** | Warm Amber | `#D97706` | Three radiating shine dashes, highlight accents |
| **Muted Text** | Slate 600 | `#475569` | Secondary captions and metadata |
| **Surface** | Pure White | `#FFFFFF` | Primary light background, favicon tile, social preview |
| **Subtle Surface** | Ice Tint | `#F8FAFC` | Cards and secondary light containers |
| **Border** | Slate 200 | `#E2E8F0` | Dividers and hairlines |

### Dark Background Palette

| Role | Name | HEX | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Ink** | Pure White | `#FFFFFF` | Editorial arch, `"Stupefy"` wordmark, dark-mode headings |
| **Brand Accent (Ink Nib)** | Bright Cyan | `#22D3EE` | Split-facet ink nib, dark-mode accents |
| **Illumination Accent** | Bright Amber | `#FBBF24` | Three radiating shine dashes on dark surfaces |
| **Muted Text** | Slate 400 | `#94A3B8` | Secondary captions |
| **Surface** | Midnight Navy | `#0A1628` | Primary dark background |
| **Subtle Surface** | Deep Slate | `#0F294A` | Cards and dark containers |
| **Border** | Navy Border | `#1E3A5F` | Dividers and card borders |

---

## 4. Typography

- **Primary Wordmark Typeface:** `Rockwell` Bold (`700`, tracking `-0.02em`) — architectural slab-serif
- **Wordmark Fallback Stack:** `'Rockwell Nova', 'Roboto Slab', Georgia, serif`
- **Editorial Italic Accent:** `Georgia` Bold Italic (used for *"Publish beautifully."*)
- **UI & Body Sans-Serif:** `'Segoe UI Variable', 'Segoe UI', system-ui, -apple-system, sans-serif`
- **Monospace (Code / CLI Examples):** `'Cascadia Code', 'Consolas', monospace`

---

## 5. Minimum Sizes & Clear Space

### Minimum Recommended Sizes

| Asset | Minimum Digital Size | Notes |
| :--- | :--- | :--- |
| **Standalone Mark** (`logo-*.svg`) | `16 × 16 px` | Tested for favicon and toolbar legibility |
| **Wordmark Lockup** (`wordmark-*.svg`) | `120 × 34 px` | Keeps `"Stupefy"` crisp and readable |
| **Favicon** (`favicon.svg`) | `16 × 16 px` | Uses `#0F172A` adaptive badge for tab contrast |

### Clear-Space Rule

Maintain a minimum clear space equal to **`0.5×` the width of the left spine** (`7` units on the `64 × 64` grid, or `~15%` of the mark's width) on all four sides of the standalone mark and wordmark lockup. Do not place text, borders, or other graphics inside this exclusion zone.

---

## 6. Usage Guidelines

### Light & Dark Backgrounds

- Use `logo-light.svg` and `wordmark-light.svg` on light surfaces (`#FFFFFF`, `#F8FAFC`, or light gray `#F1F5F9`).
- Use `logo-dark.svg` and `wordmark-dark.svg` on dark surfaces (`#0B0F19`, `#0F172A`, `#111827`).
- Never place the dark-ink logo on a dark surface or the light-ink logo on a light surface.
- Do not stretch, rotate, add drop shadows, apply gradients, or recolor individual modules outside the defined palette.

### Favicon & Social Preview

- **Favicon (`favicon.svg`, `favicon-32x32.png`, `favicon-180x180.png`):** Features a `#FFFFFF` white rounded-square container (`rx="14"`) with a crisp `#0F294A` Navy Blue border housing the light-mode mark at `75%` scale so it remains high-contrast across both light and dark browser themes.
- **Social Preview (`social-preview.png`):** `1280 × 640 px` Open Graph / GitHub repository banner on a clean `#FFFFFF` white canvas with Navy Blue (`#0F294A`), Cyan (`#0891B2`), and Black (`#09090B`) typography and a Markdown-to-HTML visual card.

---

## 7. File Inventory & Editable Source

| File | Purpose | Dimensions / ViewBox |
| :--- | :--- | :--- |
| `logo-light.svg` | Standalone mark for light backgrounds | `64 × 64` |
| `logo-dark.svg` | Standalone mark for dark backgrounds | `64 × 64` |
| `wordmark-light.svg` | Mark + `"Stupefy"` wordmark (light) | `248 × 64` |
| `wordmark-dark.svg` | Mark + `"Stupefy"` wordmark (dark) | `248 × 64` |
| `favicon.svg` | Adaptive vector browser tab icon | `64 × 64` |
| `favicon-32x32.png` | Standard PNG favicon | `32 × 32 px` |
| `favicon-180x180.png` | Apple Touch / high-DPI PNG icon | `180 × 180 px` |
| `social-preview.png` | GitHub / Open Graph social banner | `1280 × 640 px` |
| `source.svg` | Layered, editable native vector master | `960 × 640` |
| `README.md` | Brand guidelines and design rationale | — |

The master editable file [`source.svg`](./source.svg) is organized into named SVG `<g>` layers (`layer-artboards`, `layer-construction-guides`, `layer-marks`, `layer-wordmarks`, `layer-specimens`) with editable vector paths, primitives, and live `<text>` nodes—no rasterized or flattened wrappers.
