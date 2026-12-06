# Footprint (`app.footprint.size`) — Deep QA Button, Feature & 13-Language Visual Audit Report

- **Package ID**: `app.footprint.size`
- **Repository**: https://github.com/maansinghsidhu/footprint
- **Pull Request**: https://github.com/maansinghsidhu/footprint/pull/2 (`feat/deep-qa-button-i18n-audit` -> `main`)
- **Final 100% Green GitHub Actions Run**: https://github.com/maansinghsidhu/footprint/actions/runs/47616650316
  - **Stage 1 — Web, Unit, Purity & Playwright E2E**: `success` (`https://github.com/maansinghsidhu/footprint/actions/runs/47616650316/job/145978189259`)
  - **Stage 1b — Android Gradle Lint & Unit Tests**: `success` (`https://github.com/maansinghsidhu/footprint/actions/runs/47616650316/job/145978188955`)
  - **Stage 2 — Dual-Flavor Android APKs, Purity & KVM Maestro E2E**: `success` (`https://github.com/maansinghsidhu/footprint/actions/runs/47616650316/job/145978943265`)
  - **KVM Emulator Suite**: 5/5 Maestro E2E flows `SUCCESS` (`0` failures), 51/51 button action screenshots captured, 26/26 locale screenshots captured across all 13 locales, `0` logcat `FATAL EXCEPTION` errors.

---

## 1. Button & Feature E2E Verification (`maestro-artifacts/buttons/`)

All 5 Maestro E2E flows executed directly against the compiled FOSS debug APK (`app-foss-debug.apk`, `app.footprint.size`) on the GitHub Actions API 33 KVM emulator (`pixel_6`, `x86_64`), generating `buttons_contact_sheet.png` and 51 full-resolution PNGs:

| Flow / Duration | # | Screenshot (`buttons/<name>`) | Verified Action & Real Outcome | Verdict |
|---|---|---|---|---|
| `01_convert_all_buttons` (`77.95s`) | 01 | `01_convert_initial.png` | Cold launch renders Converter (`Footprint`, `Your size`, US `9` -> UK `8` / EU `41`) | Pass |
| `01_convert_all_buttons` | 02 | `02_convert_category_women.png` | Tap `Women` segmented tab -> switches table to `Standard - women` & recalculates (`United Kingdom 7`) | Pass |
| `01_convert_all_buttons` | 03 | `03_convert_category_kids.png` | Tap `Children` segmented tab -> switches table to children's Brannock scale | Pass |
| `01_convert_all_buttons` | 04 | `04_convert_kids_chart_select.png` | Tap chart `<select>` -> choose `Standard - children (small sizes, 1Y to 13Y)` & recalculate (`9Y` -> UK `8.5`) | Pass |
| `01_convert_all_buttons` | 05 | `05_convert_category_unisex.png` | Tap `Unisex` segmented tab -> switches chart to `Standard - unisex` | Pass |
| `01_convert_all_buttons` | 06 | `06_convert_category_men.png` | Tap `Men` segmented tab -> returns to `Standard - men` | Pass |
| `01_convert_all_buttons` | 07 | `07_convert_system_eu.png` | Tap `EU` chip -> recalculates (`41` -> US `9` / UK `8` or input switch to EU scale) | Pass |
| `01_convert_all_buttons` | 08 | `08_convert_system_us.png` | Tap `US` chip -> restores US `9` input system | Pass |
| `01_convert_all_buttons` | 09 | `09_convert_mode_foot_27cm.png` | Tap `My foot length` + enter `27` -> calculates US `9.5` / UK `8.5` / EU `42.5` | Pass |
| `01_convert_all_buttons` | 10 | `10_help_screen.png` | Tap header `?` button -> opens `Help` screen (`What the sizes mean`, `Where the numbers come from`) | Pass |
| `01_convert_all_buttons` | 11 | `11_help_bottom.png` | Scroll Help screen -> displays `How to measure a foot` and `What this app does not do` | Pass |
| `01_convert_all_buttons` | 12 | `12_header_home_return.png` | Tap header `Footprint` brand logo -> returns cleanly to `Convert` screen | Pass |
| `02_measure_all_buttons` (`42.27s`) | 13 | `13_measure_initial.png` | Tap bottom nav `Measure` -> renders setup diagram (`A4` card reference), `Left` selected | Pass |
| `02_measure_all_buttons` | 14 | `14_measure_which_foot.png` | Tap `Right` then `Left` foot toggle -> switches active foot cleanly | Pass |
| `02_measure_all_buttons` | 15 | `15_measure_print_sheet.png` | Tap `Print the calibration sheet` -> generates PDF via `jsPDF` & renders green `Calibration sheet PDF generated.` banner | Pass |
| `02_measure_all_buttons` | 16 | `16_measure_byhand_to_convert.png` | Enter `27.8` in `byhand` input + tap `Use` (`byhand-submit`) -> records history & navigates to `Convert` (`27.8 cm`) | Pass |
| `02_measure_all_buttons` | 17 | `17_measure_accuracy_card.png` | Return to `Measure` & scroll -> displays `Camera` button (`Take or choose a picture`) & `Check the marks` / `How accurate is this` cards | Pass |
| `03_charts_and_matrix_all_buttons` (`118.93s`) | 18 | `18_charts_intro.png` | Tap `Charts` tab -> displays `The charts` (126 brands, 38 official) & `The brands` packs | Pass |
| `03_charts_and_matrix_all_buttons` | 19 | `19_matrix_initial.png` | Tap `Compare all brands side by side` -> opens `Your size in every brand` matrix table | Pass |
| `03_charts_and_matrix_all_buttons` | 20 | `20_matrix_foot_28cm.png` | Edit `matrix-foot` input to `28` -> updates Nike/adidas/New Balance/PUMA/Reebok/ASICS/Vans rows live | Pass |
| `03_charts_and_matrix_all_buttons` | 21 | `21_charts_pack_filter.png` | Tap pack chips (`Outdoor`, `Athletic`, etc.) & search -> filters brand rows | Pass |
| `03_charts_and_matrix_all_buttons` | 22 | `22_charts_use_nike_in_convert.png` | Tap `Use` on Nike -> switches Converter chart to `Nike - Men` & verifies `https://www.nike.com/...` source link | Pass |
| `03_charts_and_matrix_all_buttons` | 23 | `23_charts_custom_added.png` | Fill custom chart form (`Timberland`, URL, row mapping) + tap `Add this chart` -> persists custom entry in `Your Charts` | Pass |
| `03_charts_and_matrix_all_buttons` | 24 | `24_charts_custom_used.png` | Tap `Use` on `Timberland` -> activates `Test Boots - added by you` in Converter | Pass |
| `03_charts_and_matrix_all_buttons` | 25 | `25_charts_custom_forgotten.png` | Return & tap `Forget` -> removes custom chart cleanly | Pass |
| `04_people_all_buttons` (`40.74s`) | 26 | `26_people_empty.png` | Tap `People` tab -> displays empty household profiles prompt (`On this phone`) | Pass |
| `04_people_all_buttons` | 27 | `27_people_added_marnie.png` | Enter `Marnie` + tap `Add` -> creates & expands `Marnie` profile card | Pass |
| `04_people_all_buttons` | 28 | `28_people_size_added.png` | Fill brand/size form + tap `Add size` -> saves size entry inside `Marnie` card | Pass |
| `04_people_all_buttons` | 29 | `29_people_toggle_open.png` | Tap `Close` then `Open` (`person-toggle-*`) -> collapses and re-expands saved sizes | Pass |
| `04_people_all_buttons` | 30 | `30_people_forgotten.png` | Tap `Forget this person` -> deletes `Marnie` and restores empty state | Pass |
| `05_settings_subscription_free_pro_legal` (`133.06s`) | 31 | `31_settings_top_foss.png` | Tap `Settings` -> shows `Account & Storage` (`100% Offline`), `Subscription & Plan` (`Footprint Pro`), `App Preferences` | Pass |
| `05_settings_subscription_free_pro_legal` | 32 | `32_subscription_top.png` | Tap `Manage Plan & Compare` -> opens Subscription screen (`Back to Settings`, Monthly/Annual/Lifetime cards) | Pass |
| `05_settings_subscription_free_pro_legal` | 33 | `33_subscription_plan_unlock.png` | Select Monthly/Annual/Lifetime cards + tap `Pro Unlocked` -> displays inline `Footprint Pro tools are unlocked on this device.` | Pass |
| `05_settings_subscription_free_pro_legal` | 34 | `34_subscription_restore.png` | Tap `Restore Purchases` -> displays inline `Entitlements refreshed. Pro features are active on this device.` | Pass |
| `05_settings_subscription_free_pro_legal` | 35 | `35_subscription_compare_table.png` | Scroll -> renders `Free vs Pro comparison` 7-row feature matrix & Privacy/Terms links | Pass |
| `05_settings_subscription_free_pro_legal` | 36 | `36_settings_preferences.png` | Tap `Back to Settings` -> returns to `App Preferences` card | Pass |
| `05_settings_subscription_free_pro_legal` | 37 | `37_settings_theme_dark.png` | Tap `Dark` theme -> applies dark warm-espresso palette | Pass |
| `05_settings_subscription_free_pro_legal` | 38 | `38_settings_theme_light.png` | Tap `Light` theme -> applies warm cream daylight palette across app & status chrome | Pass |
| `05_settings_subscription_free_pro_legal` | 39 | `39_settings_unit_cm.png` | Toggle `Inches (in)` -> `Centimetres (cm)` -> persists foot-length unit preference | Pass |
| `05_settings_subscription_free_pro_legal` | 40 | `40_settings_haptics.png` | Toggle `Haptic feedback` Off -> On -> updates pill (`aria-checked`) cleanly | Pass |
| `05_settings_subscription_free_pro_legal` | 41 | `41_settings_export_backup.png` | Tap `Export Backup` -> triggers JSON backup download & shows inline `Local backup exported.` | Pass |
| `05_settings_subscription_free_pro_legal` | 42 | `42_settings_clear_history.png` | Tap `Clear Measurement History` -> `Confirm clear` -> clears history & shows inline `Local measurement history cleared.` | Pass |
| `05_settings_subscription_free_pro_legal` | 43 | `43_legal_privacy_modal.png` | Tap `Privacy Policy` -> opens `LegalModal` with Privacy Policy content | Pass |
| `05_settings_subscription_free_pro_legal` | 44 | `44_legal_terms_modal.png` | Close & tap `Terms of Service` -> opens `LegalModal` with Terms content | Pass |
| `05_settings_subscription_free_pro_legal` | 45 | `45_legal_licenses_modal.png` | Close & tap `Open-Source Licenses` -> opens `LegalModal` with OSS license attributions | Pass |
| `05_settings_subscription_free_pro_legal` | 46 | `46_settings_free_preview.png` | Expand `Developer & Plan Preview` -> tap `Free` -> displays red `Free Plan` badge in header | Pass |
| `05_settings_subscription_free_pro_legal` | 47 | `47_people_free_gate.png` | Tap `People` in Free preview -> gates profiles with `View Pro Plans` CTA | Pass |
| `05_settings_subscription_free_pro_legal` | 48 | `48_charts_free_gate.png` | Tap `Charts` -> `Outdoor` in Free preview -> shows `Pro` lock badges & `View Pro Plans` CTA | Pass |
| `05_settings_subscription_free_pro_legal` | 49 | `49_header_free_badge_upgrade.png` | Tap header `Free Plan` badge -> `Unlock Footprint Pro` -> removes `Free Plan` badge & restores Pro tier | Pass |
| `05_settings_subscription_free_pro_legal` | 50 | `50_settings_language_dialog.png` | Tap `System Default` under `LANGUAGE` -> opens scrollable 14-option Language Picker dialog | Pass |
| `05_settings_subscription_free_pro_legal` | 51 | `51_settings_language_ar_selected.png` | Scroll & tap `العربية` -> live switches app UI, numerals layout, and `dir="rtl"` (`فوت برينت`, `تحويل`..`الإعدادات`) | Pass |

---

## 2. 13-Language Emulator Visual Verification (`maestro-artifacts/i18n/`)

Every target locale (`en, es, pt-BR, fr, de, it, ja, ko, zh-CN, hi, id, tr, ar`) was applied via Android 13 per-app locale (`adb shell cmd locale set-app-locales app.footprint.size --locales <loc>`), cold-launched on Home (`<loc>_01_home.png`) and deep-linked to Charts (`<loc>_02_charts.png` via `app.footprint.size://charts`), assembled into `i18n_contact_sheet.png`, and visually inspected:

| Locale | Home Screenshot | Charts Deep-Link Screenshot | Key / Strings Parity | Visual Layout, Script & Overflow Verdict |
|---|---|---|---|---|
| `en` | `i18n/en_01_home.png` | `i18n/en_02_charts.png` | Baseline | Crisp warm daylight & typography; 0 overlaps |
| `es` | `i18n/es_01_home.png` | `i18n/es_02_charts.png` | 100% | `¿Para quién es?`, `Las tablas`, `Ajustes` all fit cleanly with 0 truncation |
| `pt-BR` | `i18n/pt-BR_01_home.png` | `i18n/pt-BR_02_charts.png` | 100% | `Para quem é`, `As tabelas`, bottom tabs fit cleanly |
| `fr` | `i18n/fr_01_home.png` | `i18n/fr_02_charts.png` | 100% | `Pour qui`, `Les tableaux`, `Paramètres` render with clean wrapping |
| `de` | `i18n/de_01_home.png` | `i18n/de_02_charts.png` | 100% | `Standard - Herren`, `Meine Fußlänge`, `Einstellungen` (long bottom nav label) fit cleanly inside bar |
| `it` | `i18n/it_01_home.png` | `i18n/it_02_charts.png` | 100% | `Per chi è`, `Le tabelle`, `Impostazioni` fit cleanly; Privacy Policy link localized (`Informativa sulla privacy`) |
| `ja` | `i18n/ja_01_home.png` | `i18n/ja_02_charts.png` | 100% | Japanese glyphs sharp; `ユニセックス` renders on one clean line inside `Segmented` after `min-w-fit` fix |
| `ko` | `i18n/ko_01_home.png` | `i18n/ko_02_charts.png` | 100% | Hangul glyphs crisp; `착용 대상`, `유니섹스`, `사이즈표` render cleanly |
| `zh-CN` | `i18n/zh-CN_01_home.png` | `i18n/zh-CN_02_charts.png` | 100% | Simplified Chinese `足迹尺码`, `品牌对照表`, `设置` render cleanly |
| `hi` | `i18n/hi_01_home.png` | `i18n/hi_02_charts.png` | 100% | Devanagari ligatures (`फुटप्रिंट`, `किसके लिए है`, `सेटिंग्स`) crisp with proper line-height |
| `id` | `i18n/id_01_home.png` | `i18n/id_02_charts.png` | 100% | `Untuk siapa`, `Tabel ukuran`, `Setelan` clean with 0 clipping |
| `tr` | `i18n/tr_01_home.png` | `i18n/tr_02_charts.png` | 100% | `Kimin için`, `Tablolar`, `Ayarlar` (dotted/dotless Turkish casing preserved) clean |
| `ar` | `i18n/ar_01_home.png` | `i18n/ar_02_charts.png` | 100% | Full `dir="rtl"` & `android:supportsRtl="true"`: brand logo right-aligned, `?` button left-aligned, segmented pills reversed (`رجالي` on right), dropdown chevron on left, bottom nav mirrored (`تحويل` -> `الإعدادات`), charts card mirrored |

---

## 3. Defects Found & Fixed During This Audit

### App & Localization Fixes
1. **Non-reactive unit preference in `Measure` (`src/pages/Measure.tsx`)**: Replaced one-shot `readPreferences().lengthUnit` in `MeasurePage` and `BothFeet` with `usePreferences()`, added Enter-key submit plus an explicit `Use` (`byhand-submit`) button alongside `onBlur`, and added localized `print-sheet-status` feedback after generating the calibration sheet PDF.
2. **Untranslated chart suffix & Italian Privacy Policy link (`src/i18n/`)**: Localized child/youth brand chart suffixes (`- babies and toddlers`, `- little children`, `- youth`) via `chartLabel()` in `src/i18n/engineDisplay.ts` across all 13 locales and translated `settingsPrivacyPolicyLink` (`'Informativa sulla privacy'`) in `src/i18n/locales/it.ts`. Also added missing `aria-label`s in `src/pages/Charts.tsx` and `src/pages/People.tsx` and explicit `data-testid`s on custom chart row actions (`user-chart-use-*`, `user-chart-forget-*`) and increased `pack-*` chip touch height to `min-h-[44px]`.
3. **Japanese segmented tab overflow (`src/components/ui.tsx`) & German mobile nav label wrapping (`src/App.tsx`)**: Updated `Segmented` buttons to `min-w-fit flex-1 whitespace-nowrap` so `ユニセックス` never overflows, and tightened mobile bottom-nav tab sizing (`px-0.5 py-2 text-[10px] sm:text-[11px]`) so long words (`Einstellungen`, `Impostazioni`) never wrap awkwardly.
4. **Cold-start deep links & route scroll reset (`src/App.tsx`)**: Added cold-start `CapacitorApp.getLaunchUrl()` handling so `shortcuts.xml` / deep links (`app.footprint.size://charts`, etc.) open cleanly from terminated state, and added `window.scrollTo({ top: 0 })` on route transitions in `go()`.
5. **Inline status confirmation visibility (`src/pages/Account.tsx`, `src/pages/SubscriptionPage.tsx`)**: Placed export/import/clear notices inline inside `Data & Privacy` (`data-privacy-notice`), deferred `URL.revokeObjectURL(url)` by 10s for Android WebView downloads, and moved `subscription-status` inline directly beneath the `Pro Unlocked` / `Restore Purchases` buttons.
6. **Removed template unit test stub (`android/app/src/test/java/app/footprint/size/`)**: Deleted placeholder `ExampleUnitTest.java` (`2 + 2 == 4`) and expanded `LocalizationTest.java` with real `AppLocaleManager.displayNameForTag` verification.

### CI & Real-Device Verification Pipeline Fixes
1. **Unified CI workflow (`.github/workflows/ci.yml` & `.github/scripts/run_maestro.sh`)**: Configured real KVM API 33 emulator runner + Maestro executing all 5 end-to-end button flows, collecting all 51 individual PNGs, running the 13-locale sweep (`26` PNGs + logcat fatal check), and generating `buttons_contact_sheet.png` + `i18n_contact_sheet.png`.
2. **Hardened KVM harness against runner flakiness (`.github/scripts/run_maestro.sh`, `.maestro/05_settings_subscription_free_pro_legal.yaml`)**: Added post-boot `anr_show_background 0` and UIAutomator ANR dismissal for transient Pixel Launcher ANRs on shared CI runners, replaced a stdin-draining `while read` loop with `mapfile` array iteration so all 5 flows execute reliably, avoided fixed bottom-nav swipe collisions, tuned controlled `900ms` swipes for sticky-header clearance on `SubscriptionPage`, and matched composite accessibility labels (`".*Deutsch.*"`, `".*العربية.*"`) cleanly inside `LanguageModal`.
