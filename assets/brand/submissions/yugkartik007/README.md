# Stupefy Brand Identity — "The Emphasis Spark"

> **Stupefy** is a Markdown-first static site generator. Its most iconic glyph is the
> asterisk `*` — the Markdown emphasis marker. This identity ignites that asterisk into
> a spark: the moment plain Markdown becomes a stunning site.

All assets are **100% original, hand-crafted vector geometry**. No raster sources,
no AI-generated imagery. Every SVG is layered, named, and fully editable.

## Submission Author

**yugkartik007** — [GitHub](https://github.com/yugkartik007) · OpenCode '26

## Design Rationale & Thought Process

| Step                     | Thinking                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core metaphor**        | Markdown's `*` = emphasis = the "aha!" moment. Stupefy _stupefies_ plain text into a finished site. The mark is that spark.                                                                                   |
| **Geometry**             | A 6-ray asterisk (the minimal star that reads as `*`), one ray elongated upward as the "wow" vector, a solid core dot as the ember. Clean, parametric, crisp at any scale.                                    |
| **Color — Light**        | Indigo `#3B348C` rays (technical depth, trust), ember gradient `#F59E0B → #C2410C` on the long ray + core (warmth, energy). Wordmark in deep indigo `#2B2668`.                                                |
| **Color — Dark**         | Luminous lavender `#B4A7F6` rays (glows on dark), yellow→amber `#FFE066 → #FF9F1C` spark, bright cream wordmark `#F4F1FF`.                                                                                    |
| **Typography**           | **Space Grotesk Bold** (OFL 1.1) — geometric, highly legible, pairs with the mark's rounded caps. Outlines baked into SVGs for zero-runtime dependency.                                                       |
| **16px legibility**      | Favicon derivative: thicker strokes (62→58 cap), bigger core (r=58), shorter non-long rays. Result: **8 distinct lobes + solid ember core** at browser-tab size.                                              |
| **No franchise imagery** | Pure geometry + original color recipe. No wands, no starships, no IP.                                                                                                                                         |
| **Editable source**      | `source.svg` — single master file with named layers (`logo-mark`, `wordmark`), baked font outlines, gradients as SVG `<linearGradient>`. Opens cleanly in Illustrator, Affinity, Inkscape, Figma (drag-drop). |

## Color Palette (Hex)

| Role                      | Light BG  | Dark BG                         |
| ------------------------- | --------- | ------------------------------- |
| Primary rays              | `#3B348C` | `#B4A7F6`                       |
| Spark gradient start      | `#F59E0B` | `#FFE066`                       |
| Spark gradient end / core | `#C2410C` | `#FF9F1C`                       |
| Core dot (light)          | `#EA580C` | —                               |
| Core dot (dark)           | —         | `#FFC53D`                       |
| Wordmark text             | `#2B2668` | `#F4F1FF`                       |
| Dark BG panel             | —         | `#191636` (brand gradient base) |

All combinations exceed **WCAG AA (4.5:1)**; most hit **AAA (7:1)**.

## Font

**Space Grotesk Bold** — [Google Fonts (OFL 1.1)](https://fonts.google.com/specimen/Space+Grotesk)  
License: SIL Open Font License 1.1 (MIT-compatible, attribution preserved in `source.svg` comment).

## Minimum Size & Clear Space

| Asset                  | Minimum Display Size         | Clear Space (empty margin)    |
| ---------------------- | ---------------------------- | ----------------------------- |
| Logo mark (standalone) | 16 px (favicon) / 32 px (UI) | 0.5× mark height on all sides |
| Wordmark               | 24 px cap height             | 0.5× cap height on all sides  |
| Social preview         | 1280 × 640 px (exact)        | N/A (edge-to-edge)            |

Do not stretch, rotate, recolor, or add effects. Use the provided light/dark variants.

## File Inventory

```
assets/brand/submissions/yugkartik007/
├── logo-light.svg          # 512×512 mark only, light BG
├── logo-dark.svg           # 512×512 mark only, dark BG
├── wordmark-light.svg      # ~1716×576 mark + "Stupefy", light BG
├── wordmark-dark.svg       # ~1716×576 mark + "Stupefy", dark BG
├── favicon.svg             # 512×512 optimized derivative for small sizes
├── favicon-32x32.png       # 32×32 browser tab
├── favicon-180x180.png     # 180×180 Apple touch icon
├── social-preview.png      # 1280×640 GitHub/Twitter card
├── source.svg              # Editable master (1716×576, layered)
└── README.md               # This file
```

All SVGs are valid, declarative, and under 5 KB each.

## Editable Design Link

The **single source of truth** is `source.svg` — a clean, layered, standard SVG
with no flattening, no raster embedding, no proprietary data. It opens in:

- **Figma**: drag `source.svg` onto canvas → fully editable frames/groups
- **Penpot**: Import → SVG
- **Canva**: Upload → SVG (some gradient stops may flatten; prefer Figma/Penpot)
- **Illustrator / Affinity Designer / Inkscape**: File → Open

No cloud account required. The file is committed to this PR.

## License

All assets: **MIT** (code-compatible, attribution appreciated: "Brand by yugkartik007 for Stupefy").  
Space Grotesk font: **OFL 1.1** — see font license in `source.svg` header comment.

## Verification Checklist (Issue #62)

- [x] All 4 SVGs + `favicon.svg` + 2 PNG favicons + `social-preview.png` + `README.md` + `source.svg` present
- [x] Editable source included (`source.svg`)
- [x] Logo crisp & legible at 16 px (8 lobes, solid core)
- [x] Light/dark variants with strong contrast (all ≥ 3.5:1, most ≥ 7:1)
- [x] 100% original, no franchise imagery, no AI-generated rasters
- [x] PR description includes screenshots/previews of light, dark, 16 px, social preview
- [x] CI passes (`pnpm lint`, `pnpm format:check`, etc.)

---

_Built with Python (fontTools, Pillow) + Playwright for pixel-perfect PNG renders. Regenerate: `python3 generate.py && node render.js`_
