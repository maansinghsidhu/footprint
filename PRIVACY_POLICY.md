# Footprint — Privacy Policy

**Last Updated:** 2026-12-03 · **Package ID:** `app.footprint.size`

> **Languages:** English | [Español](docs/i18n/PRIVACY_POLICY.es.md) | [Português (Brasil)](docs/i18n/PRIVACY_POLICY.pt-BR.md) | [Français](docs/i18n/PRIVACY_POLICY.fr.md) | [Deutsch](docs/i18n/PRIVACY_POLICY.de.md) | [Italiano](docs/i18n/PRIVACY_POLICY.it.md) | [日本語](docs/i18n/PRIVACY_POLICY.ja.md) | [한국어](docs/i18n/PRIVACY_POLICY.ko.md) | [简体中文](docs/i18n/PRIVACY_POLICY.zh-CN.md) | [हिन्दी](docs/i18n/PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](docs/i18n/PRIVACY_POLICY.id.md) | [Türkçe](docs/i18n/PRIVACY_POLICY.tr.md) | [العربية](docs/i18n/PRIVACY_POLICY.ar.md)

## 1. On-Device Storage & Camera Measurement First
All size conversions, standard and brand chart lookups, household profiles, and camera foot measurements run **100% locally** on your device. Photographs taken to measure a foot are processed exclusively in local memory and **never leave your phone**.

## 2. Zero Ads & Zero Trackers
Footprint contains **no advertising SDKs**, **no behavioral analytics**, and **no third-party tracking libraries**.

## 3. Open-Source Offline Mode (`foss` Flavor)
The open-source `foss` build (distributed via F-Droid, IzzyOnDroid, and GitHub Releases) removes all Google Play Services and Firebase SDKs. Everything—measurements, household profiles, custom charts, and preferences—remains strictly on your device unless you manually export a JSON backup or calibration PDF.

## 4. Optional Cloud Sync (`play` Flavor)
Account sign-in is strictly optional. If you choose to sign in with Google or Email in the Google Play build, only your email address, display name, saved household profiles (with any optional shoe-label photos you attach), and custom brand charts are synced to your isolated Footprint workspace (Auth tenant `footprint-size-bfe7d`, Firestore database `footprint`). **Foot measurement photographs are never uploaded.** You can sign out or permanently delete your cloud account and synced backups anytime from **Settings**.

## 5. Local Storage Control & Data Portability
You retain full control of your data at all times:
- Export and restore full offline JSON backups from **Settings -> Data & Privacy**.
- Clear local measurement history with one tap.
- Permanently delete your cloud account and synced data directly inside the app.

## 6. Sizing Guide Disclaimer
Footprint converts sizes using published standards (ISO 9235, ISO 2816, Brannock) and transcribed brand charts as a sizing guide. Final shoe fit also depends on width, arch volume, and manufacturer last updates.
