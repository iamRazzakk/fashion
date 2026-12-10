# UI_GUIDELINES.md

Practical rules for adding or changing UI in `dashboard/` and `bandor_dashboard/`.
Tokens and the reasoning behind them are in [DESIGN.md](DESIGN.md). If the two files disagree, update both.

> UI refactoring is **on hold until client feedback**. Until then: follow these rules for **new** code, and do not mass-restyle existing pages.

---

## Before you build a page

1. Read the closest existing page in the same app and copy its structure.
2. Check `src/components/ui/` for the control you need before writing your own.
3. Check `src/features/*Api` for an existing RTK Query endpoint before adding one.
4. Do not add a new dependency if one already covers it (see DESIGN.md §1).

## Page skeleton

```tsx
export default function ExamplePage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Invoices</h1>
          <p className="text-sm text-muted-foreground">Track and pay your service invoices.</p>
        </div>
        <Button>New invoice</Button>
      </div>

      {/* Filters */}
      {/* Content: table / grid / form */}
    </div>
  );
}
```

- The main layout already adds page padding (`p-4 sm:p-6 md:p-8`). Do not add another outer padding.
- One primary button per page header. Other actions use `variant="outline"` or `"ghost"`.

## Do / Don't

| Do | Don't |
|---|---|
| `bg-primary text-primary-foreground` | `bg-[#8E25E3] text-white` |
| `text-muted-foreground` | `text-gray-500`, `text-[#6B7280]` |
| `border-border` (or just `border`) | `border-[#E5E7EB]` |
| `<Button variant="outline">` from `@/components/ui/button` | Raw `<button className="...">` |
| `rounded-md` controls, `rounded-lg` cards | `rounded-2xl`, `rounded-3xl` |
| `border` on cards, `shadow-md` only on floating panels | `shadow-2xl`, `backdrop-blur` |
| `lucide-react` icons, `size-4` / `size-5` | `react-icons`, emoji |
| `toast` from `react-hot-toast` | `sonner` |
| Tailwind scale (`p-4`, `gap-6`) | Arbitrary values (`p-[18px]`) |

When a color you need has no token, add the token to `globals.css` in **both** apps instead of hard-coding it.

## Forms

- `Label` + `Input`/`Select`/`Textarea` from `ui/`, stacked with `space-y-1.5`; fields separated by `space-y-4`.
- Validation: `react-hook-form` + `zod` (already installed). Show the error below the field in `text-xs text-destructive`.
- Submit button shows `Loader2` spinner and is `disabled` while the request runs.
- Toast on success; inline error or toast on failure (use the API's `message`).
- Settings and long forms: `max-w-3xl`.

## Tables

- Use `ui/table`. Wrap in `<div className="overflow-x-auto rounded-lg border">` so it scrolls on mobile instead of breaking the layout.
- Header: `text-xs font-medium text-muted-foreground`, cells `px-4 py-3 text-sm`.
- Numbers and amounts right-aligned; IDs in `font-mono`.
- Status column uses `Badge` with the mapping in DESIGN.md §9.
- Row actions in a `DropdownMenu` (icon button with `aria-label="Actions"`).
- Pagination with `ui/pagination` driven by the API's pagination info.

## States (required on every data view)

| State | Implementation |
|---|---|
| Loading | `Skeleton` rows / cards matching the final layout |
| Empty | Icon (`size-8 text-muted-foreground`), one sentence, primary action if one exists |
| Error | Short message + "Try again" button calling `refetch()` |
| Destructive action | `Dialog` confirmation naming the item |

## Dialogs and sheets

- `ui/dialog` for confirmations and short forms, `ui/sheet` for long side panels.
- Title + description + footer with Cancel (`outline`) and the action on the right.

## Responsive checklist

- [ ] No horizontal scroll at 375px width (except inside table wrappers).
- [ ] Header actions wrap below the title on mobile (`flex-col sm:flex-row`).
- [ ] Grids collapse: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.
- [ ] Touch targets at least 40px tall.
- [ ] Dialogs fit the screen (`max-h-[90vh] overflow-y-auto`).

## Accessibility checklist

- [ ] Every input has a label.
- [ ] Icon-only buttons have `aria-label`.
- [ ] Focus ring visible on all interactive elements.
- [ ] Status never shown by color alone.

## Before you finish

1. `npm run build` in the app you changed (it type-checks). Lint is skipped during the build, so run `npm run lint` separately.
2. Check the page at mobile, tablet and desktop widths.
3. If you change a token or add a shared component, update DESIGN.md.
4. If you change `globals.css`, copy the change to the other app.
