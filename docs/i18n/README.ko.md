# 풋프린트(Footprint)

> **언어:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | 한국어 | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md)

밀리미터 단위의 실제 발 길이를 기준으로 계산하여 브랜드와 규격마다 다른 신발 사이즈 차이를 정확히 다루는 변환기입니다.

대부분의 변환기는 US 9를 무조건 EU 42로 바꾸지만, 유럽 규격은 0.5 단위, 미국·영국 규격은 1/3인치 단위로 움직여 맞지 않습니다. Footprint는 사이즈를 먼저 실제 발 길이로 변환한 뒤 각 규격으로 읽어 주며, 하나의 사이즈가 여러 사이즈를 덮을 때는 그 범위를 함께 보여 줍니다.

## 주요 기능

- **모든 착용 대상:** 남성, 여성, 아동(브래녹 및 시중 규격 구분), 남녀공용.
- **7가지 규격:** 미국(US), 영국(UK), 유럽(EU), 센티미터(cm), 인치(in), 브라질(BR), 일본(JP / 몬도포인트).
- **양방향 변환:** 사이즈를 입력하든 발 길이를 입력하든 동일한 결과를 계산합니다.
- **오프라인 카메라 측정:** 종이 위 발 옆에 은행 카드를 두고 촬영하면 기기 내에서 약 1~2 mm 정밀도로 측정하며 뒤꿈치와 발가락 표식을 손으로 미세 조정할 수 있습니다.
- **126개 브랜드 지원:** 그중 38개는 공식 사이트에서 확인한 자체 표(MIT 라이선스 Stride 프로젝트, 출처 URL 및 확인일 포함)를 탑재했고, 나머지는 시장 표준표(Zappos)를 사용합니다.
- **브랜드 간 비교:** 한 사람의 발 길이에 대해 모든 브랜드가 제시하는 치수와 차이를 한눈에 보여 줍니다.
- **인쇄용 보정 시트:** 10 mm 격자와 네 모서리 검은 표식이 포함된 A4 PDF.
- **가족 프로필:** 양발 길이, 신는 사이즈, 라벨 사진을 기기에 저장하며 `play` 빌드에서는 선택적 클라우드 동기화를 지원합니다.
- **기기 밖으로 나가지 않는 데이터:** 광고 없음, 트래커 없음, `foss` 에디션은 100% 오프라인.

## 테스트 및 실행

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Android 패키지: `app.footprint.size`
- 개인정보 처리방침: [PRIVACY_POLICY.ko.md](PRIVACY_POLICY.ko.md)
