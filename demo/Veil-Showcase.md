---
title: Veil Theme Showcase
status: active
version: 1.0.2
tags:
  - theme/veil
  - design
  - obsidian
aliases:
  - Veil Preview
---

# Veil — Atmospheric Frosted Glass

Veil pairs a single stationary landscape canvas behind the workspace root with translucent frosted headers, cards, tables, and overlays in both **Light** and **Dark** modes.

---

## Typography & Hierarchy

Regular prose keeps generous reading rhythm (`46rem` readable line width, `1.78` line height), subtle link underlines on hover, ==highlighted text== phrases, and pill tags like #veil/glass and #obsidian/theme. Check out the [[Veil-Showcase|internal link]] or visit the [Obsidian Developer Docs](https://docs.obsidian.md/).

### Heading Level 3
#### Heading Level 4
##### Heading Level 5 (Muted)
###### Heading Level 6 (Muted)

---

## Lists & Tasks

- Stationary background canvas across normal splits
  - Translucent tab headers and status bar
  - Opaque sidebars for crisp navigation
- [x] Frosted blockquotes, callouts, and frontmatter properties
- [x] Shiki-inspired light and dark syntax palettes
- [ ] Capture `512x288` screenshot in Light or Dark mode

---

## Blockquotes & Callouts

> Good typography and calm surfaces let your notes breathe without sacrificing contrast or focus.

> [!note] Frosted Glass Architecture
> Only top-level blocks apply `backdrop-filter`. Nested cards inside blockquotes, callouts, or table cells avoid double-blurring.

> [!tip] Veil Tuning
> Override `--veil-opacity` or `--veil-position` in a CSS snippet to fine-tune the veil scrim opacity and focal point.

> [!warning] Reduced Transparency
> Enabling `prefers-reduced-transparency: reduce` or `forced-colors: active` automatically falls back to solid `--veil-pane` surfaces.

---

## Code Blocks

```ts
interface VeilSurface {
  mode: "light" | "dark";
  opacity: number;
  position: string;
}

export function describeSurface(surface: VeilSurface): string {
  const percent = Math.round(surface.opacity * 100);
  // Returns a formatted summary for the current theme mode
  return `Veil (${surface.mode}) · ${percent}% @ ${surface.position}`;
}
```

```python
def render_layers(opacity: float = 0.31) -> dict[str, str]:
    """Return surface tokens used by Veil desktop panes."""
    return {
        "canvas": f"linear-gradient(cover @ {opacity:.0%})",
        "chrome": "backdrop-filter: blur(24px)",
    }
```

```css
body.theme-dark {
  --veil-opacity: 0.55;
  --veil-position: 50% 40%;
}
```

---

## Tables

| Surface | Light Token | Dark Token | Blur |
| --- | --- | --- | --- |
| Workspace Canvas | `#fcfdff` (0.31) | `#141923` (0.68) | Stationary WebP |
| Tab & View Header | `#fff` (56%) | `#232c3b` (56%) | `24px` glass |
| Blocks & Tables | `#fff` (54%) | `#232c3b` (54%) | `16px` glass |
| Modals & Menus | `#fff` (90%) | `#232c3b` (90%) | `40px` thick |

---

## Mermaid Diagram

```mermaid
sequenceDiagram
  participant Caller
  participant Coroutine
  participant Promise
  Caller->>Coroutine: Call()
  Coroutine->>Promise: Create promise
  Promise-->>Caller: Return task
```
