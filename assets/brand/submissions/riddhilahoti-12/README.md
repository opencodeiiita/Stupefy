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

Rather than relying on fantasy tropes (wands, lightning bolts, stars), folded-S ribbons, or generic code brackets (`</>`), the Stupefy mark—**The Editorial Aperture & Nib**—combines two precise geometric forms representing Stupefy's core workflow:

1. **The Editorial Aperture (`270°` open ring):** Represents the modular compiler frame and focused reading canvas—a clean, structured vessel that holds your Markdown content without visual noise.
2. **The Ink-Nib / Publish Cursor (Indigo faceted wedge):** Emerges forward from the aperture's opening, simultaneously evoking a classic **calligraphic ink nib** (*"Write in Markdown"*) and a **kinetic CLI/build arrow** (*"Publish beautifully"*).

### Geometry & Proportions

- **Artboard:** `64 × 64` units.
- **Aperture Ring:** Outer radius `21`, inner radius `12` (`9`-unit stroke thickness), optically centered at `(29, 32)` to balance the rightward momentum of the nib.
- **Ink-Nib Wedge:** Spans `x: 32..55`, `y: 21.5..42.5` with a crisp `5.5`-unit inner notch, separated from the ring by a clear negative-space channel.
- **Small-Size Legibility:** At `16 × 16 px`, the `9`-unit ring stroke scales to `2.25 px` and the nib spans `5.75 × 5.25 px`, keeping both forms razor-sharp and unmistakable.

---

## 3. Color Palette

The identity uses a restrained two-tone system—deep ink for structure and editorial indigo for the published accent—ensuring high WCAG contrast on both light and dark surfaces.

### Light Background Palette

| Role | Name | HEX | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Ink** | Deep Slate | `#0F172A` | Logo spine, heading bar, wordmark text |
| **Brand Accent** | Editorial Indigo | `#4F46E5` | Publish quadrant, primary interactive accents |
| **Muted Text** | Slate 600 | `#475569` | Taglines, secondary captions |
| **Surface** | Pure Paper | `#FFFFFF` | Primary light background |
| **Subtle Surface** | Alabaster | `#F8FAFC` | Cards, secondary light containers |
| **Border** | Slate 200 | `#E2E8F0` | Dividers and hairlines |

### Dark Background Palette

| Role | Name | HEX | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Ink** | Crisp Ivory | `#F8FAFC` | Logo spine, heading bar, wordmark text |
| **Brand Accent** | Luminous Indigo | `#818CF8` | Publish quadrant, primary interactive accents |
| **Muted Text** | Slate 400 | `#94A3B8` | Taglines, secondary captions |
| **Surface** | Deep Obsidian | `#0B0F19` | Primary dark background |
| **Subtle Surface** | Charcoal | `#111827` | Cards, code blocks, social preview panels |
| **Border** | Slate 800 | `#1E293B` | Dividers and card borders |

---

## 4. Typography

- **Primary Wordmark Typeface:** `Inter` (Bold `700`, tracking `-0.025em`)
- **System Fallback Stack:** `'Segoe UI Variable', 'Segoe UI', system-ui, -apple-system, sans-serif`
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

- **Favicon (`favicon.svg`, `favicon-32x32.png`, `favicon-180x180.png`):** Features a `#0F172A` rounded-square container (`rx="14"`) housing the dark-mode mark at `75%` scale so it remains high-contrast across both light and dark browser themes and Apple Touch icons.
- **Social Preview (`social-preview.png`):** `1280 × 640 px` Open Graph / GitHub repository banner pairing the wordmark and tagline with a Markdown-to-HTML visual card.

---

## 7. File Inventory & Editable Source

| File | Purpose | Dimensions / ViewBox |
| :--- | :--- | :--- |
| `logo-light.svg` | Standalone mark for light backgrounds | `64 × 64` |
| `logo-dark.svg` | Standalone mark for dark backgrounds | `64 × 64` |
| `wordmark-light.svg` | Mark + `"Stupefy"` wordmark (light) | `228 × 64` |
| `wordmark-dark.svg` | Mark + `"Stupefy"` wordmark (dark) | `228 × 64` |
| `favicon.svg` | Adaptive vector browser tab icon | `64 × 64` |
| `favicon-32x32.png` | Standard PNG favicon | `32 × 32 px` |
| `favicon-180x180.png` | Apple Touch / high-DPI PNG icon | `180 × 180 px` |
| `social-preview.png` | GitHub / Open Graph social banner | `1280 × 640 px` |
| `source.svg` | Layered, editable native vector master | `960 × 640` |
| `README.md` | Brand guidelines and design rationale | — |

The master editable file [`source.svg`](./source.svg) is organized into named SVG `<g>` layers (`layer-artboards`, `layer-construction-guides`, `layer-marks`, `layer-wordmarks`, `layer-specimens`) with editable vector paths, primitives, and live `<text>` nodes—no rasterized or flattened wrappers.
