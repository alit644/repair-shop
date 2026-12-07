# Design Tokens: Starter Examples

## CSS variables
```css
:root {
  /* spacing (4px base) */
  --space-1: 4px;  --space-2: 8px;   --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px;  --space-7: 48px; --space-8: 64px; --space-9: 96px;

  /* type scale */
  --text-xs: 0.75rem;  --text-sm: 0.875rem; --text-base: 1rem;
  --text-lg: 1.25rem;  --text-xl: 1.5rem;   --text-2xl: 2rem; --text-3xl: 3rem;
  --leading-body: 1.6; --leading-heading: 1.2;

  /* neutrals (adjust hue to match brand) */
  --gray-50:  #f8f9fa; --gray-100: #f1f3f5; --gray-200: #e3e6ea;
  --gray-400: #9aa1ab; --gray-600: #555d68; --gray-800: #22262b; --gray-900: #14171a;

  /* brand + semantic (pick ONE primary) */
  --primary: #2563eb; --primary-hover: #1d4ed8;
  --success: #15803d; --warning: #b45309; --danger: #b91c1c;

  /* shape */
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.06);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.08);
}

@media (prefers-color-scheme: dark) {
  :root { --gray-50: #14171a; --gray-900: #f8f9fa; /* remap the full scale */ }
}
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
```

## Tailwind mapping (tailwind.config)
Extend `theme` with the same values (colors, spacing, fontSize, borderRadius) instead of using arbitrary values like `p-[13px]`. If you catch yourself writing arbitrary values repeatedly, add a token.

## Rules of use
- Only use values from the scale. No one-off margins.
- Change a token, not 40 components.