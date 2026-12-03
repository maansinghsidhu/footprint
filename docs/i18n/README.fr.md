# Footprint

> **Langues :** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | Français | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Un convertisseur de pointures qui travaille en millimètres de pied et sait qu’une pointure n’est pas une valeur unique.

La plupart des convertisseurs transforment un US 9 en EU 42. Ce n’est pas une conversion : l’échelle européenne progresse par demi-points et les échelles US et UK par tiers de pouce. Footprint convertit chaque pointure en longueur réelle du pied puis lit cette longueur dans toutes les autres échelles, en signalant les recouvrements.

## Fonctionnalités

- **Pour tous :** homme, femme, enfant (échelle Brannock et pointures commerce) et unisexe.
- **Tous les systèmes :** États-Unis (US), Royaume-Uni (UK), Europe (EU), centimètres, pouces, Brésil (BR) et Japon (JP / Mondopoint).
- **Pointure ou longueur du pied :** saisissez l’un ou l’autre et obtenez exactement la même réponse.
- **Mesure par caméra hors ligne :** photo du pied sur papier avec une carte bancaire à côté, mesurée sur le téléphone à ~1–2 mm avec repères ajustables à la main.
- **126 marques :** 38 avec le tableau officiel issu du site de la marque (projet Stride, licence MIT) avec URL et date ; les autres utilisent le tableau du marché (Zappos).
- **Comparaison multi-marques :** un même pied, la réponse de chaque marque et les écarts mis en évidence.
- **Feuille de calibration imprimable :** grille PDF tous les 10 mm et quatre repères noirs.
- **Profils du foyer :** deux pieds, pointures portées et photos d’étiquettes, stockés en local d’abord avec synchronisation optionnelle dans l’édition `play`.
- **Rien ne quitte le téléphone :** zéro pub, zéro traceur, édition `foss` 100 % hors ligne.

## Tests et commandes

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Paquet Android : `app.footprint.size`
- Politique de confidentialité : [PRIVACY_POLICY.fr.md](PRIVACY_POLICY.fr.md)
