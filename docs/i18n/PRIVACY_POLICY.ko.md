# 풋프린트(Footprint) — 개인정보 처리방침

**최종 업데이트:** 2026-12-03 · **패키지 ID:** `app.footprint.size`

> **언어:** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | [Português (Brasil)](PRIVACY_POLICY.pt-BR.md) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | [日本語](PRIVACY_POLICY.ja.md) | 한국어 | [简体中文](PRIVACY_POLICY.zh-CN.md) | [हिन्दी](PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](PRIVACY_POLICY.id.md) | [Türkçe](PRIVACY_POLICY.tr.md) | [العربية](PRIVACY_POLICY.ar.md)

## 1. 기기 내 저장 및 로컬 카메라 측정 우선
모든 사이즈 변환, 표준 및 브랜드 차트 조회, 가족 프로필, 카메라 발 길이 측정은 기기에서 **100% 로컬**로 실행됩니다. 발 측정을 위해 촬영한 사진은 기기 메모리에서만 처리되며 **절대 휴대폰 밖으로 나가지 않습니다**.

## 2. 광고 제로 및 트래커 제로
Footprint에는 **광고 SDK**, **행동 분석 도구**, **제3자 추적 라이브러리**가 전혀 포함되어 있지 않습니다.

## 3. 오픈소스 오프라인 모드(`foss` 빌드)
F-Droid, IzzyOnDroid, GitHub Releases에 배포되는 `foss` 빌드는 모든 Google Play 서비스와 Firebase SDK를 제거합니다. 사용자가 수동으로 JSON 백업이나 보정 PDF를 내보내지 않는 한 모든 데이터는 기기 내에만 저장됩니다.

## 4. 선택적 클라우드 동기화(`play` 빌드)
계정 로그인은 완전히 선택 사항입니다. Google Play 버전에서 Google 또는 이메일로 로그인한 경우에만 이메일 주소, 표시 이름, 저장된 가족 프로필(첨부된 신발 라벨 사진 포함), 사용자 브랜드 표가 격리된 Footprint 작업 공간(Auth 테넌트 `footprint-size-bfe7d`, Firestore 데이터베이스 `footprint`)에 동기화됩니다. **발 측정 사진은 절대 업로드되지 않습니다.** **설정**에서 언제든 로그아웃하거나 클라우드 계정과 데이터를 영구 삭제할 수 있습니다.

## 5. 로컬 저장소 제어 및 데이터 이동성
- **설정 -> 데이터 및 개인정보**에서 오프라인 JSON 백업을 내보내고 복원할 수 있습니다.
- 한 번의 탭으로 로컬 측정 기록을 삭제할 수 있습니다.
- 앱 내에서 클라우드 계정과 동기화된 데이터를 영구 삭제할 수 있습니다.

## 6. 사이즈 안내 면책 조항
Footprint는 공개 표준(ISO 9235, ISO 2816, 브래녹) 및 브랜드 표를 참고용으로 제공합니다. 실제 착화감은 발볼, 발등 높이 및 제조사 라스트에 따라 달라질 수 있습니다.
