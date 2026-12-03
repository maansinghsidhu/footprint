# Footprint

> **Idiomas:** [English](../../README.md) | Español | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Un conversor de tallas de calzado que trabaja en milímetros de pie y entiende que una talla no es un valor único.

La mayoría de conversores toman una US 9 y devuelven una EU 42. Eso no es una conversión, es una suposición distinta en cada marca y país: la escala europea avanza en medios puntos y las escalas americana y británica en tercios de pulgada. Footprint convierte cada talla a la longitud real de pie que calza y lee esa longitud en todas las demás escalas, avisando cuando una talla cubre más de una talla en otro sistema.

## Qué hace

- **Todos los públicos:** hombre, mujer, niños (Brannock infantil frente a tallas de tienda) y unisex.
- **Todos los sistemas:** Estados Unidos (US), Reino Unido (UK), Europa (EU), centímetros, pulgadas, Brasil (BR) y Japón (JP / Mondopoint).
- **Por talla o por largo de pie:** introduce una talla o el largo del pie y obtén la misma respuesta en ambos sentidos.
- **Medición por cámara sin conexión:** foto de un pie sobre papel con una tarjeta bancaria al lado como escala, medida en el teléfono a unos 1–2 mm de precisión con marcas ajustables a mano para el talón y el dedo más largo.
- **Tablas oficiales de 126 marcas:** 38 marcas incluyen su tabla oficial transcrita desde su web (proyecto Stride, licencia MIT) con URL y fecha; el resto usa la tabla del mercado (Zappos).
- **Comparación entre marcas:** un mismo pie, la talla en cada marca y sus diferencias destacadas.
- **Hoja de calibración imprimible:** PDF con cuadrícula cada 10 mm y cuatro marcas negras en las esquinas.
- **Perfiles del hogar:** ambos pies y tallas habituales con fotos de etiquetas, todo guardado localmente primero y con sincronización opcional en la compilación `play`.
- **Nada sale del teléfono:** cero anuncios, cero rastreadores, edición `foss` 100% sin conexión y compilación `play` con sincronización opcional.

## Pruebas y compilación

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Paquete Android: `app.footprint.size`
- Política de privacidad: [PRIVACY_POLICY.es.md](PRIVACY_POLICY.es.md)
