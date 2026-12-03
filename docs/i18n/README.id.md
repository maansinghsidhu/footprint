# Footprint

> **Bahasa:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | Bahasa Indonesia | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Konverter ukuran sepatu yang menghitung dalam milimeter panjang kaki sebenarnya dan memahami bahwa satu angka ukuran tidak berarti sama di semua merek.

Kebanyakan konverter mengubah US 9 menjadi EU 42 begitu saja. Itu tebakan karena skala Eropa bergerak setengah angka sementara AS dan Inggris bergerak sepertiga inci. Footprint mengubah ukuran menjadi panjang kaki sebenarnya lalu membacanya di setiap skala lain, termasuk saat satu ukuran mencakup lebih dari satu nomor.

## Fitur utama

- **Semua kategori:** pria, wanita, anak (Brannock vs. ukuran toko), dan uniseks.
- **Semua sistem:** Amerika Serikat (US), Inggris (UK), Eropa (EU), sentimeter, inci, Brasil (BR), dan Jepang (JP / Mondopoint).
- **Dari ukuran atau panjang kaki:** masukkan salah satu dan dapatkan hasil yang konsisten.
- **Pengukuran kamera offline:** foto kaki di kertas bersama kartu bank dihitung di ponsel dengan ketelitian ~1–2 mm, dengan penanda tumit dan jari yang bisa digeser.
- **126 merek:** 38 merek memakai tabel resmi dari halaman merek sendiri (proyek Stride berlisensi MIT) dengan tautan dan tanggal; sisanya memakai tabel pasar (Zappos).
- **Perbandingan antar merek:** satu kaki, jawaban setiap merek, dan perbedaannya terlihat jelas.
- **Lembar kalibrasi PDF:** kisi 10 mm dan empat tanda hitam di sudut.
- **Profil keluarga:** kedua kaki, ukuran yang dipakai, dan foto label tersimpan lokal dengan sinkronisasi cloud opsional di versi `play`.
- **Tidak ada yang keluar dari ponsel:** nol iklan, nol pelacak, edisi `foss` 100% offline.

## Pengujian dan build

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Paket Android: `app.footprint.size`
- Kebijakan Privasi: [PRIVACY_POLICY.id.md](PRIVACY_POLICY.id.md)
