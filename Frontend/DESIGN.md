# Eventix Design System

All UI components in `/Frontend` must follow these design rules and use the Tailwind v4 theme tokens defined in `src/index.css`.

## 1. Visual Direction
Clean, high-contrast event-ticketing design combining deep navy structural anchors (`ink-950` / `ink-900` / `ink-800`), a soft cool blue-grey page background (`#e5ebf1`), crisp white cards, teal primary actions, and restrained gold highlights. Keep interfaces simple and free of visual noise.

## 2. Color Palette & Theme Tokens
Defined in `src/index.css` via `@theme`. Use token utilities instead of arbitrary hex values.

### Ink & Surfaces
- **Deep navy ink**: `--color-ink-950` (`#0a1626`), `--color-ink-900` (`#0f2236`), `--color-ink-800` (`#17314d`), `--color-ink-700` (`#244563`)
- **Page background (`bg-bg`)**: `#e5ebf1` (soft cool blue-grey)
- **Card / surface (`bg-surface`)**: `#ffffff`
- **Borders & dividers (`border-border`, `border-input-border`)**: `#cbd5e1`
- **Table header / hover**: `--color-table-head` (`#eef2f6`), `--color-table-hover` (`#f4f7fa`)
- **Skeleton loaders (`bg-skeleton`)**: `#d5dde6`
- **Disabled controls (`bg-disabled-bg`, `text-disabled-text`)**: `#e2e8f0` background, `#64748b` text
- **Muted empty-state icons (`text-icon-muted`)**: `#94a3b8`
- **Primary text on light (`text-ink`)**: `#0f172a`
- **Muted text on light (`text-muted`)**: `#475569`
- **Muted text on dark (`text-on-dark-muted`)**: `#cbd5e1`

### Brand Accents
- **Primary teal (`bg-accent`, `hover:bg-accent-hover`)**: `#0f766e` (hover `#115e59`)
- **Light teal on dark surfaces (`text-accent-light`)**: `#5eead4`
- **Gold highlight (`text-gold-500`, `border-gold-500`, `bg-gold-500`, `bg-gold-100`)**: `#d9a441` and `#faf1dc` (used sparingly for date-block month text, active nav underline, focus accents, and logo mark)

### Category Pills (`getCategoryStyle` in `src/utils/formatters.js`)
Small rounded pills (`12px` text, soft tinted background, darker text):
- **Concert**: `#9f1239` on `#ffe4e6`
- **Conference**: `#075985` on `#e0f2fe`
- **Sports**: `#166534` on `#dcfce7`
- **Theatre**: `#92400e` on `#fef3c7`

### Semantic Status Pills
- **Confirmed / Success**: `#166534` on `#dcfce7` (`--color-success`, `--color-success-bg`)
- **Cancelled / Started / Neutral**: `#475569` on `#e2e8f0` (`--color-status-cancelled-text`, `--color-status-cancelled-bg`)
- **Sold out / Error**: `#991b1b` on `#fee2e2` (`--color-danger`, `--color-danger-bg`)
- **Low seats (`Only N left`)**: `#92400e` on `#fef3c7` (`--color-warning`, `--color-warning-bg`)

### Gradients, Shadows & Disallowed Effects
- A single subtle vertical gradient (`bg-gradient-to-b from-ink-900 to-ink-800`) is used **only** for dark page header bands. No other gradients anywhere.
- **Shadows**: cards use `shadow-sm`; clickable cards transition to `shadow-md` and a slightly darker border on hover; dialogs use `shadow-xl`. No hover lift or scale animations.
- No emojis, purple or indigo, rainbow/multi-colour gradients, glassmorphism, neon glows, lorem ipsum, exclamation marks, or marketing slogans.

## 3. Typography
- **Font family (`--font-sans`)**: `Inter`, falling back to `system-ui, sans-serif`.
- **Allowed weights**: `400` (`font-normal`), `500` (`font-medium`), `600` (`font-semibold`) only.
- **Hierarchy**:
  - Page title: `text-2xl font-semibold leading-tight tracking-tight`
  - Section title: `text-lg font-medium leading-snug`
  - Body copy: `text-sm leading-5` or `text-base leading-6`
- Keep text left-aligned across forms, cards, and headers.

## 4. Surfaces, Date Blocks & Spacing
- **Date block**: A `56px` (`w-14 h-14`) `bg-ink-900` rounded square (`8px` radius, `border border-ink-700`) with the 3-letter month in small uppercase `text-gold-500` on top and the day number in large semibold `text-white` below.
- **Cards**: `bg-surface border border-border rounded-lg shadow-sm`.
- **Dialogs**: `bg-surface rounded-xl shadow-xl` over an `ink-950` backdrop at 60% opacity (`bg-ink-950/60`).
- **Layout container**: `max-w-6xl mx-auto px-4 sm:px-6` with an 8px spacing scale, responsive from `360px` up to desktop.

## 5. Controls & Buttons
- **Buttons**: `h-10` (40px height), `rounded-lg` (8px radius), `text-sm font-medium`, visible keyboard focus ring, muted disabled state (`bg-disabled-bg text-disabled-text`).
  - **Primary**: teal `#0f766e` with white text (hover `#115e59`)
  - **Secondary**: white surface with `#cbd5e1` border
  - **Destructive**: white surface with red text (`#991b1b`) and red-tinted hover (`#fee2e2`)
  - **Dark outline**: transparent with `border-ink-700` and white text on dark surfaces
- **Inputs**: White surface, `border-input-border` (`#cbd5e1`), teal focus ring, accessible `<label>`, inline red error text underneath when invalid.

## 6. Icons (`lucide-react`)
Use **only** these icons at size `16` or `18`, stroke width `1.75`, never decorative:
`MapPin`, `Clock`, `Search`, `SlidersHorizontal`, `X`, `Check`, `ArrowLeft`, `LogOut`, `Menu`, `Plus`, `Pencil`, `Trash2`, `Ticket`.
