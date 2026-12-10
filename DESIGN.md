# DESIGN.md

Design system for both frontends: `dashboard/` (admin) and `bandor_dashboard/` (property managers and service providers).
Both apps use the same stack and the same theme file, so this one document covers both.

> **Status (2026-12-10):** this document records the **current** state and the **target** rules.
> No UI has been refactored to these rules yet. UI fixes are on hold until client feedback.
> Values marked **TBD** need a client decision first.

Practical how-to for building pages: see [UI_GUIDELINES.md](UI_GUIDELINES.md).

---

## 1. Stack

| Concern | Tool | Where |
|---|---|---|
| Framework | Next.js 15 (App Router), React, TypeScript | `src/app/` |
| Styling | Tailwind CSS v4 (CSS-first config, no `tailwind.config`) | `src/app/globals.css` |
| Components | shadcn/ui, style `new-york`, base color `slate` | `src/components/ui/`, `components.json` |
| Icons | `lucide-react` (also `react-icons` is installed) | — |
| Charts | `recharts` | — |
| Toasts | `react-hot-toast` (≈30 files) and `sonner` (1 file) | — |
| Fonts | Geist Sans / Geist Mono via `next/font` | `src/app/layout.tsx` |

The two apps' `globals.css` files are identical. Keep them that way: change one, copy the change to the other.

---

## 2. Design philosophy

A calm, professional SaaS tool (reference points: Linear, Vercel, Stripe). Users are admins, property managers and service providers doing daily work, so information and workflows come before decoration.

**Do:** clear hierarchy, one primary action per view, consistent spacing, semantic colors, subtle borders instead of heavy shadows.

**Avoid:** gradients, glassmorphism / `backdrop-blur` on content, large shadows, many accent colors, a card around every section, emoji icons, decorative animation.

---

## 3. Color tokens

Defined as CSS variables in `globals.css` (`:root` and `.dark`) and exposed to Tailwind through `@theme inline`.
Always use the token class (`bg-primary`, `text-muted-foreground`, `border-border`) instead of a hex value.

### Current tokens

| Token | Light value | Tailwind class | Use for |
|---|---|---|---|
| `--primary` | `#A327EE` | `bg-primary`, `text-primary` | Main actions, active nav, focus ring |
| `--primary-foreground` | `#FFFFFF` | `text-primary-foreground` | Text on primary |
| `--secondary` | `#FF9F00` (orange) | `bg-secondary` | Rare highlight only |
| `--background` | white | `bg-background` | Page background |
| `--foreground` | near-black slate | `text-foreground` | Body text |
| `--card` / `--popover` | white | `bg-card` | Surfaces |
| `--muted` | light slate | `bg-muted` | Subtle fills, table header, hover |
| `--muted-foreground` | mid slate | `text-muted-foreground` | Secondary text, labels, hints |
| `--accent` | light slate | `bg-accent` | Hover / selected rows |
| `--border`, `--input` | `#E5E7EB` | `border-border`, `border-input` | All borders |
| `--ring` | `#A327EE` | `ring-ring` | Focus outline |
| `--destructive` | red | `bg-destructive`, `text-destructive` | Delete, errors |
| `--chart-1…5` | purple, orange, … | `fill-chart-1` | Charts only |
| `--sidebar-*` | — | `bg-sidebar` … | Sidebar |

### Missing tokens (to add during the UI pass)

| Token | Purpose | Suggested value |
|---|---|---|
| `--success` / `--success-foreground` | Paid, approved, active | green (e.g. `#16A34A` / white) |
| `--warning` / `--warning-foreground` | Pending, past due | amber (e.g. `#D97706` / white) |
| `--info` / `--info-foreground` | Neutral notices | blue (e.g. `#2563EB` / white) |
| `--surface-subtle` | Main content area background (currently `#F8F9FA`) | `#F8F9FA` |

### ⚠️ Brand purple is not unified (TBD with client)

The token says `--primary: #A327EE`, but components hard-code other purples:

| Hex | Admin uses | User dashboard uses |
|---|---|---|
| `#8E25E3` | **321×** (main purple) | 41× |
| `#6B1294` | 23× | **362×** (main purple) |
| `#5B1B95`, `#781DC6`, `#580E7D`, `#2E0F59` | various | various |

**Target:** pick one brand purple with the client, put it in `--primary`, add at most one hover shade (e.g. `--primary-hover`), and replace every hard-coded purple with the token.

---

## 4. Typography

- **Font:** Geist Sans (`font-sans`) for UI, Geist Mono (`font-mono`) for IDs, amounts in tables and code.
- `public/fonnts.com-Degular_Variable.otf` exists but is not loaded (commented out in `layout.tsx`). Decide with the client whether it is the brand font.

### Target scale

| Role | Class | Weight |
|---|---|---|
| Page title | `text-2xl` (mobile `text-xl`) | `font-semibold` |
| Section title | `text-lg` | `font-semibold` |
| Card / dialog title | `text-base` | `font-semibold` |
| Body | `text-sm` | `font-normal` |
| Label, table header, meta | `text-xs` / `text-sm` | `font-medium` |
| Big stat number | `text-3xl` | `font-semibold` |

Rules: use only these four weights: `font-normal`, `font-medium`, `font-semibold`, and `font-bold` only for stat numbers if needed. No arbitrary sizes like `text-[13px]`.

Current state: `font-bold` (712×) and `font-semibold` (848×) are both used for headings; `text-4xl` appears on some pages. Normalize during the UI pass.

---

## 5. Spacing

Use Tailwind's 4px scale only. No arbitrary values like `p-[18px]`.

| Use | Value |
|---|---|
| Page padding | `p-4 sm:p-6 md:p-8` (already used in the main layout) |
| Gap between page sections | `space-y-6` / `gap-6` |
| Gap inside a card / form | `gap-4` |
| Gap between label and input | `gap-1.5` / `space-y-1.5` |
| Card padding | `p-4 sm:p-6` |
| Table cell padding | `px-4 py-3` |

---

## 6. Radius

Base token: `--radius: 0.625rem` (10px) → `rounded-sm` 6px, `rounded-md` 8px, `rounded-lg` 10px, `rounded-xl` 14px.

| Element | Class |
|---|---|
| Buttons, inputs, selects, dropdown items | `rounded-md` |
| Cards, tables, dropdown panels | `rounded-lg` |
| Dialogs, sheets | `rounded-xl` |
| Avatars, status dots, pills/badges | `rounded-full` |

Current state: admin mostly uses `rounded-xl`/`rounded-2xl`, user dashboard mostly `rounded-lg`; `rounded-3xl` also appears. Normalize to the table above.

---

## 7. Shadows and elevation

| Level | Class | Use |
|---|---|---|
| 0 | none + `border` | Cards, tables, page sections (default) |
| 1 | `shadow-xs` | Inputs, buttons (shadcn default) |
| 2 | `shadow-md` | Dropdowns, popovers |
| 3 | `shadow-lg` | Dialogs, sheets |

Do not use `shadow-2xl` (currently ~50 uses) or `backdrop-blur` on content (29 uses each app). Overlays may use `bg-black/50`.

---

## 8. Layout

| Part | Rule |
|---|---|
| Shell | Sidebar + header + scrollable main (`src/app/(main)/layout.tsx`, `ClientLayout.tsx`) |
| Header height | `h-16` (64px). Some places use `h-[68px]` / `h-[81px]`; unify. |
| Sidebar | shadcn `sidebar.tsx`; collapses to a sheet on mobile |
| Main area | `flex-1 overflow-auto min-w-0`, background `--surface-subtle` (`#F8F9FA`) |
| Content width | Full width for tables/dashboards; forms and settings max `max-w-3xl` |
| Breakpoints | Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 |

---

## 9. Components

Use `src/components/ui/*` (shadcn) for every control. Both apps have the same set:
`avatar, badge, button, calendar, card, checkbox, dialog, dropdown-menu, input, input-otp, label, pagination, popover, progress, radio-group, scroll-area, select, separator, sheet, sidebar, skeleton, sonner, switch, table, tabs, textarea, tooltip` (+ `command` in the user dashboard).

Current state: most screens bypass them. There are ~185 raw `<button>` tags in admin and ~240 in the user dashboard, compared with only 10 / 6 files importing `ui/button`.

### Status badge mapping (target)

| Meaning | Variant | Examples |
|---|---|---|
| Success | `success` | Paid, Approved, Active, Completed |
| Warning | `warning` | Pending, Past due, In review |
| Danger | `destructive` | Rejected, Failed, Suspended, Cancelled |
| Neutral | `secondary` / outline | Draft, Inactive |

Every badge shows text, not color alone.

---

## 10. Icons

- `lucide-react` only, for new code. `react-icons` exists in old code; replace gradually.
- Sizes: `size-4` inline / buttons, `size-5` nav and headers, `size-8`+ only for empty states.
- Icon-only buttons need `aria-label`.
- No emoji as UI icons.

---

## 11. Feedback

- **Toasts:** standardize on **one** library. `react-hot-toast` is used almost everywhere, so keep it and drop `sonner` (1 file) during the UI pass.
- **Loading:** `skeleton` for page/table loading, spinner (`Loader2` with `animate-spin`) inside buttons.
- **Empty state:** icon + one line + primary action.
- **Destructive actions:** confirm with a `dialog`.

---

## 12. Accessibility

- Semantic HTML (`button`, `nav`, `main`, `table`, `label`).
- Every input has a `<Label htmlFor>`.
- Visible focus: keep `outline-ring/50` from `globals.css`; never remove focus styles.
- Contrast ≥ 4.5:1 for body text.
- Dialogs use the shadcn `dialog` (focus trap, Esc to close).

---

## 13. Known inconsistencies (backlog for the UI pass)

1. Three-plus brand purples hard-coded; `--primary` token not used (see §3).
2. ~750 (admin) / ~1000 (user) hard-coded hex colors in class names.
3. Raw `<button>`s instead of `ui/button`.
4. Mixed radius (`rounded-lg` / `xl` / `2xl` / `3xl`) and heavy shadows (`shadow-2xl`).
5. `backdrop-blur` and a few gradients on content.
6. Two toast libraries.
7. Two icon libraries.
8. Header height varies (`h-16`, `h-[68px]`, `h-[81px]`).
9. **Bug:** `bandor_dashboard/src/app/ClientLayout.tsx` uses `bg-[F8F9FA]` (missing `#`), so the main background color is not applied.
10. Template branding ("ProjeXPro" / "ProjectPro") in titles, metadata and copy.
11. No success / warning / info tokens.
