# Footprint — Design Identity & Visual System

## 1. Visual Archetype: **Warm Brannock Editorial**
Footprint draws inspiration from classic **brass-and-ebony Brannock measuring instruments** and **bespoke cobbler ledgers**. Rather than looking like a cold generic SaaS tool or a darkroom clone, Footprint pairs warm archival paper surfaces (or oiled espresso leather in Dark mode) with crisp antique-brass caliper accents, hairline dividers, editorial serif display titles, and strictly tabular numerals (`tnum`) so every shoe size and millimetre span lines up cleanly.

## 2. Color System (Light & Dark AA+ Contrast)

### Light Mode (Default — Warm Brannock Ledger)
- **Canvas (`--color-ink-950`)**: `#f7f3eb` (Warm Parchment)
- **Surface Card (`--color-ink-900`)**: `#fffdf9` (Archival Ivory)
- **Recessed Surface (`--color-ink-850`)**: `#efe8da` (Linen)
- **Hairline Border (`--color-ink-800`)**: `#e2d7c3`
- **Muted Text (`--color-ink-500`)**: `#6b5e4e` (4.9:1 on Ivory)
- **Secondary Text (`--color-ink-300`)**: `#3d342a`
- **Primary Ink (`--color-ink-100`)**: `#1b1510` (15.8:1 on Ivory)
- **Brass Accent (`--color-sole-500` / `--color-sole-400`)**: `#9f5a08` / `#8b4d05` (high-contrast burnished brass)
- **Semantic Positive (`--color-meadow-400`)**: `#15803d`
- **Semantic Alert (`--color-alert-400`)**: `#b91c1c`

### Dark Mode (Espresso Leather & Luminous Brass)
- **Canvas (`--color-ink-950`)**: `#120e0b` (Deep Espresso)
- **Surface Card (`--color-ink-900`)**: `#1c1612` (Oiled Leather)
- **Recessed Surface (`--color-ink-850`)**: `#271f19`
- **Hairline Border (`--color-ink-800`)**: `#3a2f26`
- **Muted Text (`--color-ink-500`)**: `#a89987` (5.6:1 on Leather)
- **Secondary Text (`--color-ink-300`)**: `#dfd5c7`
- **Primary Ink (`--color-ink-100`)**: `#f8f2e8` (15.1:1 on Leather)
- **Brass Accent (`--color-sole-500` / `--color-sole-400`)**: `#d98a2b` / `#e8a54b` (luminous brass, AA+ on dark surfaces)
- **Semantic Positive (`--color-meadow-400`)**: `#4ade80`
- **Semantic Alert (`--color-alert-400`)**: `#f87171`

## 3. Typography
- **Display / Brand Title**: `Georgia, Cambria, 'Times New Roman', serif` — editorial authority for headings and the `Footprint · Brannock Ledger` masthead.
- **UI & Body**: `'Inter var', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` with `font-feature-settings: 'cv02', 'cv03', 'cv04', 'tnum'`.
- **Measurements & Tables**: `font-variant-numeric: tabular-nums` (`tnum`) across all size outputs, cm/in spans, and cross-brand comparison tables.

## 4. Bespoke Visuals & Motion
- **Brannock Caliper & Footprint Emblem (`BrandMark.tsx`)**: Custom vector illustration showing a graduated Brannock sole silhouette, brass heel-to-ball caliper ticks, and optional cloud-sync badge on Login/Sign-Up and Subscription screens.
- **Interactive Camera Measurement Overlay (`PhotoOverlay.tsx`)**: Precision draggable heel (crimson), toe (meadow green), and 4-corner reference card handles (cobalt blue) with `touch-none` pointer capture.
- **Tactile Haptics**: Optional subtle haptic feedback (`navigator.vibrate(10)`) on size conversions, tab switches, and measurement locks (configurable in Settings -> App Preferences).

## 5. Native Android Capabilities
- **Zero-Friction Cold Start**: Lands immediately on the offline converter in `< 1s` with zero forced login or paywall.
- **Edge-to-Edge Safe Insets**: Sticky header respects `env(safe-area-inset-top)`, bottom navigation respects `env(safe-area-inset-bottom)`, and Android system bar color syncs with Light/Dark theme.
- **Static App Shortcuts (`shortcuts.xml`)**: Long-press launcher shortcuts for **Convert Size**, **Measure Foot**, and **Saved People**.
- **Flavor Isolation (`foss` vs `play`)**:
  - `foss`: Pure offline build, zero Firebase/GMS/Credential Manager libraries, local JSON backup/restore.
  - `play`: Optional Identity Platform tenant (`footprint-size-bfe7d`), Named Firestore (`footprint`), and Android Credential Manager 1-tap Google Sign-In.
