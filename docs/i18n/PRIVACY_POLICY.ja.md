# フットプリント（Footprint）— プライバシーポリシー

**最終更新日:** 2026-12-03 · **パッケージ ID:** `app.footprint.size`

> **言語:** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | [Português (Brasil)](PRIVACY_POLICY.pt-BR.md) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | 日本語 | [한국어](PRIVACY_POLICY.ko.md) | [简体中文](PRIVACY_POLICY.zh-CN.md) | [हिन्दी](PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](PRIVACY_POLICY.id.md) | [Türkçe](PRIVACY_POLICY.tr.md) | [العربية](PRIVACY_POLICY.ar.md)

## 1. 端末内保存とローカルカメラ計測
すべてのサイズ変換、サイズ表検索、家族プロフィール、カメラによる足長計測は **100% 端末内**で完結します。計測用に撮影した足の写真もローカルメモリ内のみで処理され、**端末の外へ送信されることは一切ありません**。

## 2. 広告ゼロ・トラッカーゼロ
Footprint には**広告 SDK**、**行動分析ツール**、**第三者トラッキングライブラリ**が一切含まれていません。

## 3. オープンソース版オフラインモード（`foss` フレーバー）
F-Droid・IzzyOnDroid・GitHub Releases 向けの `foss` ビルドでは Google Play Services と Firebase SDK を完全に除外しています。手動で JSON バックアップや校正用 PDF を書き出さない限り、すべてのデータは端末内にのみ留まります。

## 4. 任意のクラウド同期（`play` フレーバー）
サインインは完全に任意です。Google Play 版で Google またはメールログインを利用した場合に限り、メールアドレス、表示名、家族プロフィール（添付された靴ラベル写真を含む）、カスタムサイズ表のみが Footprint 専用の隔離領域（Auth テナント `footprint-size-bfe7d`、Firestore データベース `footprint`）へ同期されます。**足の計測写真は一切アップロードされません。** ログアウトやクラウドアカウントの完全削除は**設定**からいつでも行えます。

## 5. ローカル管理とデータポータビリティ
- **設定 -> データとプライバシー**からオフライン JSON バックアップを書き出し・復元できます。
- ワンタップでローカル計測履歴を消去できます。
- アプリ内からクラウドアカウントと同期データを完全に削除できます。

## 6. サイズ案内に関する免責事項
Footprint は公開規格（ISO 9235・ISO 2816・ブラノック）およびブランド表に基づく参考値を表示します。実際のフィット感は足幅や甲の高さ、靴の木型によっても異なります。
