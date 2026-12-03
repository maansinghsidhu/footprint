# 足迹尺码（Footprint）

> **语言：** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | 简体中文 | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

一款以毫米级真实脚长为基础、精准处理不同国家刻度与品牌鞋楦差异的鞋码换算与量脚应用。

大多数换算器直接把 US 9 当成 EU 42，但欧码按半码递增，美码与英码按 1/3 英寸递增，刻度并不对齐。Footprint 先将尺码换算成对应的真实脚长，再读取其他体系中的对应尺码；若跨越多个尺码，会如实给出区间。

## 核心功能

- **全人群覆盖：** 男款、女款、儿童（区分 Brannock 刻度与零售童码）和中性款。
- **7 大体系：** 美码（US）、英码（UK）、欧码（EU）、厘米（cm）、英寸（in）、巴西码（BR）与日本码（JP / Mondopoint）。
- **双向换算：** 输入鞋码或输入脚长，结果完全一致。
- **离线相机量脚：** 将银行卡放在白纸上脚旁拍照，本机即可在约 1~2 毫米精度内完成测量，并支持手动微调脚后跟、脚趾和卡片角点。
- **126 个品牌：** 其中 38 个自带品牌官网尺码表（基于 MIT 协议的 Stride 项目整理，附网址与核对日期），其余采用 Zappos 市场通用表并明确标示。
- **跨品牌横向对比：** 同一双脚在各品牌对应几码、差异何在，一目了然。
- **可打印校准纸：** 含 10 毫米网格与四角黑标的 A4 PDF。
- **家庭成员档案：** 记录左右脚长、常穿尺码及鞋标照片；本地优先保存，`play` 版支持可选云同步。
- **数据不出手机：** 零广告、零追踪器、`foss` 版 100% 离线运行。

## 测试与运行

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Android 包名：`app.footprint.size`
- 隐私政策：[PRIVACY_POLICY.zh-CN.md](PRIVACY_POLICY.zh-CN.md)
