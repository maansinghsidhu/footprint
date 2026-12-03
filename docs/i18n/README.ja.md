# フットプリント（Footprint）

> **言語:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | 日本語 | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

足の長さ（ミリメートル）を基準に換算し、ブランドや規格ごとのサイズ差を正確に扱う靴サイズ変換アプリです。

一般的な変換表では US 9 を一律に EU 42 としますが、欧州規格は0.5刻み、米英規格は1/3インチ刻みのため一致しません。Footprint はサイズを一度「実際の足長」へ変換してから各規格へ読み替え、複数サイズにまたがる場合も正確に示します。

## 主な特徴

- **全カテゴリー対応:** メンズ・レディース・キッズ（ブラノック規格と市販サイズを区別）・ユニセックス。
- **7つの規格:** 米国(US)・英国(UK)・欧州(EU)・センチメートル(cm)・インチ(in)・ブラジル(BR)・日本(JP / モンドポイント)。
- **双方向換算:** 靴サイズからでも足長からでも同一の結果を返します。
- **オフラインカメラ計測:** 紙の上に足と銀行カードを並べて撮影するだけで約1〜2 mm精度で計測。かかと・つま先・カード四隅は指で調整できます。
- **126ブランド収録:** うち38ブランドは公式サイトから取得した独自表（Stride プロジェクト・MIT ライセンス、URL・確認日付き）を搭載。その他は市場標準表（Zappos）を使用。
- **ブランド横断比較:** 同じ足長での各ブランドのサイズ差を一目で表示。
- **印刷用キャリブレーションシート:** 10 mm 方眼と四隅の黒マーカー付き A4 PDF。
- **家族プロフィール:** 左右の足長・着用サイズ・靴ラベル写真を端末内に保存（`play` 版では任意クラウド同期対応）。
- **端末完結:** 広告ゼロ・トラッカーゼロ・`foss` 版は完全オフライン。

## テストとビルド

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Android パッケージ: `app.footprint.size`
- プライバシーポリシー: [PRIVACY_POLICY.ja.md](PRIVACY_POLICY.ja.md)
