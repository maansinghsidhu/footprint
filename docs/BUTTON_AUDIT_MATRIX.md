# Footprint (`app.footprint.size`) — Complete Button, Feature & Screen Audit Matrix

**Audit Date**: 2026-12-05  
**Target Package**: `app.footprint.size`  
**Stack**: React 19 + TypeScript + Tailwind CSS + Capacitor 7 Android (`foss` & `play` flavors)  
**Target Locales (13)**: `en, es, pt-BR, fr, de, it, ja, ko, zh-CN, hi, id, tr, ar`

---

## 1. App Shell, Header, Navigation & Native Superpowers

| Screen / Surface | Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|---|
| Top Header | Brand Home Button | `aria-label="Footprint"` | Navigates to `convert` tab & triggers optional haptic | Verified |
| Top Header | Free Plan Badge Button | `Free Plan` (when `tier === 'free'`) | Navigates to `subscription` screen | Verified |
| Top Header (Mobile) | Help (`?`) Button | `nav-mobile-help` | Navigates to `help` screen | Verified |
| Top Header (Play, Signed-in) | User Email/Name Badge | `user.email` / `user.displayName` | Navigates to `account` settings | Verified |
| Top Nav (Desktop `md+`) | 7 Route Tabs | `nav-convert`, `nav-measure`, `nav-charts`, `nav-matrix`, `nav-people`, `nav-help`, `nav-account` | Switches route, sets `aria-current="page"` | Verified |
| Bottom Nav (Mobile `<md`) | 5 Route Tabs | `nav-mobile-convert`, `nav-mobile-measure`, `nav-mobile-charts`, `nav-mobile-people`, `nav-mobile-account` | Switches route; **fixed** text sizing (`text-[10px] sm:text-[11px]`) so long locales (`de`: `Einstellungen`) fit cleanly | Fixed & Verified |
| Android Native | Hardware Back Button | `CapacitorApp.addListener('backButton')` | Closes LegalModal if open, pops route history, or exits app | Verified |
| Android Native | App Shortcuts & Deep Links | `shortcuts.xml` (`app.footprint.size://measure\|charts\|people`) | Deep-links directly to Measure, Charts, or People | Verified |
| Android Native | Per-App Locale Bridge | `AppLocalePlugin` + `AppLocaleManager` + `locales_config.xml` | Syncs Android 13+ per-app locale with web i18n + RTL (`ar`) | Verified |

---

## 2. Convert Screen (`src/pages/Convert.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Category Segmented | `category-men`, `category-women`, `category-kids`, `category-unisex` | Switches fit category, resets chart to category default & updates conversions | Verified |
| Chart Selector | `chart` (`<select>`) | Selects Standard, Market, Brand, or Custom chart; **fixed** brand chart suffix localization in `chartLabel()` | Fixed & Verified |
| Input Mode Segmented | `mode-size`, `mode-foot` | Switches between "My size" and "My foot length" inputs | Verified |
| Size System Chips | `system-us`, `system-uk`, `system-eu`, `system-br`, `system-jp` | Sets input scale system (`US`, `UK`, `EU`, `BR`, `JP`) | Verified |
| Size Input | `size` | Accepts decimal/fraction/youth sizes (`9`, `42 2/3`, `5Y`) & computes all 5 scales + length range + notes | Verified |
| Foot Length Input | `foot` | Accepts cm or inches (per unit preference) & converts to nearest size across all scales | Verified |
| Chart Source Link | `chart-source` | Opens brand's official size guide URL in external browser | Verified |

---

## 3. Measure Screen (`src/pages/Measure.tsx` & `src/components/PhotoOverlay.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Which Foot Segmented | `foot-left`, `foot-right` | Selects left or right foot for history & saved profile entry | Verified |
| Print Calibration Sheet | `print-sheet` | Dynamically imports `jsPDF`, builds calibration PDF, triggers download & **fixed** displays `print-sheet-status` confirmation | Fixed & Verified |
| Take / Choose Photo | `camera-trigger` -> `camera` | Opens camera/file picker, runs on-device card/sheet/foot vision pipeline | Verified |
| By Hand Input + Use Button | `byhand`, `byhand-submit` | **Fixed** reactive `usePreferences()` unit, Enter key submit, and `byhand-submit` button alongside `onBlur` | Fixed & Verified |
| Photo Overlay Handles | `handle-quad:0..3`, `handle-heel`, `handle-toe` | Draggable corner/heel/toe handles recomputing homography & foot length live | Verified |
| Use This Measurement | `use-measurement` | Records measurement to local history, sets converter foot length, navigates to `convert` | Verified |
| Keep for Person (Pro) | `save-to`, `save-for-person` | Saves left/right foot length & width to selected household profile | Verified |
| History Entry Button | History list item button | Loads saved foot length into `convert` screen | Verified |
| Forget History | `measureForgetAll` button | Clears local measurement history (`localStorage`) | Verified |

---

## 4. Charts Screen (`src/pages/Charts.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Compare All Brands | `open-matrix` | Navigates to Cross-Brand Matrix (`matrix`) | Verified |
| Brand Pack Chips | `pack-athletic`, `pack-lifestyle`, `pack-kids`, `pack-work`, `pack-comfort`, `pack-outdoor` | Filters 126 brands by pack; **fixed** `min-h-[44px]` touch target | Fixed & Verified |
| Brand Search Input | `brand-search` | Searches across all 6 brand packs by brand name | Verified |
| Brand `Use` / `Pro` Button | `use-<brand.id>` | Selects brand's chart & navigates to `convert`; disabled (`Pro`) on Free tier for specialty packs | Verified |
| Free Pack Gate CTA | `upgrade-from-charts` | Navigates to `subscription` when `tier === 'free'` | Verified |
| Brand Source Links | Sources card list | **Fixed** localized chart labels via `chartLabel(one, t)` + external source URLs | Fixed & Verified |
| Custom Charts Gate CTA | `upgrade-custom-charts` | Navigates to `subscription` when `tier === 'free'` | Verified |
| Custom Chart Form | `chart-brand`, `chart-category`, `chart-rows`, `chart-source`, `chart-photo`, `chart-add` | Validates, parses rows, optionally attaches compressed label photo, saves custom chart | Verified |
| Custom Chart Row Actions | `user-chart-use-<id>`, `user-chart-forget-<id>` | **Fixed** added explicit `data-testid`s; activates custom chart in Converter or deletes it | Fixed & Verified |

---

## 5. Compare / Matrix Screen (`src/pages/Matrix.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Free Matrix Gate CTA | `upgrade-matrix` | Navigates to `subscription` when `tier === 'free'` | Verified |
| Matrix Foot Length Input | `matrix-foot` | Recalculates US/UK/EU sizes across all 38 brand-specific charts & highlights brand disagreements | Verified |

---

## 6. People Screen (`src/pages/People.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Free People Gate CTA | `upgrade-people` | Navigates to `subscription` when `tier === 'free'` | Verified |
| Add Person Input & Button | `person-name`, `person-add` | Creates persisted household profile & auto-expands it | Verified |
| Open / Close Person | `person-toggle-<id>` | Expands or collapses saved shoe sizes & actions | Verified |
| Add Size Form | `size-brand`, system `<select>`, `size-label`, `label-photo`, `size-add` | Adds brand/system/size & optional compressed label photo to profile | Verified |
| Forget Person | `person-remove-<id>` | Deletes household profile from storage (and cloud when signed in on Play) | Verified |

---

## 7. Help Screen (`src/pages/Help.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| 4 Reference Cards | `helpMeaningTitle`, `helpNumbersTitle`, `helpMeasureTitle`, `helpNotDoTitle` | Displays localized sizing methodology, ISO/Brannock references, measurement guide & privacy guarantees | Verified |

---

## 8. Settings / Account Screen (`src/pages/Account.tsx`)

| Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|
| Account Card (FOSS) | `settingsAccountStorageTitle` | Shows `100% Offline` badge and offline backup instructions (no dead auth buttons) | Verified |
| Account Card (Play Guest) | `open-auth`, `Saved People` button | Opens optional Auth screen or People screen | Verified |
| Account Card (Play Signed-in) | `sync-now`, `sign-out` -> `sign-out-confirm`, `delete-account-start` -> `delete-account-step2` -> `delete-account-confirm` | Real cloud sync, 1-step logout confirmation, 2-step + re-auth account deletion | Verified |
| Manage Plan & Compare | `open-subscription` | Navigates to `subscription` page | Verified |
| Theme Segmented | `pref-theme-system`, `pref-theme-light`, `pref-theme-dark` | Switches theme (`data-theme` + `meta[name="theme-color"]`), persisted | Verified |
| Foot Length Unit | `pref-unit-cm`, `pref-unit-in` | Switches `cm` / `in` across Convert, Measure, Matrix, People, persisted | Verified |
| Language Picker | `language-selector` -> `language-dialog` (`language-option-system` + 13 `language-option-<tag>`) | Changes web + Android per-app locale & toggles `dir="rtl"` for Arabic | Verified |
| Default Category | `pref-category` | Persists default category (`men`, `women`, `kids`, `unisex`) | Verified |
| Haptic Feedback Switch | `pref-haptics` | Toggles `navigator.vibrate` preference (`aria-checked`) | Verified |
| Export / Import Backup | `export-backup`, `import-backup` -> `import-backup-input` | Exports JSON backup (**fixed** deferred blob revoke) & imports/merges profiles, charts, history, prefs | Fixed & Verified |
| Clear Measurement History | `clear-cache` -> `clear-cache-confirm` | 2-step confirmation clears local measurement cache & shows notice | Verified |
| Legal Links | `open-privacy`, `open-terms`, `open-licenses` | Opens `LegalModal` for Privacy Policy, Terms of Service, Open-Source Licenses | Verified |
| About & Growth | `rate-app`, `share-app`, `send-feedback` | Opens Play/GitHub link, triggers Web Share / Clipboard fallback notice, opens `mailto:` | Verified |
| Developer & Plan Preview | `developer-preview-section` -> `tier-preview-pro`, `tier-preview-free` | Collapsible QA toggle switching Free vs Pro entitlements at runtime | Verified |

---

## 9. Subscription, Auth & Legal Modal (`SubscriptionPage.tsx`, `AuthPage.tsx`, `LegalModal.tsx`)

| Screen | Control / Element | Selector / `data-testid` | Expected Real Function | Code Status |
|---|---|---|---|---|
| Subscription | Back to Settings | `subBackToSettings` button | Returns to `account` settings | Verified |
| Subscription | Plan Selector Cards | `plan-monthly`, `plan-yearly`, `plan-lifetime` | Selects billing tier card (`aria-pressed`) | Verified |
| Subscription | Unlock Pro / Restore | `upgrade-pro`, `restore-purchases` | Switches `tier` to `'pro'` & displays `subscription-status` | Verified |
| Subscription | Manage Subscription (Play) | `manage-subscription` | Opens Google Play Subscriptions URL | Verified |
| Subscription | Terms / Privacy Links | `settingsTermsLink`, `settingsPrivacyPolicyLink` | Opens `LegalModal` | Verified |
| Auth (FOSS) | Manage Local Backups / Continue | `authManageLocalBackups`, `continue-offline` | Navigates to `account` or returns to converter | Verified |
| Auth (Play) | Google / Email / Reset | `sign-in-google`, `auth-mode-*`, `name`, `email`, `password`, `toggle-password`, `forgot-password`, `sign-in-email`, `continue-offline` | Full Firebase Auth / Local Preview sign-in, sign-up, password reset & offline continue | Verified |
| Legal Modal | Close / Escape | `legal-modal-close` | Closes modal and restores underlying page | Verified |
