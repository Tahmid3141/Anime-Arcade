# Anime Arcade 2.0 — Portfolio Master Design System

## Design direction
Dark cinema studio, editor's timeline, premium video production interface. The public site feels like a creator's high-end showreel suite, not a generic agency template. Use restrained orange-red for actions and cyan for technical accents; let work thumbnails carry the imagery.

## Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0B0C10` | timeline obsidian page surface |
| `--surface` | `#14161D` | monitor / card |
| `--surface-elevated` | `#1C1F2A` | elevated panel |
| `--ink` | `#F5F6FA` | primary text |
| `--ink-muted` | `#A4AAB8` | secondary text (8.39:1 against bg) |
| `--primary` | `#FF4D2D` | record / action control |
| `--primary-ink` | `#0B0C10` | accessible CTA foreground (5.91:1 against primary) |
| `--accent` | `#38BDF8` | playhead / focus accent |
| `--success` | `#22C55E` | availability / success |
| `--border` | `#30333F` | surface separation |

The primary button uses dark text on crimson-orange because white text on `#FF4D2D` does not reach 4.5:1. The light theme uses white text on `#DC2626`; the high-contrast theme uses black on the red action color. Check all final combinations in the browser before launch.

## Secondary themes
- `arcade-obsidian`: default dark editing suite.
- `editorial-light`: `#FAFAFA` background, `#FFFFFF` surface, `#111827` ink, `#DC2626` primary.
- `high-contrast`: pure black background, white ink, crisp white 2px visual borders.

## Typography
- Display: Syne 600/700/800.
- Body / controls / case studies: Plus Jakarta Sans 400/500/600/700.
- Timecode / counts / labels: JetBrains Mono 400/500 with tabular numerals.

## UI quality rules
- Lucide SVG icons only; decorative icons are `aria-hidden` and icon-only buttons have an accessible name.
- Touch controls use a 44px minimum height and controls are spaced apart.
- Inputs have visible labels; errors appear inline; submit failure retains the form values.
- `prefers-reduced-motion: reduce` disables nonessential transitions.
- No horizontal overflow: validate at 375, 768, 1024 and 1440 CSS pixels.
