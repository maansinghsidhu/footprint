# Footprint

> **Idiomas:** [English](../../README.md) | [Español](README.es.md) | Português (Brasil) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

Um conversor de tamanhos de calçados que calcula em milímetros reais do pé e sabe que um número nunca é igual em todo lugar.

A maioria dos conversores transforma um US 9 em EU 42. Isso não é conversão, é um chute: a escala europeia avança em metades e as escalas americana e britânica em terços de polegada. O Footprint converte um tamanho no comprimento real do pé que ele calça e lê esse comprimento em todos os outros sistemas, avisando quando um número cobre mais de um tamanho em outra escala.

## O que o app faz

- **Todos os públicos:** masculino, feminino, infantil (escala Brannock e numeração de loja) e unissex.
- **Todos os sistemas:** Estados Unidos (US), Reino Unido (UK), Europa (EU), centímetros, polegadas, Brasil (BR) e Japão (JP / Mondopoint).
- **Por tamanho ou comprimento do pé:** informe um número ou o comprimento do pé e obtenha a mesma resposta nos dois sentidos.
- **Medição pela câmera offline:** foto do pé sobre papel com um cartão bancário ao lado, medido no aparelho com precisão de ~1–2 mm e ajuste manual de calcanhar e dedo.
- **126 marcas:** 38 com tabela oficial transcrita da página da própria marca (projeto Stride, licença MIT) com link e data; as demais usam a tabela de mercado (Zappos).
- **Comparação entre marcas:** um mesmo pé, a resposta de cada marca e as divergências destacadas.
- **Folha de calibração em PDF:** grade a cada 10 mm e quatro marcas pretas nos cantos.
- **Perfis da casa:** ambos os pés, tamanhos usados e fotos de etiquetas, salvos localmente primeiro com sincronização opcional na versão `play`.
- **Nada sai do telefone:** zero anúncios, zero rastreadores, edição `foss` 100% offline e versão `play` com backup opcional.

## Testes e execução

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Pacote Android: `app.footprint.size`
- Política de privacidade: [PRIVACY_POLICY.pt-BR.md](PRIVACY_POLICY.pt-BR.md)
