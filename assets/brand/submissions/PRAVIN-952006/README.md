# Stupefy Brand Identity — `@PRAVIN-952006`

Original geometric brand identity system for **Stupefy** — *"Write in Markdown. Publish beautifully."*

## Design Concept & Thought Process

Stupefy turns plain, structured Markdown files into crisp, published static sites through a modular TypeScript pipeline (`Markdown → Remark/Rehype → Nunjucks → Static Site`). I wanted the mark to express that exact transformation without falling back on generic document icons or any third-party fiction/wand imagery:

1. **Folded-Ribbon "S" (Input → Output Symmetry):** The primary mark is built from two bold, interlocking folded-page ribbons arranged with 180° rotational symmetry. The upper indigo ribbon represents structured Markdown input; the lower violet ribbon mirrors it as the compiled, published page. A subtle diagonal fold facet at the spine gives architectural depth while keeping the silhouette clean and flat-friendly.
2. **4-Point Precision Spark:** Nestled cleanly in the upper-right aperture of the "S", a crisp 4-point geometric amber spark captures the meaning of *Stupefy* — the moment plain text compiles into something unexpectedly polished and luminous.
3. **Engineered for `16px` Legibility:** Every path is constructed on a `512 × 512` coordinate grid with an optical ribbon thickness of `~76px` (`~2.4px` at `16px`) and a generous central negative-space channel. There are no thin hairlines or muddy details, so the "S" and spark stay unmistakably recognizable in `16px` browser tabs, terminal docs, and README badges.
4. **Palette Grounded in Stupefy's Ecosystem:** The Indigo (`#4F46E5` / `#6366F1`) and Violet (`#7C3AED` / `#8B5CF6`) pair naturally with TypeScript tooling and match the `#6366F1` accent already used in Stupefy's repository badges, contrasted by a warm Amber spark (`#F59E0B` / `#FBBF24`) and WCAG AAA Slate inks (`#0F172A` on light, `#F8FAFC` on dark).

## Editable Source File

- **Native editable master:** [`source.svg`](./source.svg)
  - Clean, layered **Inkscape-compatible SVG** (`inkscape:groupmode="layer"`) containing **5 named, toggleable vector layers**:
    - `01 Artboards`
    - `02 Logo Mark Light`
    - `03 Logo Mark Dark`
    - `04 Favicon & Scale Strip`
    - `05 Color Palette & Specs`
  - 100% pure vector `<path>`, `<rect>`, and `<text>` elements — zero embedded rasters and zero flattened blobs.

## Color Palette

### Light Theme

| Role | Name | Hex | Usage |
| --- | --- | --- | --- |
| Primary Ribbon (Start) | Indigo 600 | `#4F46E5` | Upper ribbon primary fill |
| Primary Ribbon (End) | Indigo 500 | `#6366F1` | Upper ribbon highlight |
| Secondary Ribbon (Start) | Violet 600 | `#7C3AED` | Lower ribbon primary fill |
| Secondary Ribbon (End) | Indigo 700 | `#4338CA` | Lower ribbon anchor |
| Fold Bevel | Indigo 900 | `#312E81` | Spine fold depth (`22%` opacity) |
| Spark Accent | Amber 500 → 400 | `#F59E0B` / `#FBBF24` | 4-point geometric spark |
| Wordmark Ink | Slate 900 | `#0F172A` | Primary wordmark & headings (`17.9:1` on `#FFFFFF`) |
| Surface | White / Slate 50 | `#FFFFFF` / `#F8FAFC` | Light backgrounds |

### Dark Theme

| Role | Name | Hex | Usage |
| --- | --- | --- | --- |
| Primary Ribbon (Start) | Indigo 400 | `#818CF8` | Upper ribbon lifted for dark surfaces |
| Primary Ribbon (End) | Indigo 500 | `#6366F1` | Upper ribbon gradient end |
| Secondary Ribbon (Start) | Violet 400 | `#A78BFA` | Lower ribbon lifted for dark surfaces |
| Secondary Ribbon (End) | Violet 600 | `#7C3AED` | Lower ribbon gradient end |
| Fold Bevel | Indigo 800 | `#3730A3` | Spine fold depth (`22%` opacity) |
| Spark Accent | Amber 300 → 500 | `#FCD34D` / `#F59E0B` | High-contrast dark-mode spark |
| Wordmark Ink | Slate 50 | `#F8FAFC` | Primary wordmark (`18.3:1` on `#0B0F1A`) |
| Surface | Deep Midnight | `#0B0F1A` | Dark UI & social preview canvas |

### Favicon Squircle Container

- Background gradient: `#1E1B4B` → `#312E81` → `#4F46E5`
- Foreground S-mark: `#FFFFFF` → `#E0E7FF` (top) and `#C7D2FE` → `#A5B4FC` (bottom) with `#FDE68A` → `#FBBF24` spark for maximum legibility on both light and dark browser chrome.

## Typography

| Role | Font Family | Weight | License |
| --- | --- | --- | --- |
| Wordmark & Display Headings | **Inter Display** (fallback: `Inter`, `DM Sans`, `system-ui`) | ExtraBold (`800`) | SIL Open Font License 1.1 (MIT-compatible) |
| Body & Documentation UI | **Inter** | Regular (`400`) / SemiBold (`600`) | SIL Open Font License 1.1 |
| Code & Pipeline Labels | **DejaVu Sans Mono** / `ui-monospace` | Regular (`400`) | Bitstream Vera / Public Domain |

## Minimum Size & Clear-Space Rules

- **Minimum Size:**
  - **Logo Mark (Icon Only):** `16 × 16 px` digital (`favicon.svg` / `favicon-32x32.png` recommended for browser tabs).
  - **Horizontal Wordmark:** `88 px` minimum width (`28 px` minimum height) so letterforms and tracking remain crisp.
- **Clear Space:** Maintain a minimum exclusion zone of **`0.25 ×` the logo mark height** on all four sides of the icon or wordmark. Do not stretch, rotate, apply drop shadows, or recolor the spark to low-contrast hues.

## File Inventory

| File | Dimensions / ViewBox | Purpose |
| --- | --- | --- |
| `logo-light.svg` | `512 × 512` | Icon mark for light backgrounds |
| `logo-dark.svg` | `512 × 512` | Icon mark for dark backgrounds |
| `wordmark-light.svg` | `960 × 300` | Icon + `Stupefy` wordmark for light backgrounds |
| `wordmark-dark.svg` | `960 × 300` | Icon + `Stupefy` wordmark for dark backgrounds |
| `favicon.svg` | `512 × 512` | Scalable browser tab icon in rounded squircle |
| `favicon-32x32.png` | `32 × 32 px` (RGBA) | Standard browser favicon PNG |
| `favicon-180x180.png` | `180 × 180 px` (RGBA) | Apple Touch / high-DPI app icon PNG |
| `social-preview.png` | `1280 × 640 px` | GitHub repository social preview banner |
| `source.svg` | `2400 × 1520` | Layered, editable Inkscape vector master |
| `README.md` | — | Brand specifications, color tokens, typography & rationale |

## License & Originality

All vector artwork, layouts, and exports in this folder are **100% original work** created specifically for **Stupefy** during OpenCode '26, with zero third-party franchise imagery or trademarks, and are released under the **MIT License** (matching the repository license).
