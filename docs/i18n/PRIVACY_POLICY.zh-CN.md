# 足迹尺码（Footprint）— 隐私政策

**最后更新：** 2026-12-03 · **应用包名：** `app.footprint.size`

> **语言：** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | [Português (Brasil)](PRIVACY_POLICY.pt-BR.md) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | [日本語](PRIVACY_POLICY.ja.md) | [한국어](PRIVACY_POLICY.ko.md) | 简体中文 | [हिन्दी](PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](PRIVACY_POLICY.id.md) | [Türkçe](PRIVACY_POLICY.tr.md) | [العربية](PRIVACY_POLICY.ar.md)

## 1. 本地存储与端侧相机测量优先
所有尺码换算、标准与品牌表查询、家庭成员档案以及相机测脚长均在你的设备上 **100% 本地**运行。用于测量脚长的照片仅在本地内存中处理，**绝不会离开你的手机**。

## 2. 零广告与零追踪
Footprint 不包含**任何广告 SDK**、**任何行为统计分析**以及**任何第三方追踪库**。

## 3. 开源离线模式（`foss` 版本）
开源 `foss` 构建版本（发布于 F-Droid、IzzyOnDroid 和 GitHub Releases）移除了所有 Google Play 服务与 Firebase SDK。除非你手动导出 JSON 备份或校准 PDF，否则所有数据均只保存在你的本机中。

## 4. 可选云同步（`play` 版本）
账号登录完全可选。仅当你在 Google Play 版本中选择使用 Google 或邮箱登录时，你的邮箱地址、显示名称、家庭成员档案（含可选鞋标照片）及自定义尺码表才会同步到专属隔离的 Footprint 云空间（Auth 租户 `footprint-size-bfe7d`，Firestore 数据库 `footprint`）。**脚部测量照片绝不会上传。** 你可以随时在**设置**中退出登录或永久删除云账号与同步数据。

## 5. 本地控制与数据可迁移性
- 在**设置 -> 数据与隐私**中随时导出与恢复离线 JSON 备份。
- 一键清除本机测量历史。
- 在应用内直接永久删除云账号及同步备份。

## 6. 尺码参考免责声明
Footprint 根据公开标准（ISO 9235、ISO 2816、Brannock）和品牌尺码表提供换算参考；实际合脚程度还受鞋宽、脚背高度及厂商鞋楦调整影响。
