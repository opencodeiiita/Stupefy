# Stupefy Brand Identity Submission (`s4meer-dev`)

Original, layered vector visual identity created for **Stupefy** — a Markdown-first static site generator ("Write in Markdown. Publish beautifully.").

## Design Source & License

- **Figma Project (Public View / Inspect):** [Stupefy — Visual Identity & Brand System](https://www.figma.com/design/J84Npc88IzZDdZ3kPHZH7X)
- **Editable Local Vector Source:** [`source.svg`](./source.svg) (layered Inkscape-compatible SVG using `inkscape:groupmode="layer"`, gradients, and clip paths — zero embedded raster `<image>` nodes or flattened blobs)
- **License:** MIT (100% original geometry and typography pairing; no third-party franchise imagery, characters, or trademarks used)

## Deliverable Inventory

| File | Purpose | Format / Dimensions |
| :--- | :--- | :--- |
| [`logo-light.svg`](./logo-light.svg) | Standalone dimensional emblem for light backgrounds | Layered SVG (`512×512`) |
| [`logo-dark.svg`](./logo-dark.svg) | Standalone dimensional emblem for dark backgrounds | Layered SVG (`512×512`) |
| [`wordmark-light.svg`](./wordmark-light.svg) | Emblem + `"Stupefy"` display lockup for light surfaces | Layered SVG (`920×272`) |
| [`wordmark-dark.svg`](./wordmark-dark.svg) | Emblem + `"Stupefy"` display lockup for dark surfaces | Layered SVG (`920×272`) |
| [`favicon.svg`](./favicon.svg) | High-contrast small-scale emblem tuned down to `16px` | Layered SVG (`512×512`) |
| [`favicon-32x32.png`](./favicon-32x32.png) | Browser tab PNG favicon | Transparent RGBA PNG (`32×32`) |
| [`favicon-180x180.png`](./favicon-180x180.png) | Apple touch / high-DPI app icon | Transparent RGBA PNG (`180×180`) |
| [`social-preview.png`](./social-preview.png) | GitHub OpenGraph repository preview banner | PNG (`1280×640`) |
| [`source.svg`](./source.svg) | Combined multi-artboard editable vector master | Layered SVG (`1200×1080`) |

## Thought Process Behind the Design

1. **Moving away from flat monograms:** Rather than leaning on a stylized `"S"` or a flat wireframe icon, I looked at classic developer tool marks like Jekyll's flask, VLC's cone, and Inkscape's sculpted peak—each one uses a physical, dimensional object with clear light, shadow, and specular depth.
2. **Connecting the name to the product:** "Stupefy" carries a sense of sudden, vivid spellcraft, while the tool itself turns plain Markdown prose into polished static HTML. Combining an **octagonal faceted inkwell** with a **chiseled gold fountain-pen nib** captures both sides directly without borrowing any copyrighted iconography.
3. **Dimensional lighting & material contrast:**
   - The fountain nib is split cleanly down its center ridge between sunlit champagne gold (`#FFFDF5` -> `#F59E0B`) and shaded bronze (`#D97706` -> `#92400E`), anchored by a turned brass collar and a diamond breather vent carrying glowing ink.
   - Inside the obsidian-indigo crystal vessel, translucent liquid shifts from amber gold at the meniscus (`#FDE68A`) through rose-crimson (`#E11D48`) to deep ruby (`#881337`), accented by bottom caustic light bounce, diagonal cut-glass specular facets, and an orbital spell ribbon wrapping smoothly behind the collar and across the front shoulder.
4. **Dark-mode edge separation & `16px` tab crispness:**
   - On dark backgrounds (`#090814`, `#0D1117`), `logo-dark.svg` and `wordmark-dark.svg` strengthen the crystal rim bevels (`#A5B4FC` / `#C7D2FE`) and bottom pedestal catchlights so the faceted bottle never melts into dark UI surfaces, while using a clean zero-edge inner glow free of circular banding.
   - `favicon.svg`, `favicon-32x32.png`, and `favicon-180x180.png` omit ambient glow/shadow overlays completely and switch to a higher-luminance cobalt-indigo shell (`#4F46E5` -> `#141038`) at `1.13×` zoom so `16×16 px` icons remain sharp on both white and dark browser tabs.
   - In `wordmark-light.svg` and `wordmark-dark.svg`, the `"Stupefy"` display serif (`Fraunces Black`) is converted directly to geometric `<path>` outlines so every browser and GitHub SVG preview renders identically without font fallback.

## Color Palette

| Token | Hex | RGB | Surface / Role |
| :--- | :--- | :--- | :--- |
| Obsidian Void | `#090814` | `9, 8, 20` | Dark canvas, social preview backdrop |
| Indigo Crystal | `#1E1B4B` | `30, 27, 75` | Vessel prism shell, light-mode wordmark |
| Prism Highlight | `#A5B4FC` | `165, 180, 252` | Dark-mode crystal bevel rim & facet glints |
| Arcane Crimson | `#E11D48` | `225, 29, 72` | Inner liquid core, orbital spell ribbon |
| Rose Meniscus | `#FB7185` | `251, 113, 133` | Upper liquid glow, secondary spark |
| Ember Gold | `#F59E0B` | `245, 158, 11` | Brass collar, nib midtones, spark body |
| Sunlit Gold | `#FDE047` | `253, 224, 71` | Nib lit bevel, primary spark highlight |
| Warm Ivory | `#FFFBEB` | `255, 251, 235` | Specular glints, wordmark highlight |
| Editorial Parchment | `#FAF8F5` | `250, 248, 245` | Light-mode presentation surface |

## Typography

| Role | Typeface | Weight & Tracking | Usage |
| :--- | :--- | :--- | :--- |
| Display / Wordmark | **Fraunces** (SIL OFL) | `Black (900)`, `-2%` tracking | Primary `"Stupefy"` logotype (vector-outlined `<path>`) |
| UI & Documentation | **Plus Jakarta Sans / Inter** (SIL OFL) | `Medium (500)` / `SemiBold (600)` | Taglines, eyebrow pills, documentation copy |
| CLI & Code | **JetBrains Mono** (SIL OFL) | `Medium (500)` | Terminal snippets (`npx stupefy build`) |

## Sizing, Clear Space & Usage Rules

- **Minimum sizes:**
  - `favicon.svg`: **`16 × 16 px`** minimum
  - `logo-light.svg` / `logo-dark.svg`: **`24 × 24 px`** minimum
  - `wordmark-light.svg` / `wordmark-dark.svg`: **`140 px`** width minimum
- **Clear-space rule (`0.5×`):** Maintain at least **`0.5×` of the emblem's width** free of surrounding UI elements, text, or borders on all four sides.
- **Background contrast:** Use `logo-light.svg` / `wordmark-light.svg` on surfaces `>= #E2E8F0` luminance, and `logo-dark.svg` / `wordmark-dark.svg` on dark obsidian/slate surfaces (`<= #1E293B`). Never stretch aspect ratio or crop the nib apex or burst sparks.
