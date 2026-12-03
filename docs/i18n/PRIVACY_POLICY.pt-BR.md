# Footprint — Política de Privacidade

**Última atualização:** 2026-12-03 · **ID do pacote:** `app.footprint.size`

> **Idiomas:** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | Português (Brasil) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | [日本語](PRIVACY_POLICY.ja.md) | [한국어](PRIVACY_POLICY.ko.md) | [简体中文](PRIVACY_POLICY.zh-CN.md) | [हिन्दी](PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](PRIVACY_POLICY.id.md) | [Türkçe](PRIVACY_POLICY.tr.md) | [العربية](PRIVACY_POLICY.ar.md)

## 1. Armazenamento local e medição por câmera no aparelho
Todas as conversões, consultas a tabelas, perfis da casa e medições de pé por câmera rodam **100% localmente** no seu aparelho. Fotos tiradas para medir um pé são processadas apenas na memória local e **nunca saem do seu telefone**.

## 2. Zero anúncios e zero rastreadores
O Footprint não contém **SDKs de publicidade**, **análise comportamental** nem **bibliotecas de rastreamento de terceiros**.

## 3. Modo offline de código aberto (versão `foss`)
A versão aberta `foss` (F-Droid, IzzyOnDroid e GitHub Releases) remove todos os SDKs do Google Play Services e Firebase. Tudo permanece apenas no seu dispositivo, a menos que você exporte um backup JSON ou PDF de calibração.

## 4. Sincronização opcional na nuvem (versão `play`)
O login é totalmente opcional. Se optar por entrar com Google ou e-mail na versão da Google Play, apenas e-mail, nome de exibição, perfis salvos (com fotos opcionais de etiquetas) e tabelas personalizadas são sincronizados no seu espaço isolado do Footprint (tenant `footprint-size-bfe7d`, banco Firestore `footprint`). **Fotos de medição do pé nunca são enviadas.** Você pode sair ou excluir sua conta na nuvem a qualquer momento em **Ajustes**.

## 5. Controle local e portabilidade de dados
- Exporte e restaure backups JSON offline em **Ajustes -> Dados e privacidade**.
- Limpe o histórico local de medições com um toque.
- Exclua permanentemente sua conta na nuvem diretamente no app.

## 6. Aviso sobre guia de tamanhos
O Footprint converte tamanhos segundo normas publicadas (ISO 9235, ISO 2816, Brannock) e tabelas de marcas como guia. O caimento final também depende da largura, peito do pé e fôrma do fabricante.
