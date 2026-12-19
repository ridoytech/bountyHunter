# UI_GUIDE.md — Apple-style design system

The whole product uses one visual language: calm, spacious, precise, in the spirit of Apple's Human Interface Guidelines. We take the principles (clarity, deference, depth), not Apple's logos or assets.

**Direction in one line:** content first, quiet chrome, generous space, soft depth, spring motion, and one accent color doing all the talking.

Mobile first (390px), then tablet, then desktop. This is a study and journaling tool used daily on a phone, so one-handed use matters.

---

## 1. Principles

1. **Clarity.** Every screen has one job. Large title, one primary action, the rest is secondary.
2. **Deference.** Interface stays out of the way. Data (the day's lesson, the trade, the number) is the hero, not borders and boxes.
3. **Depth.** Layers communicate hierarchy: translucent bars, sheets that rise over content, subtle shadows. No heavy outlines.
4. **Restraint.** One accent color. One radius family. One shadow family. Remove decoration before adding it.
5. **Calm tone.** Trading is emotional. The UI must never use urgency tricks (flashing red, confetti on profit, "you're on fire"). Celebrate discipline, not profit.

---

## 2. Design tokens

All tokens are CSS variables on `:root`, redefined for dark mode. Tailwind reads them. Never hard-code a hex in a component.

### Color

Neutral surfaces carry the UI. Semantic colors are used only for meaning.

```css
:root {
  /* surfaces */
  --bg:            #F5F5F7;   /* app background (grouped) */
  --surface:       #FFFFFF;   /* cards, sheets */
  --surface-2:     #F2F2F7;   /* inset fields, segmented bg */
  --surface-glass: rgba(255,255,255,.72); /* bars, with backdrop blur */

  /* text */
  --label:         #1D1D1F;
  --label-2:       #6E6E73;   /* secondary */
  --label-3:       #8E8E93;   /* tertiary, placeholders */
  --separator:     rgba(60,60,67,.16);

  /* accent (single) */
  --accent:        #0A84FF;
  --accent-press:  #0070E0;
  --accent-soft:   rgba(10,132,255,.12);

  /* semantic */
  --positive:      #248A3D;   /* followed rules, passed, +R */
  --negative:      #D70015;   /* broke rules, -R, danger */
  --caution:       #B25000;   /* warnings, news window */
  --positive-soft: rgba(36,138,61,.12);
  --negative-soft: rgba(215,0,21,.10);
  --caution-soft:  rgba(178,80,0,.12);
}

:root[data-theme="dark"] {
  --bg:            #000000;
  --surface:       #1C1C1E;
  --surface-2:     #2C2C2E;
  --surface-glass: rgba(28,28,30,.72);
  --label:         #F5F5F7;
  --label-2:       #AEAEB2;
  --label-3:       #8E8E93;
  --separator:     rgba(84,84,88,.55);
  --accent:        #0A84FF;
  --accent-press:  #409CFF;
  --accent-soft:   rgba(10,132,255,.20);
  --positive:      #30D158;
  --negative:      #FF453A;
  --caution:       #FF9F0A;
}
```

Rules:

- Support light and dark. Follow `prefers-color-scheme`, allow manual override, store the choice.
- Contrast: text on surface is at least AA. Check `--label-2` and `--label-3` on every surface.
- **Never use red/green alone to convey a result.** Pair with a sign (+0.8R / −1.0R), an icon, or text.
- Phase colors (roadmap): used only as small dots or the week-ring tint, never as large fills.
  Foundation `#34C759`-family teal, Price Action blue, Risk & Psychology orange, SMC purple, Advanced pink, Strategy green, Forward Test gold. Keep saturation low and use `--*-soft` backgrounds.

### Typography

Use the system font stack so Apple devices get SF Pro natively. Provide Inter as a loaded fallback for other devices, and a Bangla face that sits well beside it.

```css
:root {
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display",
               "Inter", "Noto Sans Bengali", "Hind Siliguri", system-ui, sans-serif;
  --font-mono: "SF Mono", ui-monospace, "JetBrains Mono", Menlo, monospace;
}
```

- Load Inter and Noto Sans Bengali through `next/font` (self-hosted, `display: swap`). Mixed Bangla + English lines must look balanced: check baseline and x-height, set Bangla line-height slightly larger.
- Mono is used only for prices, lot sizes and tabular numbers. Use `font-variant-numeric: tabular-nums` for every number column.

Type scale (iOS-inspired, rem based, sentence case):

| Role | Size / Line | Weight | Use |
|---|---|---|---|
| Large Title | 34 / 41 | 700 | screen title at top of scroll |
| Title 1 | 28 / 34 | 700 | section hero |
| Title 2 | 22 / 28 | 600 | card group titles |
| Headline | 17 / 22 | 600 | list item titles |
| Body | 17 / 24 | 400 | main text |
| Callout | 16 / 22 | 400 | secondary text |
| Subhead | 15 / 20 | 400 | meta |
| Footnote | 13 / 18 | 400 | captions, helper text |
| Caption | 12 / 16 | 500 | badges |

Bangla text: add about 0.1 to line-height, never letter-space Bangla. Body line length under 70 characters. Headings use tight but not negative letter-spacing for Bangla (set `letter-spacing: 0` for `lang="bn"`).

### Spacing, radius, shadow

- Spacing scale (4pt grid): 4, 8, 12, 16, 20, 24, 32, 40, 56. Default screen padding 16 on phone, 24 on tablet, 32 on desktop.
- Radius family (concentric): small 8, control 12, card 20, sheet 28. Nested elements use a smaller radius than their container (container minus padding).
- Cards use fill contrast and space, not borders. Where a divider is needed use a 0.5px `--separator` line inset from the left.
- Shadows: one soft family only.
  `--shadow-card: 0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06)`
  Dark mode uses no shadow; use surface elevation (`--surface` → `--surface-2`) instead.

### Materials

Top bars, tab bar and sheets use a translucent material:

```css
.glass {
  background: var(--surface-glass);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  border-bottom: .5px solid var(--separator);
}
```

Provide an opaque fallback when `backdrop-filter` is unsupported or when "reduce transparency" is requested.

---

## 3. Layout and navigation

### Phone (default)

- **Bottom tab bar** (glass, safe-area aware), 5 tabs max: **Today · Journal · Tools · Insights · More**.
  - Today: current day, lesson, practice, session clock, next news.
  - Journal: trade list, new trade.
  - Tools: calculators, session clock, notes library.
  - Insights: backtest dashboard, rule score, AI report.
  - More: roadmap map, plan documents, settings.
- **Large title** that collapses into a small centered title in a glass nav bar on scroll.
- Primary creation action ("New trade") is a floating button above the tab bar or a `+` in the nav bar, not both.
- Detail pages push from the right; creation and pickers use **bottom sheets** (grabber, detents medium/large, swipe to dismiss).
- Respect safe areas: `env(safe-area-inset-*)`. Keep tap targets at least 44×44.

### Desktop

- Sidebar (translucent, collapsible) replaces the tab bar. Content column max width 720px for reading, up to 1120px for dashboards.
- Detail opens in a right-hand inspector or a centered sheet. ⌘K command palette is available everywhere.

### Grouped lists

The main building block is the iOS "inset grouped list": a rounded `--surface` container with rows separated by hairlines. Use it for settings, journal rows, checklist, day tasks. Prefer a list over a grid of cards.

---

## 4. Components

Build with Radix primitives, restyle fully. Do not ship the default look of any library.

**Buttons**
- Primary: filled `--accent`, white text, radius 12, height 50 on phone (44 compact). One per screen.
- Secondary: `--accent-soft` fill with accent text. Tertiary: text only.
- Destructive: `--negative` text in a secondary style; filled red only inside a confirm sheet.
- Pressed state: scale 0.97 with 120ms ease; disabled at 40% opacity. Loading shows an inline spinner and keeps width.

**Inputs**
- Filled `--surface-2` fields, radius 12, 17px text (prevents iOS zoom), clear button, visible label above, helper text below.
- Number fields show the unit inside (pip, lot, $, R) and use tabular numbers. Show validation inline in plain language ("SL must be below entry for a buy").
- Use native-feeling pickers: date/time wheel on phone, segmented control for two to four options (Buy / Sell).

**Segmented control** for views (Day / Week / Month), toggles for booleans, steppers for lot size.

**Cards** are used sparingly for a single hero object (today's lesson, equity curve). Everything else is a grouped list.

**Sheets & alerts**
- Bottom sheet with grabber and 28px top radius. Destructive confirmations use an action sheet (title, explanation, destructive action, cancel).
- Toasts are small glass pills at the top, auto-dismiss in 3s, same verb as the action ("Trade saved").

**Progress**
- Day ring (Apple-Fitness-like, single ring): shows the day within the current week. The 20-week map uses a row of small week rings with state: done, current, locked (lock glyph, 40% opacity).
- Never show a loud confetti. A subtle checkmark spring is enough.

**Charts**
- Quiet: thin 2px lines, no gridlines except a few faint horizontals, direct labels instead of legends where possible, no 3D, no gradients heavier than a 10% fade under the line.
- Equity curve: `--accent` line; drawdown shaded with `--negative-soft`. Tooltip on press-and-hold with haptic-like scale feedback.

**Icons**: SF Symbols-style line icons (use Lucide with stroke 1.75, rounded caps). Icon sizes 20 (inline), 24 (tab bar). Never mix filled and outline in one bar except for the selected tab (filled).

**Empty states**: one line explaining what this screen is for, one primary button. Example: "No trades yet. Log your first demo trade to see stats here." / "Add trade".

---

## 5. Motion

- Motion answers an action. No decorative entrances on page load, no looping animation.
- Use springs: stiffness about 300, damping about 30 for sheets; 400/35 for small controls. Typical durations 200–350ms.
- Page push: slide with slight parallax of the underlying page. Sheet: rise with spring, dim the background to 30%.
- Lists: swipe actions (delete, edit) with a rubber-band feel; layout changes animate (`layout` animations).
- **Respect `prefers-reduced-motion`**: replace slides with fades, remove parallax and springs.
- Haptics: use `navigator.vibrate` only for explicit confirmations on supported devices, and keep it optional in settings.

---

## 6. Content and tone (Bangla-first)

- Sentence case everywhere. Plain verbs. Same word for an action through the whole flow ("Save trade" → "Trade saved").
- Bangla copy is natural spoken-formal. Keep trading terms in English: pip, lot, SL, TP, RR, BOS, FVG.
- Errors say what happened and how to fix it, never apologize, never blame. Example: "Risk is above 2%. Lower the lot size or widen the account balance."
- Numbers: Latin digits by default; offer a Bangla-digit toggle in settings.
- Dates in `Asia/Dhaka`, 12-hour format with am/pm in Bangla locale, 24-hour toggle.
- **Discipline language, not performance hype.** Prefer "Rules followed: 92%" to "You crushed it". Loss days use neutral copy: "Day ended at −1.0R. Rules followed. Log what you learned."
- Every performance screen carries a small footnote: "Based on demo and backtest data. Not trading advice."

---

## 7. Key screens (wireframe intent)

### Today (phone)

```
┌─────────────────────────────┐
│ Today                    ◐  │  large title, theme/profile
│ Day 1 of 140 · Week 1       │
│                             │
│  ( ring )  Forex কী ও কারা  │  hero card: lesson of the day
│   1/3      trade করে        │
│  [ Start reading ]          │
│                             │
│ Practice                    │  grouped list
│ ○ Write EUR/USD in 5 lines  │
│ ○ 15 min journal            │
│                             │
│ Session now                 │  glass pill list
│ London  ● live   ends 9:00pm│
│ Next: New York in 2h 10m    │
└─────────────────────────────┘
 Today  Journal  Tools  Insights  More
```

### Journal list and new trade

- List grouped by day; each row: pair + side chip, setup name, result in R with sign, a small shield glyph for "rules followed" or a flag for "rules broken".
- New trade: bottom sheet, large detent, steps: Checklist → Details → Result. The checklist is the first step and cannot be skipped; a "no" doesn't block saving but marks the trade as rule-breaking.

### Calculator

- Segmented control: Position size · Margin · RR · Expectancy · Drawdown.
- Big result number (Title 1, tabular) with the formula shown beneath in Footnote.
- "Try it yourself first" toggle: user types their own answer, then taps Check.

### Insights

- Top: segmented (Backtest / Forward / Rules).
- Hero: equity curve card. Below: stat grid as an inset list (Win rate, Avg R, Expectancy, Max drawdown, Longest losing streak). Progress bar to 100 trades.

### Week map

- Vertical list of weeks grouped by phase header (colored dot, name). Each row has a ring, title, and state. Locked rows explain why: "Pass Week 2 checkpoint to unlock."

---

## 8. Accessibility and quality floor

- Visible focus ring: 3px `--accent` at 40% around focusable elements.
- Dynamic type: layout works at 200% text scale; never fix heights on text containers.
- Screen reader labels on icons, rings ("Week 3, in progress, 4 of 7 days done").
- Hit targets 44×44 minimum. No hover-only interactions.
- Test: 390px and 768px and 1280px, light and dark, Bangla and English, slow 3G, reduced motion on.
- Performance: no layout shift on fonts (`size-adjust` on fallbacks), images through `next/image`, charts lazy-loaded.

---

## 9. Do and don't

**Do**
- Use large titles, grouped lists, bottom sheets, glass bars.
- Let whitespace and type size make hierarchy.
- Keep one accent color. Use semantic colors only for meaning.
- Animate only in response to touch.

**Don't**
- No gradients as decoration, no neon, no glow, no emoji as icons.
- No heavy borders around every block, no card-in-card-in-card.
- No all-caps eyebrow labels above every heading.
- No gamified loud celebration, no red flashing on losses.
- No Apple logos, SF Symbols files, or Apple trademark assets. Style only.

---

## 10. Implementation notes

- Tailwind v4 with the tokens above mapped in `@theme`. Add a small set of utilities: `.glass`, `.grouped`, `.row`, `.sheet`.
- Components live in `apps/web/src/components/ui`. Each has a story or a test page at `/_ui`.
- Theme switch sets `data-theme` on `<html>` before paint (inline script) to avoid flash.
- Use `viewport-fit=cover` and safe-area padding on the tab bar and sheets.
- Build the design system (Phase 0) first and review it on a real phone before building feature screens.
