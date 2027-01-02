# Stupefy — visual identity submission

**Project:** [Stupefy](https://github.com/opencodeiiita/Stupefy) — *Write in Markdown. Publish beautifully.*
**Submitted by:** [@Aathi-27](https://github.com/Aathi-27)
**Issue:** #62
**Licence:** MIT, same as the project. Every file here is original work made for this issue.

## Files

| File | Use |
| --- | --- |
| `logo-light.svg` | Badge mark for light backgrounds |
| `logo-dark.svg` | Badge mark for dark backgrounds |
| `wordmark-light.svg` | Badge + "Stupefy" for light backgrounds |
| `wordmark-dark.svg` | Badge + "Stupefy" for dark backgrounds |
| `favicon.svg` | Flat, small-size badge (no gradient, thicker S) |
| `favicon-32x32.png` | Browser tab icon |
| `favicon-180x180.png` | Apple touch icon |
| `social-preview.png` | 1280×640 GitHub repository link preview |

## Colours

| Token | Hex | Where |
| --- | --- | --- |
| Violet 500 | `#7C5CFF` | Gradient start of the badge, flat favicon |
| Violet 700 | `#4B2BD6` | Gradient end of the badge |
| Mint 400 | `#3DDC97` | The spark — the "spell" accent, used once only |
| Ink 950 | `#0B0B14` | Social preview background, dark-mode text |
| Paper | `#FFFFFF` | The S on the badge, light-mode text |
| Lavender 50 | `#F5F3FF` | Text on dark backgrounds |

The badge gradient runs top-left to bottom-right, `#7C5CFF` → `#4B2BD6`. Mint is an accent and must never fill the badge, the S or a large area.

## Typography

- **Wordmark:** Inter Bold, 700, letter-spacing −4 at 164 px in the 1180×512 wordmark. The SVGs name `Inter, Helvetica, Arial, sans-serif` so the mark still renders if Inter is missing; ship Inter with the site for exact reproduction.
- **Tagline and UI text:** Inter Regular 400.
- Never set the wordmark in a second typeface, never outline-stroke it, never add a shadow.

## Minimum size and clear space

- **Badge mark:** 24 px minimum (digital). Below that use `favicon.svg`, which drops the gradient and thickens the S.
- **Wordmark:** 96 px wide minimum.
- **Clear space:** keep at least 25% of the badge width free on every side. Nothing may enter that space — no text, no border, no other logo.
- Do not place the gradient badge on a mid-violet or mid-magenta background. On those, use `logo-dark.svg` on a dark plate or `logo-light.svg` on a light plate.

## The idea, and why it looks like this

Stupefy turns plain Markdown into a finished publication, so the mark had to carry two ideas at once: writing, and the small piece of magic that turns writing into a site.

The badge is a squircle, the shape of an app icon, because Stupefy ships as a tool you run rather than a document you read. Inside it sits a single S drawn as one continuous stroke with rounded ends: a pen line, not a letterform. The stroke has no serifs and no terminals, so at 24 px it still reads as an S and at 512 px it still looks drawn by hand.

The mint spark sits at the top right, outside the stroke but inside the badge's optical area. That is the "stupefy" part: one accent, used exactly once, so the identity never becomes a gradient soup. Mint was chosen against violet because it is the complement that survives both light and dark UI, and because it reads as a cursor or a spell flash rather than as decoration.

The wordmark keeps the badge small and the word large. Markdown-first tools are named in lowercase in the community, so "Stupefy" is set in title case with tight tracking: friendly, but still a product name. The tagline is the project's own, unchanged.

Dark and light versions exist because a static site generator's audience lives in both: the light wordmark is for the README and the docs site, the dark wordmark is for the repository social preview and any terminal-adjacent surface. The favicon drops the gradient entirely, because gradients turn to mud at 16 px and a favicon's job is recognition, not beauty.

Everything is drawn as vector geometry: the S is a single cubic-bezier path, the spark is an eight-point polygon, and the badge is one rounded rectangle. The SVGs are the editable source. Open them in Inkscape, Figma or any editor that reads SVG and every shape stays a shape — nothing is raster-wrapped, nothing is flattened, and there is no embedded bitmap.
