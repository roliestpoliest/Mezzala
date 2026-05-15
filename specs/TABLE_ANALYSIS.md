# Table Implementation Analysis

## Overview
The app implements **3 main table views** plus **2 alternative views** (calendar and map):

1. **Matches Table** - List of all World Cup matches with impact scores
2. **Cities Table** - Directory of host cities with match counts
3. **City Matches Table** - Filtered matches for a specific city

All tables use the generic `DataList` component with responsive design and tab-based view switching.

---

## 1. MATCHES TABLE

### Where It Appears
- **Homepage** (`/`): Shows all matches with optional city filter
- **City Page** (`/city/[slug]`): Shows matches for a specific city
- **Cities Directory** (`/city`): Available via the "List" tab view

### Component
**`MatchList.tsx`** - Renders matches using `DataList`

### Data Source
- **File**: `data/matches.json`
- **Type**: `Match[]` (enhanced match data with impact scores)
- **Fetched via**: `getMatches()` from `lib/data.ts`

### Columns (7 columns)

| Column | Mobile | Desktop | Desktop Width | Details |
|--------|--------|---------|----------------|---------|
| **Date** | ✅ Show | ✅ Show | `60px` | Formatted as month/day (e.g., "Jun 11") |
| **Day** | ❌ Hide | ✅ Show | `60-80px` | Day of week (Mon, Tue, etc.) |
| **Host City** | ❌ Hide | ✅ Show | `90-120px` | City, State (e.g., "Los Angeles, CA") |
| **Impact Window** | ❌ Hide | ✅ Show | `140-180px` | Arrival time → Egress clear time + timezone; Sub-row shows Kickoff & Egress clear |
| **Match** | ✅ Show | ✅ Show | Flex (fill) | Team names "A vs B"; Location and stadium info below |
| **Stage** | ❌ Hide | ✅ Show | `55-70px` | Tournament stage (Group, Round 16, etc.) |
| **Impact** | ✅ Show | ✅ Show | `80-100px` | **Right-aligned** impact badge with score color |

### Tab List Options
- **3 tabs**: List, Calendar, Map
- **Tab List Organization**: Horizontal row with border
- **Responsive**: 
  - Mobile: Full width, stacked
  - `sm`: Auto-width, inline flex
  - `md`: Inline flex (default)
- **Alignment**: Left-aligned by default
- **Styling**: Active tab is dark (bg-ink, white text); inactive is white

### Accordian List
- **Type**: Collapsible expand/collapse
- **Trigger**: "Show all {count}" button at the bottom
- **Default**: Shows first 8 matches (INITIAL_VISIBLE = 8)
- **Behavior**: Click toggles between expanded (all) and collapsed (first 8)
- **Display**: Shows "Showing X of Y" count above button
- **Icons**: ChevronDown (collapsed) / ChevronUp (expanded)

### Grid Layout
```
md:grid-cols-[60px_minmax(60px,80px)_minmax(90px,120px)_minmax(140px,180px)_minmax(0,1fr)_minmax(55px,70px)_minmax(80px,100px)]
```
- **Breakpoint**: `md` (768px)
- **Gap**: 4px on right (`md:pr-4`)

### Alignment Details
- **Date**: Left (default)
- **Day**: Left (default)
- **Host City**: Left (default)
- **Impact Window**: Left (default); has dashed border separator on mobile, removed on lg+
- **Match**: Left (default)
- **Stage**: Left (default)
- **Impact Badge**: **RIGHT-ALIGNED** (`lg:flex lg:justify-end lg:pr-2`)

---

## 2. CITIES TABLE

### Where It Appears
- **Cities Directory Page** (`/city`): Main directory view
- **Tab View**: "List" tab in the cities directory

### Component
**`CityDirectory.tsx`** - Renders cities using `DataList`

### Data Source
- **File**: `data/matches.json` (computed from matches)
- **Type**: `CityDetailRow[]` (aggregated city data)
- **Computed via**: `cityDetailRowsFromMatches()` from `lib/cities.ts`

### Columns (5 columns)

| Column | Mobile | Desktop | Desktop Width | Details |
|--------|--------|---------|----------------|---------|
| **City** | ✅ Show | ✅ Show | `180-216px` | City name, bold and large |
| **Region** | ✅ Show | ✅ Show | Varies | Host city + state (e.g., "Los Angeles, CA") |
| **Stadiums** | ✅ Show | ✅ Show | `140-180px` | List of stadiums; shows first 2, rest as "+N more" |
| **Matches** | ✅ Show | ✅ Show | `88-110px` | Count of matches in that city, bold |
| **Date Range** | ✅ Show | ✅ Show | `0-1.3fr` (fills) | First date – Last date (e.g., "Jun 11 – Jul 9") |

### Tab List Options
- **3 tabs**: List, Calendar, Map
- **Tab List Organization**: Horizontal row with border
- **Responsive**: Same as Matches Table
- **Alignment**: Left-aligned, with counter on right (`md:ml-auto`)
- **Display**: Shows "X cities" count when in list view

### Accordian List
- **Type**: No accordian
- **All cities**: Always shown (no collapsible behavior)
- **Sort**: Alphabetical by city name

### Grid Layout
```
lg:grid-cols-[minmax(180px,1.2fr)_minmax(96px,120px)_minmax(140px,180px)_minmax(88px,110px)_minmax(0,1.3fr)]
```
- **Breakpoint**: `lg` (1024px)
- **Column 5**: Flexible, fills remaining space

### Alignment Details
- **All columns**: Left-aligned (default)
- **No special right/center alignment**

---

## 3. CITY MATCHES TABLE

### Where It Appears
- **City Detail Page** (`/city/[slug]`): Shows matches for that specific city
- **Homepage with City Filter**: When a city is selected

### Component
**`CityView.tsx`** + **`MatchList.tsx`** - Shows filtered matches

### Data Source
- **File**: `data/matches.json` (same as Matches Table)
- **Type**: `Match[]` (filtered for city)
- **Filtered via**: `matchesForCity()` from `lib/cities.ts`

### Columns
**Same 7 columns as Matches Table** (see above)

### Tab List Options
**Same as Matches Table:**
- **3 tabs**: List, Calendar, Map
- **Optional City Filter** (appears above tabs):
  - Shows only when `showCityFilter = true`
  - Hidden on map view (shown below instead)
  - Dropdown filter with available cities
- **Position**:
  - **Top filter** (when `showCityFilter=true` and not on map): Above tabs
  - **Map filter** (when view='map' and `showCityFilter=true`): Below tabs
  - Removed when `showCityFilter=false` (city detail page)

### Accordian List
- **Type**: Collapsible expand/collapse
- **Condition**: Only shows when `collapsible=true` (no city filter)
  - Shows on homepage (no city selected)
  - Hidden on city detail pages (matches already filtered to ~1-8)
- **Behavior**: Same as Matches Table

### Grid Layout
**Same as Matches Table**

### Alignment Details
**Same as Matches Table** - Impact badge is right-aligned

---

## 4. ALTERNATIVE VIEWS (Non-Table)

### Calendar View
- **Component**: `MatchCalendar.tsx`
- **Layout**: Grid-based calendar (2 columns on lg)
- **Months**: June 2026 and July 2026
- **Features**:
  - Color-coded by impact score (low/med/high)
  - Clickable cells show additional matches in popover
  - Highlights weekends with gray background
  - Shows up to 2 matches per day, excess in popover

### Map View
- **Component**: `MatchMapClient.tsx`
- **Shows**: Stadium locations on interactive map
- **Features**: Position-based filtering available

---

## 5. MATCH DETAIL PAGE (Not a Table)

### Component
**`MatchDetailsClient.tsx`** + **`match/[id]/page.tsx`**

### Display Type
**Definition List** (not a table) with flexbox layout

### Rows (Vertical Stack)
- **Kickoff** (time + timezone)
- **Impact Window** (arrival → egress clear with timezone)
- **Gates Open** (time + timezone)
- **Estimated End** (time + timezone)
- **Stadium Capacity** (formatted number)

### Layout
**Mobile**: Flex column (stacked)
**Desktop (md+)**: Flex row (label on left ~160px, value on right)

### Alignment
- **Labels**: Left-aligned, uppercase, small font
- **Values**: Left-aligned by default, flows on md+ next to label
- **No right-alignment**

---

## 6. RESPONSIVE BREAKPOINTS SUMMARY

### DataList Component Breakpoints
- **Mobile-first**: Displays mobile view (cards with custom layout)
- **Desktop breakpoints** (configurable via `desktopAt` prop):
  - `md` (768px): MatchList uses this (breaks to grid earlier)
  - `lg` (1024px): Default for DataList (CityDirectory table)
  - `xl` (1280px): Available but not used

### View-specific Breakpoints
| Component | Mobile | Tablet | Desktop | Desktop XL |
|-----------|--------|--------|---------|-----------|
| MatchList | Cards | Grid (md) | Grid | Grid |
| CityDirectory | Cards | Cards | Grid (lg) | Grid |
| MatchCalendar | Single col | Single col | 2 col (lg) | 2 col |
| ViewTabs | Full width stacked | Auto width, inline | Inline | Inline |
| City Filter | Full width stacked | Inline | Inline | Inline |

---

## 7. DATA FLOW DIAGRAM

```
data/matches.json
    ↓
getMatches() [lib/data.ts]
    ├── MatchList.tsx
    │   ├── Homepage (/) 
    │   ├── City page (/city/[slug])
    │   └── Cities directory view (/city?view=list)
    │
    ├── CityDirectory.tsx → cityDetailRowsFromMatches()
    │   └── Cities page (/city)
    │
    ├── MatchCalendar.tsx
    │   └── All views (calendar tab)
    │
    └── MatchMapClient.tsx
        └── All views (map tab)
```

---

## 8. KEY STYLING PATTERNS

### Alignment Usage
| Pattern | Usage | Where |
|---------|-------|-------|
| **Right-aligned** | Impact badge column | MatchList (column 7) |
| **Left-aligned** | All other table columns | Default (all tables) |
| **Center-aligned** | Tab labels (inside buttons) | ViewTabs |
| **Flex with margin-auto** | Count display | CityView header (`md:ml-auto`) |

### Border Styles
- **Table wrapper**: `border-t-2 border-ink` (thick top border)
- **Header row**: `border-b border-rule` (bottom border)
- **Data rows**: `border-b border-rule py-5` (between rows)
- **Accordion**: No visible border on button

### Typography
- **Headers**: `text-[11px] font-semibold uppercase tracking-widest`
- **Desktop mobile header**: `hidden lg:block` (responsive text)
- **Data rows**: `text-sm md:text-xs` (smaller on desktop)
- **Links**: `hover:bg-rule/40` (hover color change)

---

## 9. CURRENT LIMITATIONS & NOTES

1. **No true "table" element**: All tables use `div` semantic structure (not `<table>`)
2. **No sorting**: Cities are alphabetically sorted only; matches can't be reordered
3. **No pagination**: Uses accordian (collapse/expand) instead of pagination
4. **No filtering on city table**: City directory table is not filterable
5. **Fixed grid columns**: Column widths are hard-coded via grid template
6. **No sticky headers**: Headers scroll with content
