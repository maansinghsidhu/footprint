# Footprint

> **Lingue:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | Italiano | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Un convertitore di taglie scarpe che lavora in millimetri reali del piede e sa che una taglia non è un numero assoluto.

La maggior parte dei convertitori trasforma una US 9 in EU 42, ma si tratta di una stima: la scala europea procede a mezzi punti mentre quelle americana e britannica a terzi di pollice. Footprint converte ogni taglia nella lunghezza del piede corrispondente e la legge in tutte le altre scale, segnalando quando una taglia copre più valori.

## Cosa fa

- **Per tutti:** uomo, donna, bambini (scala Brannock e negozi) e unisex.
- **Tutti i sistemi:** Stati Uniti (US), Regno Unito (UK), Europa (EU), centimetri, pollici, Brasile (BR) e Giappone (JP / Mondopoint).
- **Taglia o lunghezza del piede:** stesso risultato in entrambe le direzioni.
- **Misurazione con fotocamera offline:** foto del piede su carta con una carta bancaria accanto, calcolata sul telefono entro ~1–2 mm con indicatori regolabili a mano.
- **126 marchi:** 38 con tabella ufficiale dal sito del marchio (progetto Stride, licenza MIT) con link e data; gli altri usano la tabella di mercato (Zappos).
- **Confronto tra marchi:** un solo piede, la risposta di ogni marchio e le differenze evidenziate.
- **Foglio di calibrazione stampabile:** PDF con griglia da 10 mm e quattro segni neri agli angoli.
- **Profili di casa:** entrambi i piedi, taglie e foto delle etichette, salvati in locale con sync opzionale nella build `play`.
- **Nulla lascia il telefono:** zero pubblicità, zero tracker, edizione `foss` 100% offline.

## Test e avvio

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Pacchetto Android: `app.footprint.size`
- Informativa sulla privacy: [PRIVACY_POLICY.it.md](PRIVACY_POLICY.it.md)
