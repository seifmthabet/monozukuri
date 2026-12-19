---
name: "MONOZUKURI — Editorial Engineering Design System"
description: "A calm, precise, documentation-grade design system inspired by Japanese craftsmanship and editorial technical publishing."
---

## Overview

MONOZUKURI is an Engineering & Technology Academy built around the belief that engineering is a craft: understanding is its foundation, and deliberate practice is how we master it.

The visual language—**Editorial Engineering**—combines the long-form reading comfort of technical documentation, the typographic rigor of an independent print publication, and the spatial restraint of contemporary Japanese design. It is intellectual yet approachable, minimal without feeling empty, and confident without decorative noise.

Everything serves clarity and comprehension. Whitespace, hairline borders, disciplined typographic hierarchy, and purposeful use of a single muted teal accent guide the learner's eye. There are no floating blobs, no gratuitous gradients, no gamified badges, and no visual clutter.

## Colors

The palette is anchored in warm paper-like neutrals (`#F8F8F5` ground and `#FFFFFF` surfaces) paired with deep ink-slate text (`#202A32`) and a single restrained teal accent (`#287C78`) reserved for active navigation, links, primary actions, and focused technical callouts. Code blocks sit on a deep charcoal surface (`#202630`) for crisp syntax contrast.

In dark mode, the interface shifts to a sophisticated charcoal foundation (`#131D24` ground, `#202630` surface) rather than pure black, preserving reading comfort during extended technical study.

```yaml
colors:
  brand-teal: "#287C78"
  code-bg: "#202630"
  code-fg: "#E7F2FD"
  code-muted: "#87929C"
  code-accent: "#6AB8B4"
  light:
    background: "#F8F8F5"
    on-background: "#202A32"
    surface: "#FFFFFF"
    on-surface: "#202A32"
    surface-subtle: "#F2F3EF"
    on-surface-subtle: "#54606A"
    primary: "#287C78"
    on-primary: "#FFFFFF"
    soft-accent: "#E6F2EF"
    on-soft-accent: "#003735"
    secondary-text: "#54606A"
    border: "#E4E7E5"
    border-strong: "#CBD1CE"
    warning-bg: "#FDF6E9"
    on-warning: "#70371E"
    warning-border: "#E7C99E"
    error-bg: "#FFEDEA"
    on-error: "#93000A"
  dark:
    background: "#131D24"
    on-background: "#E7F2FD"
    surface: "#202630"
    on-surface: "#E7F2FD"
    surface-subtle: "#28323A"
    on-surface-subtle: "#A2ACB7"
    primary: "#6AB8B4"
    on-primary: "#00201E"
    soft-accent: "#193533"
    on-soft-accent: "#CAE9E6"
    secondary-text: "#A2ACB7"
    border: "#2E3942"
    border-strong: "#3E4851"
    warning-bg: "#372617"
    on-warning: "#FFDBCE"
    warning-border: "#70371E"
    error-bg: "#410002"
    on-error: "#FFDAD6"
```

## Typography

A three-family typographic system separates architectural structure, long-form reading, and technical code:

- **Manrope (`headline`)** — Geometric clarity with subtle humanist warmth for page titles, section headers, and article headings.
- **Inter (`body`)** — High x-height and open apertures tuned for extended technical reading at 16px–18px with generous line height (~1.6).
- **JetBrains Mono (`code`)** — Crisp tabular monospace for inline identifiers, terminal commands, and multi-line code blocks.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.025em
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.02em
  display-md:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.02em
  display-md-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 29px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontWeight: 600
    fontSize: 12px
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.05em
  code-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  code-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Fixed-Max-Width Grid** (`max-w-[1280px]`) on desktop for editorial pages and a **Three-Column Documentation Layout** (`260px` left navigation sidebar, `65ch–72ch` fluid reading column, `220px` right "On this page" outline) for technical articles and lessons.

Spacing follows a strict **4px / 8px base rhythm**:

- Micro-spacing (`4px`, `8px`) inside badges, inline code, and icon-label pairs.
- Component padding (`12px`, `16px`, `24px`) for buttons, callouts, and structured cards.
- Section rhythm (`48px`, `72px`) for generous editorial breathing room.

On tablet (`<1024px`), the right table-of-contents collapses into an inline accordion above the article body. On mobile (`<768px`), the left sidebar moves into a collapsible slide-over drawer, code blocks scroll horizontally within their container without breaking page width, and display typography steps down to `-mobile` tokens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  section-lg: 72px
  page-margin: 24px
```

## Elevation & Depth

MONOZUKURI relies on **Low-Contrast Hairline Borders and Tonal Surface Stepping** rather than drop shadows.

- Primary reading canvas sits on `light-background` (`#F8F8F5`).
- Distinct content containers, navigation bars, and sidebars sit on `light-surface` (`#FFFFFF`) bounded by `1px solid` `light-border` (`#E4E7E5`).
- Callouts and soft highlights use `light-soft-accent` (`#E6F2EF`) or `light-surface-subtle` (`#F2F3EF`) without heavy shadows.
- Interactive focus states use crisp `2px` outlines in `light-primary` (`#287C78`).

## Shapes

Corner radii are restrained and architectural. Avoid pill shapes for large containers; reserve `rounded-full` strictly for compact status dots or small filter chips when needed.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, quiet, and functional. Hover and focus transitions resolve quickly (`120ms`) so navigation and code-copy interactions feel immediate. Drawers and collapsible panels decelerate smoothly (`200ms`). Nothing loops, bounces, or animates purely for decoration, and `prefers-reduced-motion` is respected everywhere.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, precise, intellectually curious, and respectful of the learner's intelligence. Explain *why* a mechanism exists before showing *how* to write it.
- **Capitalisation:** Sentence case for article titles, section headings, navigation labels, and buttons. Track and discipline names use title case.
- **Terminology:** Use *Learning Track* (never "course bundle"), *Session* (never "webinar"), *Knowledge Base* (never "blog"), *Knowledge Check* (never "quiz"), and *Practical Exercise* (never "homework").
- **Action labels:** Specific and verb-led (`Explore Learning Tracks`, `Read Technical Article`, `Copy C# snippet`, `Check Understanding`).
- **Do's and Don'ts:**
  - Do prioritize readable line lengths (`65ch–72ch`) in all technical articles.
  - Do pair semantic colors with clear text labels or icons.
  - Don't use decorative gradients, floating blobs, gamified points/streaks, or generic SaaS marketing copy.
  - Don't overuse Japanese characters or cultural clichés; let restraint and precision carry the philosophy.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
