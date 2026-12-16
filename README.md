# Accessible Recipe View — Spiced Chickpea & Coconut Stew

A production-ready, zero-dependency accessible Recipe View web application built with semantic HTML5, modern responsive CSS3, and vanilla ES6+ JavaScript. Designed from the ground up for effortless cooking across both desktop monitors and `320px` narrow mobile screens, with strict WCAG 2.1/2.2 keyboard, screen reader, contrast, and responsive usability guarantees.

## Project Structure

- `index.html` — Semantic HTML5 landmarks (`<header>`, `<main>`, `<section>`, `<nav>`, `<footer>`), skip link, polite `aria-live` status region, accessible servings controls, and `<noscript>` fallback.
- `styles.css` — Mobile-first stylesheet (`320px` up to wide desktop), high-contrast color tokens, unmistakable `:focus-visible` focus rings, sticky toolbar and sidebar positioning, forced-colors/reduced-motion support, and print-friendly styles.
- `app.js` — Recipe dataset, fraction/decimal/range formatting engine with screen-reader-friendly spoken labels, servings state management (`1–24`), debounced `aria-live` announcements, WAI-ARIA tablist keyboard navigation, scroll-position memory, and synchronized ingredient/step tracking.
- `README.md` — Setup instructions, narrow-screen UX architecture, and the reviewer accessibility verification checklist.

## Setup & Running Locally

No build tools, bundlers, or package installations are required.

### Option 1: Open directly in a browser
Open `index.html` directly in Chrome, Firefox, Safari, or Edge.

### Option 2: Serve over a local HTTP server (recommended for DevTools testing)
Using Python 3:

```bash
python3 -m http.server 8080
```

Or using Node.js:

```bash
npx --yes serve .
```

Then open `http://localhost:8080` in your browser.

---

## Core Features

- **Diverse Ingredient Scaling (`1` to `24` servings, base `4`):**
  - Whole integers (`2 tablespoons`, `4 cloves`), decimals (`1.5 tablespoons`, `2.5 cups`), fractions (`3/4 teaspoon`, `1/2 teaspoon`, `1/3 cup`), scalable ranges (`1–2 tablespoons` → `1/2–1 tablespoon` at 2 servings), and non-scalable items (`To taste`, `For serving`) that remain intact at every scale.
  - Automatic English singular/plural agreement for both units (`1 clove` vs. `2 cloves`, `1 can` vs. `2 cans`) and countable nouns (`1 medium yellow onion` vs. `2 medium yellow onions`).
  - Human-friendly culinary fraction formatting (`1/8`, `1/4`, `1/3`, `3/8`, `1/2`, `5/8`, `2/3`, `3/4`, `7/8`) paired with visually hidden spoken text (e.g., visual `1 1/2` reads aloud as *"1 and a half"* instead of *"1 slash 2"*).
  - Convenient **Reset to original (4 servings)** button displayed whenever scaled away from `4`, safely moving keyboard focus back to the servings input before hiding so focus is never lost.
- **Interactive Cooking Progress:**
  - Native ingredient checkboxes (`Space` to toggle) with live gathered count and a **Clear checked** action.
  - Per-step completion toggles (`aria-pressed`, operable with `Enter` and `Space`) with live progress count and a **Reset steps** action.
- **Print-Friendly Output:**
  - `@media print` hides interactive controls and tab chrome, prints both Ingredients and Method regardless of active mobile tab, and adds a summary banner reflecting the currently scaled serving count.

---

## How Ingredients and Method Are Handled on Narrow Screens

A classic frustration when cooking from a phone is reaching Step 3 or Step 4, needing to check how much cumin or vegetable broth to add, scrolling all the way back to the top of the page, and then losing your place in the instructions.

This application solves that problem with a **dual-layout architecture** tailored to the viewport width:

### 1. Wide Viewports (`>= 768px`) — Sticky Two-Column CSS Grid
- A responsive two-column grid places **Ingredients** in a `position: sticky` left rail (`minmax(270px, 360px)`) alongside the independently scrollable **Method** column (`minmax(0, 1fr)`) on the right.
- A `ResizeObserver` dynamically synchronizes the CSS custom property `--sticky-bar-height` with the rendered height of the sticky servings bar so the sticky Ingredients rail never gets overlapped even if the Reset button wraps onto a second line.
- Both panels remain simultaneously visible; narrow-screen tab navigation and the inline Quick Ingredients drawer are hidden from both visual rendering and the accessibility tree.

### 2. Narrow Viewports (`< 768px`, tested down to `320px`) — Zero Back-and-Forth Scrolling
Instead of stacking a tall Ingredients list above a tall Method list, narrow viewports combine **four complementary mechanisms**:

1. **Compact Sticky Servings Bar + Sticky Top Tab Switcher:**
   - Directly beneath the compact sticky servings bar sits a sticky WAI-ARIA tablist (`role="tablist"`) with two large `44px`-tall tabs: **Ingredients** and **Method**, each displaying live progress counters (`0/17`, `0/6`).
   - Switching between Ingredients and Method takes a single tap (or `Left`/`Right` arrow key) from anywhere in the recipe—no scrolling required.
2. **Per-Tab Scroll-Position Memory:**
   - Before switching away from a tab, `app.js` saves `window.scrollY` for that tab (`scrollMemory.ingredients` / `scrollMemory.method`).
   - If you are scrolled deep into Step 4 (`Method`) and tap **Ingredients**, the view opens cleanly at the top of the Ingredients panel (or wherever you last left off in Ingredients) right below the sticky bar—skipping past the page header.
   - Tapping **Method** immediately restores your exact pixel scroll position back at Step 4.
3. **Inline Collapsible "Quick Ingredients" Drawer (`<details>`) Inside Method:**
   - Directly inside the top of the Method view, a native `<details>`/`<summary>` disclosure (*"Quick Ingredients (X servings)"*) expands a compact, live-scaled list of every ingredient—automatically synchronized with gathered/checked states (including screen-reader `"(gathered)"` text)—for cooks who prefer glancing at amounts without even switching tabs.
4. **Synchronized Inline Scaled Quantities in Steps:**
   - Key ingredient measurements referenced inside each Method step (e.g., *2 teaspoons ground cumin*, *2 1/2 cups vegetable broth*) dynamically scale in lockstep with the Ingredients list so the numbers you need are already right in front of you while stirring.

---

## Accessibility Verification Checklist

The checklist below maps directly to the five reviewer acceptance criteria.

### 1. Screen Reader Announcements (`aria-live`)
- [x] Dedicated visually hidden live region (`#servings-status`) configured with `role="status"`, `aria-live="polite"`, and `aria-atomic="true"`.
- [x] Clicking `-` or `+` updates quantities immediately and announces a concise summary (e.g., *"Recipe scaled to 6 servings. Ingredient quantities updated."*).
- [x] Clicking `-` at `1` or `+` at `24` keeps focus on the button via `aria-disabled="true"` (instead of native `disabled`, which drops focus to `<body>`) and announces boundary limits (*"Minimum of 1 serving reached."* / *"Maximum of 24 servings reached."*).
- [x] Typing into the numeric servings `<input>` debounces live announcements (`350ms`) so screen readers are never flooded mid-keystroke; committing an out-of-range number clamps cleanly to `1–24` and announces the clamped result.
- [x] Ingredient rows use semantic `<ul>` / `<li>` lists grouped under `<h3>` headings (`aria-labelledby`) with screen-reader-friendly spoken fraction text (`1 1/2` → *"1 and a half"*, `1–2` → *"1 to 2"*).

**How to verify:**
1. Open the page with NVDA, JAWS, or VoiceOver enabled (or inspect `#servings-status` in DevTools).
2. Click `+` once from `4` → verify immediate announcement: *"Recipe scaled to 5 servings. Ingredient quantities updated."*
3. Focus the servings input, clear it, and quickly type `12` → verify a single debounced announcement for `12 servings` after ~350ms.
4. Click **Reset to original (4 servings)** → verify announcement *"Servings reset to original 4 servings. Ingredient quantities updated."* and confirm focus lands cleanly on `#servings-input`.

### 2. Narrow-Screen Usability (No Constant Scrolling)
- [x] `>= 768px`: Responsive CSS Grid with sticky Ingredients sidebar on the left and scrollable Method column on the right.
- [x] `< 768px` (down to `320px`): Sticky compact servings bar with a sticky WAI-ARIA **Ingredients / Method** tab switcher directly underneath.
- [x] Scroll position is preserved independently for **Ingredients** and **Method** when toggling tabs after scrolling past the header.
- [x] Collapsible **Quick Ingredients** `<details>` reference inside Method stays synced with scaled amounts and checked-off items.

**How to verify:**
1. Set browser viewport to `320 × 568` (or `375 × 667`).
2. Switch to **Method**, scroll down to **Step 4**, tap **Ingredients**, check an ingredient amount, then tap **Method** → confirm you return directly to **Step 4**.
3. Expand **Quick Ingredients** inside Method and change servings → confirm quantities update live inside both the drawer and inline step highlights.
4. Resize viewport to `>= 768px` (e.g., `1024 × 768`) → confirm side-by-side layout appears automatically with a sticky Ingredients sidebar and no mobile tab bar.

### 3. Full Keyboard Operability & Visual Tab Order
- [x] Skip link (*"Skip to recipe"*) is the first focusable control and moves focus to `<main id="main-content">`.
- [x] Every interactive control is natively focusable and keyboard operable:
  - Stepper `-` / `+` buttons (`Enter`, `Space`)
  - Servings `<input type="number">` (typing digits, `ArrowUp`/`ArrowDown`, `Enter`)
  - **Reset to original (4 servings)** button (`Enter`, `Space`)
  - Narrow-screen tablist (`Tab` into active tab; `ArrowLeft`, `ArrowRight`, `Home`, `End` to switch tabs with roving `tabindex`)
  - Ingredient checkboxes (`Tab`, `Space`) and **Clear checked** button
  - Quick Ingredients `<summary>` (`Enter`, `Space`)
  - Step completion toggle buttons (`Enter`, `Space`) and **Reset steps** button
- [x] Strict visual-to-DOM order: zero CSS `order`, `row-reverse`, `column-reverse`, or repositioning hacks. Focus flows smoothly left-to-right, top-to-bottom across every breakpoint.
- [x] Focus is programmatically restored whenever a transient button hides itself (Reset servings → `#servings-input`; Clear checked → Ingredients heading; Reset steps → Method heading).

**How to verify:**
1. Unplug or ignore the mouse; press `Tab` and `Shift+Tab` from top to bottom at both `320px` and `1280px`.
2. Confirm the focus highlight advances strictly in visual reading order without ever getting trapped or jumping backward.

### 4. Unmistakable Visible Focus Indicators
- [x] Custom `:focus-visible` style (`outline: 3px solid #005fcc; outline-offset: 2px;`) applied globally to all interactive controls (`a`, `button`, `input`, `summary`, `[tabindex]`) with `5.98:1` contrast against white surfaces (`5.60:1` against the page canvas).
- [x] Focused stepper buttons and inputs elevate via `z-index: 2` so adjacent borders never clip the focus ring.
- [x] Forced-colors (`@media (forced-colors: active)`) and reduced-motion (`@media (prefers-reduced-motion: reduce)`) media queries are supported.

**How to verify:**
1. Tab through every control (skip link, `-`, numeric input, `+`, Reset, tabs, checkboxes, Quick Ingredients `<summary>`, step toggles).
2. Confirm an unobstructed, high-contrast `3px` blue outline (`#005fcc`) surrounds every single focused control.

### 5. Zero Horizontal Scrolling at `320px`
- [x] All containers, grids (`minmax(0, 1fr)`), stepper controls (`44px` targets), tab buttons, typography (`clamp(...)`), and buttons fit cleanly within a `320px` viewport without using `overflow-x: hidden` workarounds.
- [x] Verified `document.documentElement.scrollWidth <= document.documentElement.clientWidth` across `320px` (both default `4` servings and scaled states with the Reset button visible, and with both tabs and `<details>` expanded).

**How to verify:**
1. Open DevTools Responsive Design Mode and set viewport width to `320px`.
2. Check both **Ingredients** and **Method** tabs, scale servings to `12` (so the `3×` badge and Reset button appear), and expand **Quick Ingredients**.
3. Run `document.documentElement.scrollWidth <= document.documentElement.clientWidth` in the console and verify it returns `true` with no clipped text or overflowing inputs.
