# Footprint — Kebijakan Privasi

**Pembaruan Terakhir:** 2026-12-03 · **ID Paket:** `app.footprint.size`

> **Bahasa:** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | [Português (Brasil)](PRIVACY_POLICY.pt-BR.md) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | [日本語](PRIVACY_POLICY.ja.md) | [한국어](PRIVACY_POLICY.ko.md) | [简体中文](PRIVACY_POLICY.zh-CN.md) | [हिन्दी](PRIVACY_POLICY.hi.md) | Bahasa Indonesia | [Türkçe](PRIVACY_POLICY.tr.md) | [العربية](PRIVACY_POLICY.ar.md)

## 1. Penyimpanan Lokal & Pengukuran Kamera di Perangkat
Semua konversi ukuran, pencarian tabel standar dan merek, profil keluarga, serta pengukuran kaki lewat kamera berjalan **100% lokal** di perangkat Anda. Foto yang diambil untuk mengukur kaki diproses hanya di memori lokal dan **tidak pernah keluar dari ponsel Anda**.

## 2. Tanpa Iklan & Tanpa Pelacak
Footprint tidak memuat **SDK iklan**, **analitik perilaku**, maupun **pustaka pelacakan pihak ketiga**.

## 3. Mode Offline Sumber Terbuka (Varian `foss`)
Build `foss` sumber terbuka (didistribusikan melalui F-Droid, IzzyOnDroid, dan GitHub Releases) menghapus semua SDK Google Play Services dan Firebase. Seluruh data tetap berada secara eksklusif di perangkat Anda kecuali Anda mengekspor cadangan JSON atau PDF kalibrasi secara manual.

## 4. Sinkronisasi Cloud Opsional (Varian `play`)
Masuk akun bersifat sepenuhnya opsional. Jika Anda memilih masuk dengan Google atau Email pada build Google Play, hanya alamat email, nama tampilan, profil keluarga tersimpan (beserta foto label sepatu opsional), dan tabel merek kustom yang disinkronkan ke ruang Footprint Anda yang terisolasi (Auth tenant `footprint-size-bfe7d`, database Firestore `footprint`). **Foto pengukuran kaki tidak pernah diunggah.** Anda dapat keluar atau menghapus akun cloud secara permanen kapan saja dari **Setelan**.

## 5. Kontrol Penyimpanan & Portabilitas Data
- Ekspor dan pulihkan cadangan JSON offline lengkap dari **Setelan -> Data & Privasi**.
- Hapus riwayat pengukuran lokal dengan satu ketukan.
- Hapus permanen akun cloud dan data tersinkron langsung di dalam aplikasi.

## 6. Penafian Panduan Ukuran
Footprint mengonversi ukuran memakai standar terbitan (ISO 9235, ISO 2816, Brannock) dan tabel merek sebagai panduan. Kecocokan akhir juga bergantung pada lebar, volume punggung kaki, dan cetakan produsen.
