# Stupefy — Visual Identity & Brand Guidelines

**Project** · [Stupefy](https://github.com/opencodeiiita/Stupefy) — *“Write in Markdown. Publish beautifully.”*<br>
**Author** · [@Code-0ne](https://github.com/Code-0ne)<br>
**Editable source** · [Figma](https://www.figma.com/design/jQ1LhWcwBiYCUhAO108c1h) · [Layered SVG](./source.svg)<br>
**License** · Proposed for contribution under the [Stupefy MIT license](../../../../LICENSE)

---

## 1. Design Introduction

Stupefy is a Markdown-first static site generator built with TypeScript and Node.js. Its mascot is a **navy owl in a red scarf, perched on a gold pen nib**. The nib connects the mascot to writing. The social preview shows what happens next, with a Markdown release note and its published page side by side.

### Visual Previews

| Owl logo | Browser icon | Touch icon |
| :---: | :---: | :---: |
| <img src="./logo-light.svg" width="160" alt="Stupefy owl perched on a gold pen nib"> | <img src="./favicon-32x32.png" width="32" alt="32 px favicon"> | <img src="./favicon-180x180.png" width="96" alt="Owl on a rounded dark tile"> |

| Wordmark for light backgrounds | Wordmark for dark backgrounds |
| :---: | :---: |
| ![Stupefy with dark lettering](./wordmark-light.svg) | ![Stupefy with white lettering](./wordmark-dark.svg) |

The wordmarks are transparent. [View both on their intended backgrounds](./source.svg).

![Stupefy social preview showing the Markdown source for Release 1.0 beside the published HTML page](./social-preview.png)

---

## 2. Design Thought Process & Symbolism

1. **The owl** looks directly at the reader. Its raised wing gives the silhouette an asymmetrical shape that carries through to the favicon.
2. **The gold pen nib** doubles as the owl’s perch. Its pointed tip and central slit connect the illustration to the first half of the tagline, *“Write in Markdown.”*
3. **The red scarf** draws the eye toward the owl’s face. Red appears again in the Markdown heading marker and the published version badge, linking the two panes.

### Geometry & Proportions

| Element | Frame | Artwork placement |
| :--- | :--- | :--- |
| Standalone logo | `320 × 320` | The owl is 242 px tall, with 39 px above and below. |
| Horizontal wordmark | `640 × 320` | The owl is 146 px tall. An 18 px gap separates its frame from the lettering. |
| Favicon | `180 × 180` | A 160 px owl sits on a square tile with 32 px corner radii. |

---

## 3. Color Palette

### Owl Illustration

The owl uses gradients for the feathers, face, scarf and nib. These are the three color stops for each main feature.

| Feature | Start | Middle | End |
| :--- | :--- | :--- | :--- |
| Navy plumage | `#465770` | `#243249` | `#101629` |
| Cream face and chest | `#FFFDF6` | `#FFF4DD` | `#DDCA9D` |
| Red scarf | `#9D1329` | `#FA302C` | `#A60F23` |
| Gold nib | `#9E4D0C` | `#FFC544` | `#B86313` |

### Light & Dark Backgrounds

| Role | Hex | Usage |
| :--- | :--- | :--- |
| Charcoal | `#0E1014` | Lettering on light backgrounds, dark favicon tile and social preview background |
| White | `#FFFFFF` | Lettering on dark backgrounds, published page and inverse favicon tile |
| Slate | `#9298A3` | Second line of the tagline and `.md → .html` caption |
| Muted gray | `#858B96` | Repository name |
| Editor background | `#161920` | Markdown pane and toolbar |
| Red accent | `#CF2931` | Markdown heading marker and version badge |

---

## 4. Typography

Inter carries the brand name and published text. Roboto Mono distinguishes the source code and file extensions.

| Element | Typeface | Size in Figma |
| :--- | :--- | ---: |
| Stupefy wordmark | Inter Bold | 86 px |
| Both lines of the tagline | Inter Bold | 43 px |
| Published heading and body | Inter Bold / Regular | 25 / 19 px |
| Markdown heading and body | Roboto Mono Regular | 19 / 18 px |
| Repository name | Roboto Mono Regular | 21 px |
| `.md → .html` caption | Roboto Mono Regular | 22 px |

[Inter](https://github.com/rsms/inter) and [Roboto Mono](https://github.com/googlefonts/RobotoMono) are available under the SIL Open Font License 1.1. The SVGs use outlined lettering.

---

## 5. Minimum Sizes & Clear Space

### Recommended Minimum Sizes

| Asset | Display size | Guidance |
| :--- | :--- | :--- |
| Standalone owl | 48 × 48 px | Use the square logo where the feather and nib details have room to show. |
| Horizontal wordmark | 160 × 80 px | At this size, the lettering scales to about 22 px. |
| Favicon | 16 × 16 px | Use the rounded tile for browser tabs. The [source sheet](./source.svg) shows 16, 32 and 64 px examples. |

### Clear Space

Keep the transparent padding built into the logo and wordmark. When placing either inside a header or card, align the outer SVG frame with the layout grid. Keep nearby text, borders and controls outside that frame.

---

## 6. Usage Guidelines

### Light & Dark Backgrounds

- On white or pale backgrounds, use [logo-light.svg](./logo-light.svg) or [wordmark-light.svg](./wordmark-light.svg).
- On charcoal or dark backgrounds, use [logo-dark.svg](./logo-dark.svg) or [wordmark-dark.svg](./wordmark-dark.svg).
- Both variants use the same owl. The lettering switches from charcoal to white. Scale the artwork proportionally and keep the owl, scarf and nib together.

### Favicon & Social Preview

- **Favicon** — Use the [vector favicon](./favicon.svg) for browser tabs or choose the PNG export that fits the destination. The source sheet also includes a white tile.
- **Social preview** — Keep the full 1280 × 640 px composition. The owl, wordmark and tagline sit on the left. On the right, the editor shows the same release note as Markdown and HTML. Align the `.md → .html` caption with the editor’s right edge, below the mockup.

---

## 7. File Inventory & Editable Source

| File | Purpose | Dimensions or SVG viewBox |
| :--- | :--- | :--- |
| [logo-light.svg](./logo-light.svg) | Owl for light backgrounds | 320 × 320 |
| [logo-dark.svg](./logo-dark.svg) | Owl for dark backgrounds | 320 × 320 |
| [wordmark-light.svg](./wordmark-light.svg) | Owl and charcoal lettering | 640 × 320 |
| [wordmark-dark.svg](./wordmark-dark.svg) | Owl and white lettering | 640 × 320 |
| [favicon.svg](./favicon.svg) | Scalable browser icon | 180 × 180 |
| [favicon-32x32.png](./favicon-32x32.png) | Browser icon | 32 × 32 px |
| [favicon-180x180.png](./favicon-180x180.png) | Touch icon | 180 × 180 px |
| [social-preview.png](./social-preview.png) | GitHub and Open Graph preview | 1280 × 640 px |
| [source.svg](./source.svg) | Layered vector artwork with eight frames | 1320 × 1575 |
| [README.md](./README.md) | Brand guidelines and design rationale | — |
