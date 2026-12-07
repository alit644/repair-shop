---
name: frontend-design-fundamentals
description: Teaches front-end UI/UX design fundamentals, principles, and effective design workflows (layout, spacing, typography, color, hierarchy, responsiveness, accessibility, component states). Use this skill whenever the user asks to design, build, review, critique, or improve any front-end interface, web page, landing page, dashboard, form, component, or UI in React/Next.js/HTML/CSS/Tailwind, or asks "how should I design this", "why does this look bad", or "make this look better", even if they never say the word "design".
---

# Front-End Design Fundamentals

Design is a set of decisions, not decoration. Every choice (spacing, size, color, weight) should help the user understand or act. When building or reviewing UI, follow the workflow below and apply the principles in order of impact.

## Workflow

1. **Define the job first.** Before any code, state in 1–2 lines: who the user is, what the page's primary action is, and what content exists. If unclear, ask one short question or state your assumption.
2. **Structure before style.** Decide content order and hierarchy (what is #1, #2, #3 in importance) before choosing colors or fonts. A grayscale, unstyled layout that already reads clearly is the goal of this step.
3. **Set tokens once.** Define spacing scale, type scale, colors, radius, and shadows as CSS variables or Tailwind config. Never invent one-off values mid-build. See `references/tokens.md`.
4. **Build mobile-first**, then enhance for larger screens.
5. **Cover all states**: default, hover, focus, active, disabled, loading, empty, error, success.
6. **Critique before delivering.** Run the checklist in `references/review-checklist.md` and fix issues. Say briefly what you changed and why.

## Core principles (highest impact first)

### 1. Visual hierarchy
- One primary focal point per screen. If everything is emphasized, nothing is.
- Create hierarchy with size, weight, and color contrast together, not with size alone.
- De-emphasize secondary content (lighter color, smaller size) rather than over-emphasizing primary content.
- One primary button per view; secondary actions use quieter styles.

### 2. Spacing and layout
- Use a consistent scale (4/8px base: 4, 8, 12, 16, 24, 32, 48, 64, 96).
- Start with too much whitespace and remove, not the reverse.
- Proximity communicates grouping: related items closer together than unrelated ones. Space between groups must clearly exceed space within groups.
- Align to a grid or shared edges. Pick left-align as the default for text; center only short headings or hero text.
- Constrain content width (`max-w-*` / `max-width`), body text lines about 45–75 characters.

### 3. Typography
- Use one font family, or two that are clearly different. System fonts are fine when performance matters.
- Use a limited type scale (e.g. 12, 14, 16, 20, 24, 32, 48). Body text at least 16px.
- Line-height: about 1.5–1.7 for body, 1.1–1.3 for large headings. Tighten letter-spacing slightly on big headings.
- Limit to 2–3 font weights. Avoid pure-light weights for small text.
- Don't rely on ALL CAPS, italics, or color alone to create emphasis; use weight and size first.

### 4. Color
- Build a palette of: 1 neutral scale (5–9 shades), 1 primary color, plus semantic colors (success, warning, error, info) only where needed.
- Use neutrals for most of the UI; the primary color should signal action and key information.
- Avoid pure black on pure white; use near-black and an off-white or gray surface for comfort.
- Contrast: body text at least 4.5:1, large text and UI components at least 3:1. Never use color as the only signal (add icon or text).
- Support dark mode with tokens, not with duplicated styles.

### 5. Components and interaction
- Buttons look clickable and say exactly what they do ("Save changes", not "Submit").
- Every interactive element has visible `:hover` and `:focus-visible` states. Touch targets at least 44×44px.
- Forms: visible labels (not placeholder-only), inline validation, error messages that say how to fix the problem.
- Loading: skeletons or spinners for waits above ~300ms. Empty states explain what to do next.
- Keep one consistent border-radius, shadow, and icon style across the product.

### 6. Responsive design
- Design the smallest screen first; add breakpoints only where the layout actually breaks.
- Use flexbox/grid with `gap`, relative units (`rem`, `%`, `clamp()`), and `min()/max()` over fixed pixel widths.
- Tables, code, and wide content scroll inside their own container; the page never scrolls sideways.
- Test at roughly 360px, 768px, 1280px.

### 7. Accessibility (non-negotiable baseline)
- Semantic HTML first (`button`, `nav`, `main`, `label`, headings in order), ARIA only when semantics aren't enough.
- Full keyboard operation, visible focus ring, meaningful `alt` text, respect `prefers-reduced-motion`.
- Don't disable zoom. Don't convey meaning by color alone.

### 8. Motion
- Motion should explain a change (open, expand, confirm), not decorate.
- Keep transitions 150–300ms with ease-out. Avoid animating every element on load.

## Avoiding "generic template" output
Generic UI comes from defaults used without a reason: identical rounded cards everywhere, gradient backgrounds as decoration, same shadow on everything, centered everything, filler marketing copy. For each such choice ask "what does this do for this specific user?" and keep only what has an answer. Spend visual boldness in one place (the hero, a key number, one illustration) and keep the rest quiet and disciplined.

## Writing the UI copy
Plain verbs, sentence case, user's vocabulary not the system's. Buttons name the action. Errors say what happened and how to fix it. Empty states invite the next action.

## How to explain to the user
When the user is learning, don't only give code: name the principle you applied ("I increased the gap between sections to separate groups — proximity principle") so they can reuse it. Match the user's language and keep technical terms in English.

## Further reading (load only when needed)
- `references/tokens.md`: ready-to-use spacing/type/color token examples (CSS variables + Tailwind)
- `references/review-checklist.md`: pre-delivery design critique checklist