# Stupefy — Folded S

Brand entry by [Pranay207](https://github.com/Pranay207) for [issue #62](https://github.com/opencodeiiita/Stupefy/issues/62).

## Design reasoning

Stupefy turns Markdown into a website. The mark turns a single strip into an
**S**, with two diagonal ends suggesting a folded sheet. Its broad, continuous
silhouette connects the writing and publishing steps without adding small page
lines that disappear in a browser tab. The geometry uses one closed path on a
96-unit square; the narrow ribbon sections are 14 units wide.

Warm clay gives the light identity a printed-paper feel. Peach on deep ink
keeps that same character in dark mode. Manrope Bold adds open counters and a
calmer reading rhythm beside the angular mark. The social image uses the
project's existing tagline: “Write in Markdown. Publish beautifully.”

The mark and layouts use newly constructed vector geometry. No franchise
characters, wands, stock symbols, traced artwork or embedded raster images are
included. The SVG wordmarks contain editable glyph outlines, so viewing them
does not depend on a locally installed font.

## Editable source

Open [`source.svg`](source.svg) in Inkscape or another SVG editor. Named layers
separate the two backgrounds, light/dark wordmarks, master marks, labels and a
hidden construction grid. Paths and colours can be edited directly. This native
layered source fulfils the source-file option in the issue; no design-service
account or external project link is required.

## Palette

| Token | HEX | Use |
| --- | --- | --- |
| Paper | `#F7F3E9` | Light background; dark-mode lettering |
| Ink | `#1F2C30` | Light-mode lettering |
| Clay | `#963B2C` | Mark on light surfaces |
| Night | `#152328` | Dark background and favicon tile |
| Peach | `#FFB591` | Mark on dark surfaces |
| Muted | `#53615F` | Supporting light-surface text |

Use `logo-light.svg` / `wordmark-light.svg` on Paper or white, and the `-dark`
versions on Night or similarly dark surfaces. Keep the shapes at their original
aspect ratio. The favicon tile supplies its own background.

## Typography

- **Manrope Bold (700):** wordmark.
- **Manrope Medium (500) / SemiBold (600):** preview and social supporting text.
- Source: [Google Fonts Manrope](https://github.com/google/fonts/tree/main/ofl/manrope).
- Licence: SIL Open Font License 1.1; the upstream notice is included in
  [`OFL-Manrope.txt`](OFL-Manrope.txt). Production lettering is outlined.

## Minimum size and clear space

- Icon: **16 × 16 px** minimum; prefer 24 px or larger in general UI.
- Wordmark: **32 px high** minimum.
- Keep **24 master units** (one quarter of the 96-unit icon box) of clear space
  outside the icon or lockup. Scale that space with the artwork.
- Keep the 16 px icon free of extra text, hairlines, shadows and gradients.
- `preview-light.png` and `preview-dark.png` include real 16/24/32/48 px samples.

## Files

| File | Contents |
| --- | --- |
| `logo-light.svg`, `logo-dark.svg` | Transparent icon-only vectors |
| `wordmark-light.svg`, `wordmark-dark.svg` | Icon and outlined Stupefy text |
| `favicon.svg` | Rounded ink tile derived from the same mark |
| `favicon-32x32.png` | 32 × 32 PNG favicon |
| `favicon-180x180.png` | 180 × 180 PNG icon |
| `social-preview.png` | 1280 × 640 repository link preview |
| `preview-light.png`, `preview-dark.png` | Light/dark usage and small-size proofs |
| `source.svg` | Editable layered SVG source |

## Licence and credits

The original mark and layouts are contributed under Stupefy's MIT licence.
Manrope is by the Manrope Project Authors and retains its OFL 1.1 notice.
The tagline is from the project's existing MIT-licensed README. No other
third-party artwork is used. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md).
