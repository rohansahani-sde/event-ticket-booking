# Eventix Design System

All UI components in `/Frontend` must follow these design rules and use the Tailwind v4 theme tokens defined in `src/index.css`.

## 1. Visual Direction
Restrained, functional product design inspired by Linear, Stripe, and clean ticketing interfaces. Prioritise clarity, legibility, and predictable layout over decoration.

## 2. Color Palette & Theme Tokens
Defined in `src/index.css` via `@theme`. Use token utilities instead of arbitrary hex values or off-palette Tailwind colors.

- **Page background (`--color-bg` / `bg-bg`)**: `#fafaf9` (warm off-white)
- **Card / surface (`--color-surface` / `bg-surface`)**: `#ffffff`
- **Primary text (`--color-ink` / `text-ink`)**: `#1c1917`
- **Muted text (`--color-muted` / `text-muted`)**: `#57534e`
- **Borders (`--color-border` / `border-border`)**: `#e7e5e4`
- **Accent (`--color-accent` / `bg-accent`, `text-accent`)**: `#0f766e` (deep teal)
- **Accent hover (`--color-accent-hover` / `hover:bg-accent-hover`)**: `#115e59`

### Semantic Status Colors (Status Only)
- **Error / Destructive**: `--color-danger` (`#dc2626`), `--color-danger-hover` (`#b91c1c`), `--color-danger-bg` (`#fef2f2`), `--color-danger-border` (`#fecaca`)
- **Confirmed / Success**: `--color-success` (`#15803d`), `--color-success-bg` (`#f0fdf4`), `--color-success-border` (`#bbf7d0`)
- **Cancelled / Sold Out / Neutral**: `--color-neutral-status` (`#57534e`), `--color-neutral-bg` (`#f5f5f4`), `--color-neutral-border` (`#e7e5e4`)

### Disallowed Colors & Effects
- No purple, no indigo, and no gradients of any kind.
- No glassmorphism, backdrop blur, glow effects, heavy drop shadows, or hover lift/scale animations.

## 3. Typography
- **Font family (`--font-sans`)**: `Inter`, falling back to `system-ui, sans-serif` (loaded from Google Fonts in `index.html`).
- **Allowed weights**: `400` (`font-normal`), `500` (`font-medium`), `600` (`font-semibold`) only.
- **Hierarchy**:
  - Page title: `text-2xl font-semibold leading-tight tracking-tight text-ink`
  - Section title: `text-lg font-medium leading-snug text-ink`
  - Body copy: `text-sm leading-5` or `text-base leading-6`
- Keep text left-aligned across forms, cards, and headers.

## 4. Surfaces & Spacing
- **Cards**: `bg-surface border border-border rounded-lg` (1px border, 8px radius, little or no shadow).
- **Layout container**: `max-w-6xl mx-auto px-4 sm:px-6` with an 8px spacing scale (`p-4`, `p-6`, `gap-4`, `gap-6`, `py-8`).
- **Responsive range**: Must work cleanly from `360px` mobile width up to desktop.

## 5. Controls & Buttons
- **Buttons**: `h-10` (40px height), `rounded-lg` (8px radius), `text-sm font-medium`, visible keyboard focus ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2`), and clearly muted disabled state (`disabled:opacity-50 disabled:cursor-not-allowed`).
  - **Primary**: `bg-accent text-white hover:bg-accent-hover`
  - **Secondary**: `bg-surface text-ink border border-border hover:bg-neutral-bg`
  - **Destructive**: `bg-danger text-white hover:bg-danger-hover`
- **Inputs**: Accessible `<label>` paired via `htmlFor`/`id`, explicit `type` and `autoComplete` attributes, `h-10`, `rounded-lg`, `border-border`, `focus:border-accent`, and inline red error text underneath when invalid.

## 6. Icons & Copy
- **Icons**: Use `lucide-react` only when an icon adds functional meaning (e.g., mobile menu toggle, alert indicator). Keep a consistent size (`size={18}`) and stroke width (`strokeWidth={1.75}`). Never use decorative icons or icons inside colored circles.
- **Copy**: Plain, short, and specific (e.g., `"Sign in"`, `"Create account"`, `"Email"`, `"Password"`, `"No account? Create one"`).
- **Strict exclusions**:
  - No emojis anywhere in the UI.
  - No exclamation marks in UI copy.
  - No stock marketing slogans, big centered hero banners, decorative blobs/shapes, floating cards, or lorem ipsum.

## 7. Feedback & Accessibility
- Display form-level and field-level errors inline in red (`text-danger` or `Alert` component).
- Show explicit loading text on submitting buttons (e.g., `"Signing in..."`, `"Creating account..."`) and disable the button while pending.
