# Table Components Refactor Spec

Scope: `components/DataList.tsx`, `components/MatchList.tsx`, `components/CityDirectory.tsx`, `components/CityView.tsx`, `components/CityViewSkeleton.tsx`, `components/ViewTabs.tsx`.

Companion to `specs/TABLE_ANALYSIS.md` (current-state inventory).

---

## North star

Rebuild table chrome from scratch as a **single, tightly-knit component family** — `DataView` — that owns the filter row, tab switcher, count display, table body, accordion footer, and tier-aware breakpoints. Engine: **TanStack Table v8** (`@tanstack/react-table`, headless). Skeletons: **shadcn `Skeleton`** primitive. Preserve every existing pixel of current styling — no visual diff for users.

- New dep: `@tanstack/react-table` (subject to supply-chain hardening, see below).
- Add shadcn `Skeleton` (copied into repo per shadcn convention — no runtime dep).
- Existing deps already present: `clsx`, `tailwind-merge`, `class-variance-authority`, Tailwind 3.
- Render as `<div>`-based table to keep row-level `<Link>` (click-the-row navigation). TanStack used **headless** only.

---

## Visual contract — design elements

Complete enumeration of every visual element required by the rebuild. Source of truth for a from-scratch implementation. Reference no existing code — match this contract directly.

### Color tokens (from `tailwind.config.ts`)

| Token              | Hex        | Use                                                  |
|--------------------|------------|------------------------------------------------------|
| `ink`              | `#0A0A0A`  | Primary text, thick borders, active tab bg           |
| `muted`            | `#5C5C5C`  | Secondary text, sub-labels                            |
| `rule`             | `#E5E5E5`  | Row dividers, default borders, skeleton bar fill, hover bg (40% alpha) |
| `cobalt`           | `#1B3FCC`  | Section eyebrows / category labels                    |
| `impact.low`       | `#2F7D3A`  | Low impact text                                       |
| `impact.med`       | `#C77D11`  | Medium impact text                                    |
| `impact.high`      | `#B71C1C`  | High impact text                                      |
| Badge tint low     | `#E9F4EB`  | Low badge bg                                          |
| Badge tint med     | `#FFF2DD`  | Med badge bg                                          |
| Badge tint high    | `#FEEEEE`  | High badge bg                                          |
| `white`            | `#FFFFFF`  | Page bg, inactive tab bg, tooltip bg                  |

No dark mode. Single light palette only. `color-scheme: light` in `:root`.

### Typography

Two families, registered via Next `next/font`:

| Family    | CSS var              | Stack                                          | Use                              |
|-----------|----------------------|------------------------------------------------|----------------------------------|
| `display` | `var(--font-fraunces)` | Fraunces, ui-serif, Georgia, serif           | Date headlines, page H1, city names |
| `sans`    | `var(--font-inter)`    | Inter, ui-sans-serif, system-ui, sans-serif  | All body, labels, controls       |

Default body uses sans. Display only for explicit headings.

Type ramp used in tables (mobile → desktop):

| Role                    | Size                                        | Weight     | Tracking          | Family    |
|-------------------------|---------------------------------------------|------------|-------------------|-----------|
| Page H1 (e.g., "Browse every host city.") | `text-[44px]` → `md:text-7xl`  | `font-bold` | `tracking-tighter` | display   |
| Hero blurb              | `text-[15px] md:text-lg`                    | normal     | normal            | sans      |
| Section eyebrow         | `text-[11px] md:text-xs`                    | `font-semibold` | `uppercase tracking-widest` | sans |
| Table header cell       | `text-[11px]`                               | `font-semibold` | `uppercase tracking-widest` | sans |
| Date headline (mobile)  | `text-[28px]`                               | `font-bold`   | `tracking-tight` | display   |
| Date headline (desktop md+) | `text-2xl md:text-lg`                    | `font-bold`   | `tracking-tight` | display   |
| City name (list, mobile)| `text-[28px]`                               | `font-bold`   | `tracking-tight` | display   |
| City name (list, desktop)| `text-2xl`                                 | `font-bold`   | `tracking-tight` | display   |
| Match label (mobile)    | `text-[15px]`                               | `font-semibold` | normal           | sans      |
| Match label (desktop)   | `text-sm`                                   | `font-semibold` | normal           | sans      |
| Sub-label / kickoff line| `text-xs md:text-[11px]`                    | normal     | normal            | sans      |
| Tertiary line (mobile)  | `text-xs`                                   | normal     | normal            | sans      |
| Impact-window primary   | `text-[13px] md:text-xs`                    | `font-semibold` | normal           | sans      |
| Impact-window secondary | `text-[11px] md:text-[10px]`                | normal     | normal            | sans      |
| Tab label (≥sm)         | `text-xs sm:text-sm`                        | `font-medium` (`font-semibold` when active) | normal | sans |
| Accordion count text    | `text-xs md:text-sm`                        | normal (count value `font-semibold`) | normal | sans |
| Accordion button        | `text-sm`                                   | `font-semibold` | normal           | sans      |
| Badge label             | `text-xs`                                   | `font-semibold` | `uppercase tracking-wide` | sans |
| Tooltip body            | `text-[11px]`                               | `font-medium` | `normal-case tracking-normal` | sans |

All `leading-none` on date headlines + page H1. `leading-[1.04]` on H1 mobile, `leading-[0.95]` desktop. Other text default leading.

### Spacing

Page/section padding: `px-5 md:px-8 lg:px-16`, vertical `py-5 md:py-6` (chrome row), `py-8 md:py-12` (panel), `py-10 md:py-12 lg:py-24` (hero).

Row spacing: `py-5` (data row), `py-4` (header row), gap `gap-4` between cells in grid.

Mobile card internal gaps: `gap-3` (primary↔trailing top row), `space-y-2` (secondary rows), `mt-3` between primary and secondary cluster, `mt-2` between sub-lines, `pt-2`/`pt-3` after dashed divider.

Filter+chrome row: `gap-3 sm:gap-4 md:gap-5` (between groups), inner filter cluster `gap-2 sm:gap-3 md:gap-4`.

### Borders

| Element              | Class                              | Notes                                  |
|----------------------|------------------------------------|----------------------------------------|
| Table top edge       | `border-t-2 border-ink`            | 2px solid ink, dramatic table cap      |
| Header bottom        | `border-b border-rule`             |                                        |
| Row bottom           | `border-b border-rule`             | every row, including last              |
| Header chrome row    | `border-y border-rule`             | both top + bottom                      |
| Hero section bottom  | `border-b border-rule`             |                                        |
| Tab segmented box    | `border border-rule`               | outer wrap                              |
| Tab divider          | `border-l border-rule`             | between buttons, `i > 0` only          |
| Filter dashed mobile | `border-t border-dashed border-rule` + `pt-3` | mobile-only impact-window separator |
| Accordion button     | `border border-ink`                | 1px, hover swaps to filled             |
| Badge                | no border, tinted bg only          |                                        |
| Tooltip              | `border border-ink`                |                                        |

No rounded corners anywhere. Sharp 0px radius across all elements (override shadcn `rounded-md` defaults).

### Shadow

Tooltip only: `shadow-lg`. Nothing else has a shadow.

### Z-layers

| Layer            | z-index | Element                          |
|------------------|---------|----------------------------------|
| Accordion footer | `z-50`  | "Show all / Show less" cluster   |
| Tooltip          | `z-40`  | Impact tooltip span              |
| Row hover state  | auto    | default stacking                 |
| Body             | `z-0`   | default                          |

### Animation / transition

| Element  | Property              | Duration            |
|----------|-----------------------|---------------------|
| Tooltip  | `transition-opacity`  | default (150ms)     |
| Skeleton | `animate-pulse`       | Tailwind default    |
| Tab active swap | none (instant)  | —                   |
| Row hover | none on bg, default (`hover:bg-rule/40`) | instant |

No motion-reduce variants currently. Add `motion-reduce:transition-none` where transitions exist when accessibility pass lands.

---

### Element specs

#### 1. Page header (above tables)

- Hero section: `border-b border-rule px-5 py-10 md:px-8 md:py-12 lg:px-16 lg:py-24`.
- Eyebrow: `text-[11px] font-semibold uppercase tracking-widest text-cobalt md:text-xs`. e.g., "Host cities".
- H1: `mt-3 font-display text-[44px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-7xl md:leading-[0.95]`.
- Blurb: `mt-4 max-w-2xl text-[15px] leading-[1.5] text-muted md:mt-6 md:text-lg md:leading-7`.

#### 2. Filter + tabs + count row (chrome)

Container: `flex flex-col gap-3 border-y border-rule px-5 py-5 sm:gap-4 md:flex-row md:items-center md:gap-5 md:px-8 md:py-6 lg:px-16`.

Direction: stacked column on mobile, row on `md+`. Wraps if needed.

Children order:
1. **Filter** (optional, left): small-caps label + control. Stack→row at `sm`.
2. **Trailing group** (right, `md:ml-auto`): tabs + count side-by-side. Stack→row at `sm`.

When no filter: trailing group sits left at all sizes, count gets its own `md:ml-auto`.

#### 3. Filter

- Label: `text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs`. E.g., "Your city".
- Stack→row at `sm` (`flex-col sm:flex-row sm:items-center sm:gap-3 md:gap-4`).
- Control component is consumer-provided (e.g., `CityFilter` dropdown).

#### 4. Tab switcher

- Container: `flex w-full items-stretch border border-rule sm:w-auto md:inline-flex`. Full width <sm, inline auto sm+.
- Item count: 3 (List, Calendar, Map). Icons: `lucide-react` `List`, `CalendarDays`, `MapPin`.
- Button base: `flex flex-1 items-center justify-center gap-1 px-2 py-2 text-xs font-medium sm:flex-none sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm md:px-5 md:py-3`.
- Active state: `bg-ink font-semibold text-white`. Inactive: `bg-white text-ink`.
- Divider between buttons (i > 0): `border-l border-rule`.
- Icon: `size-4 strokeWidth=1.5`. Label hidden `<sm`, visible `sm+`.
- A11y: `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `tabIndex={active ? 0 : -1}`. Arrow-Left/Right/Home/End keyboard nav. Focus follows selection.

#### 5. Count display

- Text: `text-xs text-muted md:text-sm`.
- Pattern: "Showing **N matches**" (count value `font-semibold text-ink`).
- Subtitle variant: "**N cities** · Alphabetical host-city directory" (CityDirectory).
- Placement: right-of tabs. Either inside trailing group or with explicit `md:ml-auto`.

#### 6. Panel wrapper (the view container)

- `<section role="tabpanel" id aria-labelledby class="w-full overflow-x-hidden px-5 py-8 md:px-8 md:py-12 lg:px-16">`.
- Renders only when active view matches.

#### 7. Table wrapper

- Outer: `border-t-2 border-ink`, attributes `data-data-table` (for tooltip dismiss event scope) + `data-tooltip-boundary` (for tooltip clamp boundary).
- Header row (`role="row"`):
  - `hidden md:grid md:items-center md:gap-4 border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted`.
  - Grid template: CSS var `var(--gtc)`.
  - Each header cell: `role="columnheader"`, alignment per column (default left, `text-right` when right-aligned), visibility per column (`hidden lg:block` / `hidden xl:block`).
- Data row (`role="row"`):
  - Wrapper: `block border-b border-rule py-5 text-ink`. When linked: same + `hover:bg-rule/40`, wrapped in `next/link <Link>`.
  - Mobile card inside row: `md:hidden`.
  - Desktop grid inside row: `hidden md:grid md:items-center md:gap-4 md:pr-4`.
  - Cells: `min-w-0` + alignment + visibility classes.

#### 8. Mobile card composition

Inside a `md:hidden` block within each row:

```
┌────────────────────────────────┬──────────────┐
│ [primary slot]                 │ [trailing]   │  flex justify-between gap-3
│ ↳ date headline / city name    │ ↳ Impact badge
├────────────────────────────────┴──────────────┤
│ [secondary slots, stacked]                    │  mt-3 space-y-2
│ ↳ match label + location                       │
│   ↳ stadium · capacity                         │
│   ↳ dashed-divider                             │
│   ↳ impact window + kickoff line              │
└───────────────────────────────────────────────┘
```

Primary: top-left, takes remaining width (`min-w-0 flex-1`). Trailing: top-right, `shrink-0`. Secondary stacks below with `mt-3 space-y-2`.

#### 9. Cell content patterns

**Date cell**
- Mobile: `font-display text-[28px] font-bold leading-none tracking-tight` + day-of-week sub `text-xs font-medium text-muted mt-1`.
- Desktop: `font-display text-2xl font-bold leading-none tracking-tight md:text-lg`.

**Match label cell**
- Title: `truncate text-[15px] font-semibold md:text-sm`. Format: `${team1} vs ${team2}`.
- Sub: `text-xs text-muted md:text-[11px] mt-0.5`. Format: `${stadium.city}, ${stadium.metro.state}`.
- Mobile extra: `text-xs text-muted md:hidden mt-0.5`. Format: `${stadium.name} · ${capacity.toLocaleString()} cap`.

**Impact window cell**
- Primary: `truncate text-[13px] font-semibold md:text-xs`. Format: `${arrival} → ${egressClear} ${tzLabel}`.
- Secondary: `truncate text-[11px] text-muted md:text-[10px] mt-0.5`. Format: `Kickoff ${kickoff} · Egress clear ${egress}`.

**City cell** (CityDirectory)
- Name: `font-display text-2xl font-bold leading-none tracking-tight` (desktop) / `text-[28px]` (mobile).
- Region (separate column at xl): `text-sm text-muted`. Format: `${state}`.
- Stadiums: `text-sm text-muted`. Format: first 2 joined by `, ` + " +N" if more.
- Matches: `text-sm font-semibold text-ink`. Format: `${count}` (desktop) / `${count} matches` (mobile).
- Date range: `text-sm text-muted`. Format: `${monShortDayFirst} – ${monShortDayLast}`.

**Stage cell** (MatchList xl-only)
- `min-w-0 truncate text-sm md:text-xs`. Format: `${stage.name}`.

**Day cell** (MatchList xl-only)
- `min-w-0 text-sm md:text-xs`. Format: `${dayOfWeek}` (Mon/Tue/etc).

#### 10. Impact badge

- Wrapper: `relative inline-flex` (positioning anchor for tooltip).
- Badge: `inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold uppercase tracking-wide`, tone-based bg + fg per token table.
- Inner dot: `<span class="size-1.5 rounded-full" style="bg=currentColor">`.
- Label: "Low" | "Medium" | "High".
- Cursor: `cursor-default` (no longer click-triggered).
- `aria-describedby="impact-tooltip"` when tooltip text present.

#### 11. Tooltip

- Span absolute, positioned by placement class:
  - bottom: `left-1/2 top-full -translate-x-1/2 mt-2`.
  - top: `left-1/2 bottom-full -translate-x-1/2 mb-2`.
- Box: `pointer-events-none w-max rounded-none border border-ink bg-white px-3 py-2 text-left text-[11px] font-medium normal-case tracking-normal text-ink shadow-lg transition-opacity overflow-y-auto`.
- z-index: `z-40`.
- Visibility: `opacity-0` default, `opacity-100` when open. Transition default duration.
- Body text: `whitespace-pre-line`. Content: `[reason, details].filter(Boolean).join("\n\n")`.

**Behavior**
- Triggers: `onPointerEnter`/`onFocus` open (100ms delay), `onPointerLeave`/`onBlur` close (150ms delay), touch tap = open + 3s auto-hide.
- Clamping: width `min(280px, effectiveBoundaryWidth)`, height `min(natural, effectiveBoundaryHeight)`, horizontal shift to keep tooltip inside boundary. Vertical flip top↔bottom based on available space.
- Boundary: intersection of `[data-tooltip-boundary]` rect and viewport rect (minus 12px gutter).
- Dismiss: ESC, outside-click, `data-table:dismiss-tooltips` CustomEvent (fired by accordion button click).
- Recompute on `scroll`, `resize`, `ResizeObserver` of boundary.

#### 12a. Match detail two-column table (`MatchDetail`)

Lives at `/match/[id]`. Renders a definition-list of facts for a single match: Date · Kickoff · Impact window · Gates open · Estimated end · Stadium capacity. Plus a sibling "Traffic impact" card on desktop.

**Layout switch:**
- **Mobile (`<md`)**: each row is a **vertical** pair — label on top, value below. Label small-caps, value larger. Rows stacked, separated by `border-b border-rule pb-4`.
- **Desktop (`md+`)**: each row is a **horizontal** pair — label left (`w-40 shrink-0`), value right (flex auto). Row direction switches via `md:flex-row md:items-baseline md:gap-6`.

**Row shape:**

```
mobile (<md)                       desktop (md+)
─────────────────                  ─────────────────────────────────────
KICKOFF                            KICKOFF        18:00 PT
18:00 PT                           ─────────────────────────────────────
─────────────────                  IMPACT WINDOW  14:00 → 22:30 PT
IMPACT WINDOW                      ─────────────────────────────────────
14:00 → 22:30 PT                   GATES OPEN     16:30 PT
─────────────────
```

**Container** (outer page section after H1):

`grid gap-8 border-t-2 border-ink pt-6 md:mt-12 md:grid-cols-2 md:gap-12 md:pt-8`.

Two columns at `md+`: left = `<dl>` of rows; right = "Traffic impact" card with badge + explanation.

**Each row** (`Row` component):

```
<div class="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
  <dt class="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
    {label}
  </dt>
  <dd class="text-[15px] text-ink md:text-base">
    {value}
  </dd>
</div>
```

**Tokens:**
- Label: 11px Inter 600 uppercase tracking-widest muted (→ 12px at `md`).
- Value: 15px Inter regular ink (→ 16px at `md`).
- Divider: `border-b border-rule pb-4` between rows.
- Label slot at `md+`: `w-40 shrink-0` (160px fixed lane).

**Sizing contract reuse:**
- Label `shrink-0` prevents overlap into value cell.
- Value `flex-1` (implicit) takes remaining space.
- Long values (e.g., timezone strings) wrap by default — `<dd>` has no `truncate`. If overlap risk grows, add `min-w-0 break-words`.

**Sibling "Traffic impact" card** (desktop right column / mobile below dl):
- Border box `border border-rule p-5 md:p-8`.
- Eyebrow "Traffic impact" (11px small-caps muted).
- `<ImpactBadge>` below.
- Explanation paragraph + scoring methodology footnote (text-xs muted, top-bordered).

**Refactor goals:**
- Replace ad-hoc `<Row>` helper with a typed `MatchDetailList` component that takes `Array<{ label: string; value: ReactNode }>` and renders the dl.
- Time-formatting (`convertTime`) lifted into the data prep, not inside the row component (drop `MatchDetailsClient` indirection).
- Sibling impact card extracted into `MatchImpactCard` for clarity.
- A11y: real `<dl>`/`<dt>`/`<dd>` semantics retained.
- Styling lifted verbatim — no visual diff.

**Why this lives in the table-refactor spec:**
Same design tokens (small-caps label, hairline divider, sharp corners, ink + muted palette, Inter ramp). Same responsive switch principle (mobile = vertical pairs, desktop = horizontal pairs). Single source of truth for "label + value" pattern across the app.

---

#### 12b. Accordion footer (MatchList only)

- Container: `relative z-50 flex items-center justify-between gap-4 py-5`.
- Count text (left): `text-xs text-muted md:text-sm`. Format: `Showing <strong class="font-semibold text-ink">${visible} of ${total}</strong>`.
- Button (right): `inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white`.
- Button label + icon: `Show all ${total}` + `<ChevronDown size-4 strokeWidth=1.5>` (collapsed) ⇄ `Show less` + `<ChevronUp ...>` (expanded).
- Threshold: 8 rows initial.
- On click: dispatch `new CustomEvent("data-table:dismiss-tooltips")` on `[data-data-table]` ancestor, then toggle.

#### 13. Skeleton (loading state)

- Chrome row mirrors real chrome: filter bar (`h-3 w-16` label + `h-12 w-full md:w-[280px]` control) | tabs bar (`h-11 w-full md:w-[280px]`) + count bar (`h-3 w-28`).
- Container styling matches real chrome (`border-y border-rule px-5 py-5 md:px-8 md:py-6 lg:px-16`).
- Body: `border-t-2 border-ink`. Header bar: `hidden h-10 border-b border-rule md:block`.
- Row placeholder: `border-b border-rule py-5 md:flex md:items-center md:gap-4`.
  - Date column: `h-7 w-20` + `mt-2 h-3 w-12`.
  - Mobile-only trailing: `md:hidden h-6 w-16`.
  - Day/stage/etc cells: thin `h-4 w-Xpx` bars per column.
  - Mobile-only dashed-divider block: `border-t border-dashed border-rule pt-3 md:hidden` + 2 thin bars.
- Bar primitive: `<div class="animate-pulse bg-rule" aria-hidden>`.
- Wrapper carries `aria-hidden="true"` to skip a11y tree.

#### 14. CSS variables (responsive grid)

In `app/globals.css`:

```css
[data-data-table] { --gtc: var(--gtc-md); }
@media (min-width: 1024px) { [data-data-table] { --gtc: var(--gtc-lg); } }
@media (min-width: 1280px) { [data-data-table] { --gtc: var(--gtc-xl); } }
```

Per-table `--gtc-md`, `--gtc-lg`, `--gtc-xl` set inline via `style` on the table wrapper, computed from column defs (`meta.gridWidth` + `meta.showFrom`).

---

## Design principles

1. **Tabs, table, and skeleton share one breakpoint contract.** A column visible at `md` and a tab inline at `md` come from the same tier token. No drift.
2. **Tabs always present.** Every table view has the List / Calendar / Map switcher. Tabs are part of `DataView`, not an external wrapper.
3. **Accordion is per-consumer.** Only `MatchList` enables it. `DataView` exposes a `collapsible` prop; `CityDirectory` omits it.
4. **Column defs are the single source of truth.** Header, desktop cell, mobile card slot, skeleton placement, and grid template all derive from the same `ColumnDef[]`.
5. **Composition over props soup.** `DataView` exposes named subcomponents (`DataView.Filter`, `DataView.Tabs`, `DataView.Count`, `DataView.Body`) so call sites compose freely without growing a wide prop API.

Non-goals: TanStack's `<table>` rendering helpers; visual regressions; standalone reusable `Tabs` library.

---

## Breakpoint contract

Tailwind default tokens — `sm` / `md` / `lg` / `xl` (`tailwind.config.ts` uses defaults).

| Tier              | Tailwind | Range            | Table layout                          | Tab layout                                | Chrome row (filter + tabs + count)                                       |
|-------------------|----------|------------------|---------------------------------------|-------------------------------------------|--------------------------------------------------------------------------|
| **Mobile**        | (base)   | `< 640px`        | Card (no grid)                        | Full-width, icon-only, equal-flex         | **2 rows**: filter on top, tabs+count below. `flex-col`.                  |
| **Large mobile**  | `sm`     | `640 – 767px`    | Card                                  | Inline auto-width, icon + label           | **2 rows** still. Direction unchanged; tighter gaps (`sm:gap-4`).         |
| **Tablet**        | `md`     | `768 – 1023px`   | **All columns** visible, narrow scale | Inline auto, count + tabs in same row     | **1 row**: filter left, tabs+count right (`md:flex-row md:ml-auto`).      |
| **Desktop**       | `lg`     | `1024 – 1279px`  | All columns, comfortable widths       | Inline (unchanged)                        | **1 row**. Padding step (`lg:px-16`).                                     |
| **Large desktop** | `xl`     | `≥ 1280px`       | All columns, widest                   | Inline (unchanged)                        | **1 row**. Unchanged.                                                     |

Chrome row tracks the same `sm`/`md`/`lg`/`xl` token system as the table. Direction switch (col → row) happens at `md` — same tier where the table flips card → grid.

Three responsive transitions, all using Tailwind defaults:
- **`md`** (768px) — table card → grid **AND** chrome stacked-col → single-row. Same breakpoint, no drift.
- **`sm`** (640px) — tab labels reveal (icon-only → icon + label) and chrome internal gaps tighten. Direction unchanged.
- **`lg`** (1024px) — table reveals `showFrom: "lg"` columns, chrome padding bumps to `lg:px-16`.

Classes (`hidden md:grid`, `sm:inline`, `md:flex-row`) live directly in `DataView`/`DataTable` source — no separate constants file.

---

## Component family: `DataView`

Single export, compound API. Render shape:

```tsx
<DataView view={view} onViewChange={setView}>
  <DataView.Header>
    <DataView.Filter>             {/* optional, left side */}
      <CityFilter ... />
    </DataView.Filter>
    <DataView.Tabs items={VIEW_TABS} />
    <DataView.Count>
      Showing <strong>{filtered.length} matches</strong>
    </DataView.Count>
  </DataView.Header>

  <DataView.Panel value="list">
    <DataTable
      data={matches}
      columns={matchColumns}
      getRowId={(m) => m.id}
      rowHref={(m) => `/match/${m.id}`}
      collapsible={{ initial: 8 }}   // MatchList only; omit for CityDirectory
    />
  </DataView.Panel>
  <DataView.Panel value="calendar"><MatchCalendar matches={filtered} /></DataView.Panel>
  <DataView.Panel value="map"><MatchMapClient matches={filtered} /></DataView.Panel>
</DataView>
```

### `DataView` (root)

```ts
type DataViewProps<K extends string> = {
  view: K;
  onViewChange: (k: K) => void;
  children: ReactNode;
};
```

- Owns `view` state via controlled props (call site stores in URL or local state).
- Provides view value to `DataView.Tabs` and `DataView.Panel` via React context — no prop drilling.
- Renders no DOM of its own beyond a `<div>` wrapper with `w-full overflow-x-hidden`.

### `DataView.Header`

```ts
type HeaderProps = { align?: "end" | "between"; children: ReactNode };
```

Layout container:
- Wrapper: `flex flex-col gap-3 border-y border-rule px-5 py-5 sm:gap-4 md:flex-row md:items-center md:gap-5 md:px-8 lg:px-16 md:py-6`.
- `align="between"` (default when call site has a filter): first child anchors left, last child group gets `md:ml-auto`.
- `align="end"` (no filter): all children right-aligned starting at `md`.
- No `React.Children` inspection. Call site declares intent via prop.

### `DataView.Filter`

```ts
type FilterProps = { label?: string; children: ReactNode };
```

- Labeled cluster: small-caps label (`text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs`) above/left of children.
- Stack→row at `sm` (`flex-col sm:flex-row sm:items-center sm:gap-3 md:gap-4`).
- Replaces the duplicated "Your city" markup currently appearing twice in `CityView`.

### `DataView.Tabs`

```ts
type TabItem<K extends string> = { key: K; label: string; icon: LucideIcon };
type TabsProps<K extends string> = { items: TabItem<K>[] };
```

- Reads `view` + `onViewChange` from `DataView` context.
- Segmented button group styling lifted verbatim from current `ViewTabs`:
  - Container: `flex w-full items-stretch border border-rule sm:w-auto md:inline-flex`.
  - Buttons: `flex flex-1 items-center justify-center gap-1 px-2 py-2 text-xs font-medium sm:flex-none sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm md:px-5 md:py-3`.
  - Active: `bg-ink font-semibold text-white`. Inactive: `bg-white text-ink`.
  - Divider: `border-l border-rule` on i > 0.
- A11y: `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls={panelId(key)}`, `id={tabId(key)}`. Arrow-Left / Arrow-Right / Home / End navigation. Focus follows selection.
- Default `VIEW_TABS` constant exported alongside: `[{ key: "list", label: "List", icon: List }, { key: "calendar", label: "Calendar", icon: CalendarDays }, { key: "map", label: "Map", icon: MapPin }]`. All three table consumers use the same constant — no divergence.

### `DataView.Count`

```ts
type CountProps = { children: ReactNode };
```

- `text-xs text-muted md:text-sm`.
- Auto-placed by `DataView.Header` (right side, after tabs).

### `DataView.Panel`

```ts
type PanelProps<K extends string> = { value: K; children: ReactNode };
```

- Reads `view` from context; renders children only when `view === value`.
- Wrapper: `<section role="tabpanel" id={panelId(value)} aria-labelledby={tabId(value)} className="w-full overflow-x-hidden px-5 py-8 md:px-8 lg:px-16 md:py-12">`.
- Replaces the three sibling conditional renders currently in `CityView` / `CityDirectory`.

---

## Component: `DataTable<Row>` (the grid body)

TanStack-backed div-rendered table. Used inside `<DataView.Panel value="list">`.

```ts
import {
  useReactTable,
  getCoreRowModel,
  type ColumnDef,
} from "@tanstack/react-table";

type MobileSlot = "primary" | "secondary" | "trailing" | "hidden";
type ColumnAlign = "left" | "right" | "center";

type DataTableColumnMeta = {
  gridWidth: string;                // grid track expression
  align?: ColumnAlign;
  showFrom?: "md" | "lg" | "xl";    // default "md"
  mobileCell?: (row: Row) => ReactNode; // if returns node, included in card. omit → not on mobile
  cellClassName?: string;
};

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> extends DataTableColumnMeta {}
}

type DataTableProps<Row> = {
  data: Row[];
  columns: ColumnDef<Row>[];
  getRowId?: (row: Row) => string;   // default: row index
  rowHref?: (row: Row) => string | undefined;
  collapsible?: { initial: number };  // accordion; MatchList only
  empty?: ReactNode;
};
```

### Sizing contract — no column overlap, ever

TanStack Table v8 is **headless** — it provides the column/row model but does **not** size the DOM. Layout sizing is owned by CSS Grid + per-cell truncation. The contract below prevents the overlap bug seen with the legacy `DataList` (rows where adjacent cells visually collided during resize).

**Five rules, enforced together:**

1. **Every column declares `gridWidth` as a `minmax(min,max)` track expression** (or a single fixed px for narrow constants like `60px`). The `min` is the **hard floor** — the column cannot shrink below it.
2. **`1fr` columns absorb extra space first.** Use `minmax(0, 1fr)` for the flexible column(s) (e.g., Match, Date range). `0` floor lets them shrink to zero width if container narrows — they yield before fixed columns. **Only one or two `1fr` columns per table.**
3. **Sum of `min` widths + gaps ≤ smallest container width where the column appears.**
   - Tier `md` columns must fit at `md` content width (`768px − 2 × md:px-8 = 704px`).
   - Tier `lg` columns must fit at `lg` content width (`1024px − 2 × lg:px-16 = 896px`).
   - Tier `xl` columns must fit at `xl` content width (`1280px − 2 × lg:px-16 = 1152px`).
   - **Compute at column-def authoring time. Lint as unit test.**
4. **Every cell wrapper carries `min-w-0`.** CSS Grid items default to `min-width: auto` which equals content-size — that's what causes overlap. `min-w-0` lets the cell shrink below content size; the inner text then truncates instead of pushing siblings.
5. **All text inside a flexible cell uses `truncate`** (or `whitespace-nowrap overflow-hidden text-ellipsis`). Multi-line content uses `line-clamp-N` instead. Long unbreakable strings (URLs, IDs) get `break-all` if truncation is undesirable. Mobile card content is exempt — it has full width.

**TanStack's role:** column **definition** (id, header, cell renderer, meta). Not column **sizing**. We register sizing in `meta.gridWidth` and `meta.showFrom`; the primitive reads them and emits the `gridTemplateColumns` CSS variable per tier.

**Why TanStack helps anyway:**
- Forces every column to have a stable `id` (no positional collisions).
- Validates row data shape at model creation (type-checked column defs).
- Provides one source of truth for cell visibility (`row.getVisibleCells()` respects `meta.showFrom`).
- Future expansion / sorting / filtering hook in without restructuring the layout.

### Verification (unit test)

```ts
// tests/data-table-sizing.test.ts
const TIER_BUDGET = { md: 704, lg: 896, xl: 1152 } as const;
const GAP = 16; // md:gap-4

function minSum(cols: ColumnDef<unknown>[], tier: "md" | "lg" | "xl") {
  const tierOrder = { md: 0, lg: 1, xl: 2 };
  const visible = cols.filter((c) => tierOrder[(c.meta?.showFrom ?? "md") as keyof typeof tierOrder] <= tierOrder[tier]);
  const mins = visible.map((c) => parseMin(c.meta!.gridWidth!));
  return mins.reduce((a, b) => a + b, 0) + GAP * (visible.length - 1);
}

it("matchColumns fit at every tier", () => {
  for (const tier of ["md", "lg", "xl"] as const) {
    expect(minSum(matchColumns, tier)).toBeLessThanOrEqual(TIER_BUDGET[tier]);
  }
});
```

Test fails → either widen container, narrow column, or push column to higher tier. Prevents regressions.

### Grid template (single row in DOM)

One header row + one row per data item. CSS custom property drives the grid template per breakpoint:

```css
[data-data-table] {
  --gtc-md: 60px minmax(0,1fr) minmax(80px,100px);
  --gtc-lg: 60px minmax(90px,120px) minmax(140px,180px) minmax(0,1fr) minmax(80px,100px);
  --gtc-xl: 60px minmax(60px,80px) minmax(90px,120px) minmax(140px,180px) minmax(0,1fr) minmax(55px,70px) minmax(80px,100px);
  --gtc: var(--gtc-md);
}
@media (min-width:1024px){ [data-data-table]{ --gtc: var(--gtc-lg); } }
@media (min-width:1280px){ [data-data-table]{ --gtc: var(--gtc-xl); } }

[data-data-table-row] {
  display: none;
}
@media (min-width:768px){
  [data-data-table-row] { display: grid; grid-template-columns: var(--gtc); align-items: center; gap: 1rem; }
}
```

Each cell carries a visibility class based on `meta.showFrom`:
- `showFrom: "md"` → always visible at `md+` (no extra class).
- `showFrom: "lg"` → `hidden lg:block`.
- `showFrom: "xl"` → `hidden xl:block`.

Column ordering in `--gtc-*` matches the **visible** column order at that tier. One row in DOM at any tier. No three-fold duplication.

Mobile card (`< md`) sits in a separate `md:hidden` wrapper inside each row.

### Mobile card

Column declares `mobileCell?: (row) => ReactNode`. Card iterates columns; columns returning a node are stacked in declaration order. Columns without `mobileCell` omitted from the card. No slot enum.

Card flex layout:
- First column with `mobileCell` → primary block (top-left).
- Last column with `mobileCell` → trailing block (top-right) when `align === "right"`.
- Others → stacked below primary.

This keeps card composition declarative without an extra enum. If finer control needed, column controls its own JSX via `mobileCell` directly.

### Accordion (collapsible)

Only enabled when `collapsible` prop set. Internal slice state:

```ts
const [expanded, setExpanded] = useState(false);
const showToggle = collapsible && data.length > collapsible.initial;
const visible = !showToggle || expanded ? data : data.slice(0, collapsible.initial);
```

Footer rendered after rows:

```
<div className="relative z-50 flex items-center justify-between gap-4 py-5">
  <span className="text-xs text-muted md:text-sm">
    Showing <strong className="font-semibold text-ink">{visible.length} of {data.length}</strong>
  </span>
  <button className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white">
    {expanded ? <>Show less <ChevronUp ... /></> : <>Show all {data.length} <ChevronDown ... /></>}
  </button>
</div>
```

Styling lifted verbatim from current `MatchList`. `CityDirectory` never sets `collapsible` → no footer rendered, full list always shown.

### Tooltip integration (`ImpactBadge`)

`ImpactBadge` lives inside the Impact column cell and carries a positioned tooltip (reason + details). Refactor preserves the component but tightens triggers, viewport clamping, and z-order vs. the accordion.

**Triggers**
- **Hover / focus**: `onPointerEnter` / `onPointerLeave` / `onFocus` / `onBlur`. 100ms open delay, 150ms close delay.
- **Tap**: same handlers fire on touch (`onPointerEnter` works on tap). Outside-tap closes. Auto-hide 3s after touch open.
- No `matchMedia` pointer detection. One handler set works for both.

**Boundary + clamping**
- Existing `data-tooltip-boundary` attribute moves from `DataList` to `DataTable` wrapper (`border-t-2 border-ink` div). Cell-level boundary keeps tooltip clamped inside table width — no horizontal scroll regressions.
- Add a second clamp: **viewport**. Effective boundary is `intersection(tableBoundaryRect, viewportRect minus 12px gutter)`. Tooltip width clamped to `min(280px, effectiveBoundaryWidth)`; height clamped to `min(naturalHeight, effectiveBoundaryHeight)`; horizontal shift clamped so left/right edges stay ≥12px from viewport edges.
- Vertical flip: prefer `bottom`, flip to `top` when `bottom` lacks space, fall back to whichever has more space and let height clamp absorb the rest.
- `ResizeObserver` on `<html>` + `window` `resize`/`scroll` listeners recompute on change (existing logic, keep).

**Z-order contract** (top to bottom):

| Layer            | z-index | Where set                                              |
|------------------|---------|--------------------------------------------------------|
| Accordion footer | `z-50`  | `DataTable` collapsible footer (lifted from `MatchList`) |
| Tooltip          | `z-40`  | `ImpactBadge` tooltip span (unchanged)                  |
| Row hover state  | (auto)  | Default stacking                                       |
| Table body       | `z-0`   | Default                                                |

Two z values used. Written as Tailwind classes directly in source (`z-50` on accordion footer, `z-40` on tooltip span). No constants file.

**Tooltip ↔ accordion mutual exclusion**

When the accordion expand/collapse button is pressed, any open tooltip dismisses. Mechanism: accordion button `onClick` dispatches a `CustomEvent("data-table:dismiss-tooltips")` on the `DataTable` wrapper element. `ImpactBadge` mounts a one-line listener that calls its `close()` on receipt.

```ts
// In DataTable accordion footer button onClick:
e.currentTarget.closest("[data-data-table]")?.dispatchEvent(
  new CustomEvent("data-table:dismiss-tooltips", { bubbles: false })
);

// In ImpactBadge effect:
useEffect(() => {
  const root = ref.current?.closest("[data-data-table]");
  if (!root) return;
  const onDismiss = () => setIsTooltipVisible(false);
  root.addEventListener("data-table:dismiss-tooltips", onDismiss);
  return () => root.removeEventListener("data-table:dismiss-tooltips", onDismiss);
}, []);
```

No context, no active/idle state machine, no debounced edge tracking. Tooltip dismisses on the discrete event that matters (button click). Hover/focus on the button does **not** dismiss — accepted trade-off; pointer-events-none on tooltip means it cannot block the button anyway. If hover dismiss is desired later, add a second event from the button's `onPointerEnter`.

**A11y**
- Tooltip remains `role="tooltip"`, `aria-describedby` on badge → tooltip id.
- `pointer-events-none` stays so tooltip never blocks badge or accordion button hit-testing.
- ESC closes tooltip when focus is on badge.

### Visual classes (lifted from `DataList`)

- Wrapper: `border-t-2 border-ink`.
- Header row: `border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted` + grid.
- Data row: `block border-b border-rule py-5 text-ink` + grid + `hover:bg-rule/40` (if linked).
- Cell alignment: `text-right` for `meta.align === "right"` on header; `flex justify-end pr-2` on cell.

---

## Skeleton: `DataView.Skeleton`

shadcn-style primitive inlined inside `DataView/index.tsx` (no separate `components/ui/skeleton.tsx` file — no other shadcn components in repo):

```tsx
function Bar({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-rule", className)} />;
}
```

Single component `DataView.Skeleton` renders chrome (filter bar + tab bar + count bar) **plus** a column-driven table body. It carries the **same `data-data-table` attribute and reuses the same CSS-var grid template** as `DataTable`, so the cell visibility classes (`hidden lg:block`, `hidden xl:block`) automatically toggle per tier. No four-variant emission needed.

```tsx
<DataView.Skeleton columns={matchColumns} rows={8} />
```

Replaces `CityViewSkeleton` body entirely. Cannot drift — same column source, same grid mechanism.

---

## Per-table column policy

**No disappearing columns.** Every grid column visible from `md` upward. Card layout at `<md`. Column widths scale with tier via `minmax(min, max)` — narrow at `md`, comfortable at `lg`, widest at `xl`.

| Table             | Cols | Card breakpoint | Accordion           |
|-------------------|------|-----------------|---------------------|
| `MatchList`       | 7    | `<md`           | **Yes** (initial 8) |
| `CityDirectory`   | 5    | `<md`           | No                  |

`meta.showFrom` is kept in the column meta schema (default `"md"`) as an escape hatch for future tables that legitimately need progressive reveal. Current tables (`MatchList`, `CityDirectory`) leave it unset — all columns appear at `md`.

Width strategy uses tier-tightened `minmax` ranges. The same column declares **three width bands** via either explicit per-tier track strings (compiled per tier) or single `minmax` whose `max` widens at desktop. Simplest impl: track strings computed per tier in `buildGridTemplate(cols, tier)`, with per-tier overrides in column meta:

```ts
type DataTableColumnMeta = {
  gridWidth: { md: string; lg?: string; xl?: string };  // tier-specific tracks
  align?: ColumnAlign;
  showFrom?: "md" | "lg" | "xl";                         // escape hatch, default "md"
  mobileCell?: (row: Row) => ReactNode;
  cellClassName?: string;
  headerClassName?: string;
};
```

If `lg`/`xl` not specified, the previous tier's value is inherited.

### `matchColumns` meta

```ts
{ id: "date",         meta: { gridWidth: { md: "50px",                 lg: "60px" },
                              mobileCell: (m) => <DateHeadline m={m} /> } },
{ id: "day",          meta: { gridWidth: { md: "36px",                 lg: "minmax(60px,80px)" } } },
{ id: "city",         meta: { gridWidth: { md: "minmax(88px,110px)",   lg: "minmax(90px,120px)" } } },
{ id: "impactWindow", meta: { gridWidth: { md: "minmax(130px,150px)",  lg: "minmax(140px,180px)" } } },
{ id: "match",        meta: { gridWidth: { md: "minmax(0,1fr)" },
                              mobileCell: (m) => <MatchSummary m={m} /> } },
{ id: "stage",        meta: { gridWidth: { md: "50px",                 lg: "minmax(55px,70px)" } } },
{ id: "impact",       meta: { gridWidth: { md: "96px",                 lg: "minmax(80px,100px)" },
                              align: "right",
                              mobileCell: (m) => <ImpactBadge ... /> } },
```

Min sum at `md`: 50 + 36 + 88 + 130 + 0 + 50 + 96 + (6 × 12 gap) = 522. Fits at `md` content width 704 → ample.

### `cityColumns` meta

```ts
{ id: "city",      meta: { gridWidth: { md: "minmax(150px,1fr)",   lg: "minmax(180px,1.2fr)" },
                           mobileCell: (c) => <CityHeadline c={c} /> } },
{ id: "region",    meta: { gridWidth: { md: "60px",                lg: "minmax(96px,120px)" } } },
{ id: "stadiums",  meta: { gridWidth: { md: "minmax(120px,160px)", lg: "minmax(140px,180px)" },
                           mobileCell: (c) => <StadiumsLine c={c} /> } },
{ id: "matches",   meta: { gridWidth: { md: "70px",                lg: "minmax(88px,110px)" } } },
{ id: "dateRange", meta: { gridWidth: { md: "minmax(0,1.3fr)" },
                           mobileCell: (c) => <DateRangeLine c={c} /> } },
```

Columns drop `mobileSlot`; mobile presence determined by whether `mobileCell` is set.

---

## Call-site shapes (after refactor)

### `MatchList`

```tsx
export function MatchList({ matches, collapsible = true }: { matches: Match[]; collapsible?: boolean }) {
  if (matches.length === 0) return <p className="py-12 text-center text-muted">No matches near this city.</p>;
  return (
    <DataTable
      data={matches}
      columns={matchColumns}
      getRowId={(m) => m.id}
      rowHref={(m) => `/match/${m.id}`}
      collapsible={collapsible ? { initial: 8 } : undefined}
    />
  );
}
```

(No tabs here — `MatchList` is rendered inside `<DataView.Panel value="list">`.)

### `CityView`

```tsx
<DataView view={view} onViewChange={setView}>
  <DataView.Header>
    {showCityFilter ? (
      <DataView.Filter label="Your city">
        <CityFilter cities={cities} value={city} onChange={setCity} />
      </DataView.Filter>
    ) : null}
    <DataView.Tabs items={VIEW_TABS} />
    <DataView.Count>Showing <strong>{filtered.length} matches</strong></DataView.Count>
  </DataView.Header>
  <DataView.Panel value="list"><MatchList matches={filtered} collapsible={!city} /></DataView.Panel>
  <DataView.Panel value="calendar"><MatchCalendar matches={filtered} /></DataView.Panel>
  <DataView.Panel value="map"><MatchMapClient matches={filtered} /></DataView.Panel>
</DataView>
```

The map-view "Your city" duplication is gone — `DataView.Filter` always renders in the header at all viewports.

### `CityDirectory`

```tsx
<DataView view={view} onViewChange={setView}>
  <DataView.Header>
    <DataView.Tabs items={VIEW_TABS} />
    <DataView.Count>
      <strong>{view === "list" ? `${cities.length} cities` : `${matches.length} matches`}</strong> · {subtitle}
    </DataView.Count>
  </DataView.Header>
  <DataView.Panel value="list">
    <DataTable
      data={cities}
      columns={cityColumns}
      getRowId={(c) => c.slug}
      rowHref={(c) => `/city/${c.slug}`}
    />
  </DataView.Panel>
  <DataView.Panel value="calendar"><MatchCalendar matches={matches} /></DataView.Panel>
  <DataView.Panel value="map"><MatchMapClient matches={matches} /></DataView.Panel>
</DataView>
```

No `collapsible` → no accordion. Tabs identical to `MatchList`'s consumer.

---

## Supply-chain hardening for `@tanstack/react-table`

Context: May 11 2026 "Mini Shai-Hulud" campaign (TeamPCP) published 84 malicious versions across 42 `@tanstack/*` packages via GitHub Actions cache poisoning + OIDC token extraction. Blast radius was the `@tanstack/router*` family. Per the TanStack postmortem and follow-up, the `table`, `query`, `form`, `virtual`, and `store` families were **not** affected by the malicious publishes. Clean versions republished after May 12 2026.

Required before/at install:

1. **Pin exact version** — no caret, no tilde: `"@tanstack/react-table": "X.Y.Z"`. Commit `pnpm-lock.yaml`.
2. **Resolve to a post-incident publish** — pick the latest version with a publish date strictly after 2026-05-12. Verify via `pnpm view @tanstack/react-table time --json`.
3. **Cross-check against published compromised version lists** — Socket, Snyk, Wiz, Aikido advisories. The resolved version must not appear.
4. **Audit pass** — `pnpm audit --prod` clean for the new entry. Optional: `pnpm dlx socket@latest npm install @tanstack/react-table` advisory check.
5. **Lockfile review on PR** — reviewer confirms only the expected `@tanstack/react-table` addition (no transitive `@tanstack/router*` or unrelated `@tanstack/*` pulled in).
6. **CI hardening** (flag): audit any `pull_request_target` workflows in `.github/workflows/`; that pattern is the attack vector.
7. **Document install provenance** in the PR description: resolved version, publish timestamp, advisory check date.

If any step fails: stop, escalate, do not install from registry.

---

## File-level plan

1. **Add dep**: `pnpm add @tanstack/react-table@<pinned-post-incident-version>`. Follow hardening checklist.
2. **Add `components/DataView/index.tsx`** — compound: `DataView`, `DataView.Header`, `DataView.Filter`, `DataView.Tabs`, `DataView.Count`, `DataView.Panel`, `DataView.Skeleton`. Internal `Bar` (skeleton primitive), context, `VIEW_TABS` export.
3. **Add `components/DataView/DataTable.tsx`** — TanStack-backed grid + accordion. CSS-var grid template.
4. **Column defs**:
   - `components/DataView/columns/matchColumns.tsx` → `ColumnDef<Match>[]`.
   - `components/DataView/columns/cityColumns.tsx` → `ColumnDef<CityDetailRow>[]`.
5. **Update `components/ImpactBadge.tsx`** — hover/focus triggers, viewport-intersection clamp, `data-table:dismiss-tooltips` listener.
6. **Rewrite `MatchList.tsx`** as thin wrapper around `DataTable`.
7. **Rewrite `CityView.tsx`** to use `DataView` compound API.
8. **Rewrite `CityDirectory.tsx`** to use `DataView` compound API.
9. **Rewrite `CityViewSkeleton.tsx`** to use `DataView.Skeleton`.
10. **Delete** `components/DataList.tsx` and `components/ViewTabs.tsx`. Run `pnpm knip` to confirm no orphans.

---

## Migration steps (ordered, each ships green)

1. Land `DataView` family, `DataTable`, column defs. No call-site changes yet. Visual parity check in dev.
2. Migrate `MatchList` to wrap `DataTable`. Existing `e2e/` Playwright must pass.
3. Migrate `CityView` to `DataView` compound API.
4. Migrate `CityDirectory` to `DataView` compound API.
5. Migrate `CityViewSkeleton`.
6. Delete `DataList` + old `ViewTabs`. `pnpm knip`.

Each step = own commit/PR.

---

## Tests

- Unit (vitest):
  - CSS var (`--gtc-md` / `--gtc-lg` / `--gtc-xl`) emission from `columns[].meta`.
  - Mobile-card composition: columns with `mobileCell` appear; without don't.
  - Accordion slice + toggle threshold.
  - Alignment class emission.
  - `data-table:dismiss-tooltips` event closes open tooltip on accordion click.
- Component:
  - `DataView` context: panel renders only when `view` matches.
  - `DataView.Tabs` keyboard nav (Arrow/Home/End).
  - `DataTable` with `collapsible` → footer visible only when `data.length > initial`.
  - `DataTable` without `collapsible` → no footer rendered (CityDirectory).
- e2e (playwright): existing flows must pass unchanged. Add `data-testid="data-table-row"`, `data-testid="data-view-tab"` to stabilize selectors.

---

## TanStack features deferred

- `getSortedRowModel` — wire `sort?: SortingState` prop on `DataTable` later; no header UI yet.
- `getFilteredRowModel` — in-table search follow-up.
- `getExpandedRowModel` — current slice for accordion is simpler; revisit if expansion semantics diverge.
- `@tanstack/react-virtual` — only if row counts exceed ~200.

## Open questions

1. URL-state sync for `view` lives in call sites (`CityView` reads `?view=`), not `DataView`. Keep that way? — recommend yes; `DataView` stays controlled.
2. `DataView.Count` placement when there is no `Filter`: currently `CityDirectory` puts count right of tabs (`md:ml-auto`). Should `DataView.Header` always right-align the count, or follow source order? — recommend always right-align count via auto-detection in `DataView.Header`.
3. shadcn `Skeleton` defaults overridden locally (`rounded-none bg-rule`). Document the deviation in the file header comment.
4. Sticky header on long lists? — defer.

<!-- buddy: *one slow blink* tabs, table, accordion, skeleton — one family, one breakpoint contract, one source of column truth -->
