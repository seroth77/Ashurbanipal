# Themes

**Last updated: 2026-04-23**

---

## Overview

Three themes are supported: **Light**, **Dark**, **Colorblind** (deuteranopia-safe).

Themes are implemented entirely via **CSS custom properties** in `src/index.css`. Components never reference color values directly — they always use `var(--color-*)` tokens. This means:
- Adding a new theme = one new CSS block in `index.css`
- Zero component changes required (Open/Closed Principle)

---

## Token Reference

| Token | Purpose |
|-------|---------|
| `--color-bg` | Page background |
| `--color-bg-subtle` | Subtle background for cards, inputs, buttons |
| `--color-surface` | Card/panel surfaces |
| `--color-border` | All borders |
| `--color-text` | Primary text |
| `--color-muted` | Secondary/muted text, icons |
| `--color-accent` | Primary action color (buttons, active states, highlights) |
| `--color-accent-hover` | Accent hover state |
| `--color-accent-surface` | Very light accent background |
| `--color-accent-text` | Text on accent-colored backgrounds (usually white) |
| `--color-danger` | Destructive actions (remove button) |
| `--color-danger-hover` | Danger hover state |
| `--color-danger-surface` | Very light danger background |
| `--color-star` | BGG star rating color |

---

## Light Theme

Applied via `:root` and `[data-theme="light"]`.

| Token | Value |
|-------|-------|
| `--color-bg` | `#f9fafb` (cool gray) |
| `--color-bg-subtle` | `#f3f4f6` |
| `--color-surface` | `#ffffff` |
| `--color-border` | `#e5e7eb` |
| `--color-text` | `#111827` |
| `--color-muted` | `#6b7280` |
| `--color-accent` | `#4f46e5` (indigo) |
| `--color-accent-hover` | `#4338ca` |
| `--color-accent-surface` | `#eef2ff` |
| `--color-danger` | `#ef4444` |
| `--color-star` | `#d97706` |

---

## Dark Theme

Applied via `[data-theme="dark"]`.

| Token | Value |
|-------|-------|
| `--color-bg` | `#0f172a` (deep slate) |
| `--color-bg-subtle` | `#1e293b` |
| `--color-surface` | `#1e293b` |
| `--color-border` | `#334155` |
| `--color-text` | `#f1f5f9` |
| `--color-muted` | `#94a3b8` |
| `--color-accent` | `#818cf8` (soft indigo) |
| `--color-accent-hover` | `#6366f1` |
| `--color-accent-surface` | `#1e1b4b` |
| `--color-danger` | `#f87171` |
| `--color-star` | `#fbbf24` |

---

## Colorblind Theme (Deuteranopia-Safe)

Applied via `[data-theme="colorblind"]`.

Designed for deuteranopia (red-green color blindness). Uses the **Wong color palette** — blue + orange, avoiding any reliance on red/green distinction.

Visually distinct from light theme via **warm cream/parchment background** (vs. light's cool gray).

| Token | Value |
|-------|-------|
| `--color-bg` | `#faf6ee` (warm cream) |
| `--color-bg-subtle` | `#f0e9da` |
| `--color-surface` | `#fffdf8` |
| `--color-border` | `#cfc0a8` (warm tan) |
| `--color-text` | `#1a1100` |
| `--color-muted` | `#6b5a3e` (warm brown) |
| `--color-accent` | `#0072b2` (blue — Wong palette) |
| `--color-accent-hover` | `#005a8e` |
| `--color-accent-surface` | `#ddeef8` |
| `--color-danger` | `#d55e00` (orange — Wong palette) |
| `--color-danger-surface` | `#fdecd8` |
| `--color-star` | `#e69f00` (yellow — Wong palette) |

> Note: The rating control uses hardcoded hex colors for its red→green gradient. In colorblind mode, the rating gradient still uses red→green. This is a known limitation — the gradient could be revisited if the colorblind mode needs to extend to ratings.

---

## How Themes Are Applied

1. `themeService.ts` reads theme from `localStorage` key `'theme'`
2. Falls back to OS preference (`prefers-color-scheme: dark`) on first visit
3. Applies theme by setting `document.documentElement.dataset.theme = theme`
4. `ThemeContext` wraps the app and calls `themeService` on every `setTheme()` call
5. `ThemeToggle` renders three buttons, calls `setTheme('light' | 'dark' | 'colorblind')`

---

## Tailwind Integration

CSS custom properties are mapped to Tailwind utility classes via `@theme inline` in `index.css`:

```css
@theme inline {
  --color-bg:    var(--color-bg);
  --color-text:  var(--color-text);
  /* ... all tokens */
}
```

This allows classes like `bg-[var(--color-bg)]` and `text-[var(--color-text)]` to work as Tailwind utilities that respond to theme changes.
