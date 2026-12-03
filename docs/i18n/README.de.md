# Footprint

> **Sprachen:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | Deutsch | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Ein Schuhgrößen-Umrechner, der in echten Millimetern Fußlänge rechnet und berücksichtigt, dass Größen je nach Skala und Marke variieren.

Die meisten Umrechner machen aus US 9 pauschal EU 42. Das ist nur geraten: Europa zählt in halben Schritten, US und UK in Drittelzoll. Footprint rechnet eine Größe in die reale Fußlänge um und liest diese in allen Systemen ab — inklusive Überschneidungen.

## Funktionen

- **Alle Gruppen:** Herren, Damen, Kinder (Brannock vs. Handelsgrößen) und Unisex.
- **Alle Systeme:** USA (US), Großbritannien (UK), Europa (EU), Zentimeter, Zoll, Brasilien (BR) und Japan (JP / Mondopoint).
- **Größe oder Fußlänge:** Beide Eingaberichtungen liefern dasselbe exakte Ergebnis.
- **Offline-Kameramessung:** Foto des Fußes auf Papier neben einer Bankkarte, lokal auf ca. 1–2 mm berechnet, mit verschiebbaren Fersen- und Zehenmarkern.
- **126 Marken:** 38 mit offizieller Tabelle von der Herstellerseite (Stride-Projekt, MIT-Lizenz) samt URL und Prüfdatum; übrige nutzen die Markttabelle (Zappos).
- **Markenvergleich:** Ein Fuß, alle Markenantworten und Abweichungen auf einen Blick.
- **Druckbares Kalibrierblatt:** A4-PDF mit 10-mm-Raster und vier Eckmarken.
- **Haushaltsprofile:** Beide Füße, getragene Größen und Etikettenfotos — lokal zuerst, optionaler Cloud-Sync im `play`-Build.
- **Alles bleibt lokal:** Keine Werbung, keine Tracker, reine Offline-`foss`-Variante.

## Tests & Build

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Android-Paket: `app.footprint.size`
- Datenschutzerklärung: [PRIVACY_POLICY.de.md](PRIVACY_POLICY.de.md)
