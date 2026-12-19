# Stupefy Brand Identity — Submission by `@PVithesh`

Original visual identity system and brand kit for **Stupefy**, a modular Markdown static site generator.

## Editable Source File

* **Master Layered Source:** [`source.svg`](./source.svg)
* Built natively as clean, hand-authored vector geometry on a `32×32` integer coordinate grid with named Inkscape-compatible layers (`01-Backgrounds`, `02-Light-Mode-Assets`, `03-Dark-Mode-Assets`, `04-Favicons-and-Scale`, `05-Color-Palette`), unflattened paths, and zero embedded raster images.

---

## Asset Inventory

| File | Dimensions / ViewBox | Format | Usage |
| :--- | :--- | :--- | :--- |
| `logo-light.svg` | `256×256` (`0 0 32 32`) | SVG | Standalone logomark for light surfaces (`#FFFFFF` / `#F8FAFC`) |
| `logo-dark.svg` | `256×256` (`0 0 32 32`) | SVG | Standalone logomark for dark surfaces (`#0B1120` / `#0F172A`) |
| `wordmark-light.svg` | `424×112` (`0 0 212 56`) | SVG | Primary horizontal lockup (mark + wordmark) for light backgrounds |
| `wordmark-dark.svg` | `424×112` (`0 0 212 56`) | SVG | Primary horizontal lockup (mark + wordmark) for dark backgrounds |
| `favicon.svg` | `32×32` (`0 0 32 32`) | SVG | Scalable browser tab icon with rounded dark badge (`rx="7"`) |
| `favicon-32x32.png` | `32×32 px` | PNG | Standard raster browser favicon |
| `favicon-180x180.png` | `180×180 px` | PNG | Full-bleed Apple Touch Icon / mobile home screen icon |
| `social-preview.png` | `1280×640 px` | PNG | GitHub repository Open Graph social preview banner |
| `source.svg` | `1200×760` (`0 0 1200 760`) | SVG | Layered master editable vector sheet (Inkscape / Figma / Penpot ready) |
| `README.md` | — | Markdown | Brand specifications, color system, typography, spacing rules & rationale |

---

## Design Thought Process

1. **Architecture-First Metaphor (`markdown` → `core` → `cli`):**
   Stupefy transforms plain Markdown files through validated configuration schemas into deterministic static HTML. Instead of relying on third-party fantasy tropes or generic lightning icons, the mark represents Stupefy's actual three-stage build pipeline as three interlocking, chamfered geometric modules arranged to form a crisp **"S"** monogram.
2. **180° Rotational Symmetry & Structural Balance:**
   The top module (`#module-markdown`) and bottom module (`#module-output`) are rotationally symmetric anchors framing the diagonal core connector (`#module-core`). The 45° chamfered corners give the mark a distinct, engineered silhouette that reads like a precision developer tool rather than a generic ribbon.
3. **Engineered for 16px Legibility:**
   Every coordinate sits on an integer `32×32` grid with `6px` stroke thickness and `2px` negative-space channels between modules. When scaled down by 50% to `16×16 px`, each module remains `3px` thick with `1px` separation—preventing sub-pixel anti-aliasing blur in browser tabs and file trees.
4. **Adaptive Light & Dark Contrast:**
   Rather than using a single mid-tone palette that compromises legibility on one theme, the system pairs deep slate/cobalt/teal tones on light surfaces with crisp off-white, luminous sky-blue, and mint-teal tones on dark surfaces.

---

## Color System

### Light Mode Palette (for `#FFFFFF` / `#F8FAFC` surfaces)

| Token | Role | Hex | RGB | Contrast vs. `#FFFFFF` |
| :--- | :--- | :--- | :--- | :--- |
| `ink-light` | Top module & wordmark text | `#0F172A` | `rgb(15, 23, 42)` | `17.9 : 1` (WCAG AAA) |
| `primary-light` | Core pipeline module | `#2563EB` | `rgb(37, 99, 235)` | `5.17 : 1` (WCAG AA) |
| `accent-light` | Output pipeline module | `#0F766E` | `rgb(15, 118, 110)` | `5.47 : 1` (WCAG AA) |

### Dark Mode Palette (for `#0B1120` / `#0F172A` surfaces)

| Token | Role | Hex | RGB | Contrast vs. `#0B1120` |
| :--- | :--- | :--- | :--- | :--- |
| `ink-dark` | Top module & wordmark text | `#F8FAFC` | `rgb(248, 250, 252)` | `18.1 : 1` (WCAG AAA) |
| `primary-dark` | Core pipeline module | `#60A5FA` | `rgb(96, 165, 250)` | `8.21 : 1` (WCAG AAA) |
| `accent-dark` | Output pipeline module | `#2DD4BF` | `rgb(45, 212, 191)` | `10.9 : 1` (WCAG AAA) |

---

## Typography

All typefaces used in the wordmark lockups and social preview are open-source under the **SIL Open Font License (OFL 1.1)**, fully compatible with MIT-licensed repositories:

* **Wordmark Display:** **Space Grotesk** — Bold (`700`), letter-spacing `-0.8px` (fallback stack: `'Segoe UI', 'Inter', system-ui, sans-serif`). Geometric terminals echo the 45° chamfers of the logomark.
* **UI & Documentation Body:** **Inter** — Regular (`400`), Medium (`500`), SemiBold (`600`).
* **Code, CLI & Architecture Labels:** **JetBrains Mono** — Medium (`500`).

---

## Minimum Size & Clear-Space Rules

* **Minimum Standalone Mark Size:** `16×16 px` (`1rem`) for digital icons/favicons; `5mm` for print.
* **Minimum Wordmark Lockup Size:** `24 px` height (`91 px` proportional width) so both the 3-tier mark and `"Stupefy"` letterforms remain legible.
* **Clear-Space Rule (`0.25x`):** Let `x` equal the width of the logomark (`32` grid units). Maintain an unobstructed clear-space margin of at least **`0.25x`** (`8` grid units / `25%` of mark width) on all four sides of the standalone mark or horizontal lockup.
* **Usage Guardrails:**
  * Always pair `*-light.svg` assets with light backgrounds (`luminance > 60%`) and `*-dark.svg` assets with dark backgrounds (`luminance < 25%`).
  * Do not stretch, rotate, apply drop shadows, recolor individual modules outside the approved palette, or rearrange the three pipeline tiers.

---

## License & Originality

All artwork, SVG source files, and documentation in this directory were created originally for **Stupefy** by **Pottabathini Vithesh (`@PVithesh`)** and are released under the **MIT License** in alignment with `opencodeiiita/Stupefy`. No third-party trademarks, characters, or proprietary assets were used.
