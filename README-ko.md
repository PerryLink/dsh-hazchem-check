# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 법규 시효 경보(2026-05-01)**: 『중화인민공화국 위험화학물질안전법』(주석령 제64호)이 2026-05-01 시행되었으며, 구 『위험화학물질안전관리조례』(국무원령 제591호)는 2026-11-05 폐지되었습니다. 규칙 갱신 전 신법 원문을 직접 확인하세요.

## 개요

`dsh-hazchem-check`는 안전 관리자와 위험화학물질 담당자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 점검 플러그인입니다. JSON/YAML 위험화학물질 대장 및 중대위험원 식별 기록을 `rules/hazchem-check.yaml`(`HZ-001`–`HZ-008`)으로 검사하여 품명·위험성 구분, 저장량 숫자 파싱, 임계량, 중대위험원 판정 정합성, 평가 근거, SDS 번호, CAS 번호 고유성 및 자리표시자 잔류를 행·열 단위로 보고합니다.

![dsh-hazchem-check 도구 카드](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. 대화창에서 기본 샘플(`samples/quickstart/input/HZ-001-unsafe.json`) 실행:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. 또는 빌드 후 오프라인 검증 실행:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

예상 요약 출력: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`.

## 핵심 기능

- **8개 대장 완결성·산술 규칙(`HZ-001`–`HZ-008`)**: 품명·위험성 구분, 저장량 파싱, 저장량·임계량·판정 정합성, 임계량 기재, 헤더 근거, SDS 번호, CAS 중복, 자리표시자를 검사합니다.
- **유연한 열 이름 및 단위 파싱**: 대소문자·기호를 무시하고 열 이름을 매칭하며 `1,500 kg` 같은 단위 포함 수치도 추출합니다.
- **명시적 `skipped` 및 인용 가드**: CAS 열이 없으면 `skipped`로 기록하며, GB 18218—2018 임계량 표를 내장하지 않으므로 심각도는 `warn`/`info` 상한으로 제한됩니다.
- **읽기 전용·비재결 출력**: 원본 파일을 변경하지 않고 `issues`/`skipped`/`warnings`를 반환합니다.

## 작동 방식

자료 파이프라인(JSON/YAML → `parseTable` → `rows[]`)과 규칙 파이프라인(`rules/hazchem-check.yaml` → `loadRulesetFile`)이 `runTableCheck`에서 합류하여 메모리 내 결정론적 점검을 수행합니다.

![dsh-hazchem-check 흐름도](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## 명령, 도구 및 UI

- **도구**: `hazchem_check`(JSON/YAML 파일 경로 또는 인라인 텍스트 지원; 상세 내용은 [docs/configuration.md](docs/configuration.md)).
- **UI**: 별도 슬롯 없이 DSH 호스트 도구 카드로 직접 렌더링됩니다.

## 설정

플러그인 설정으로 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`를 지원합니다. 규칙별 어휘 및 허용 오차 설정은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 순수 로컬 읽기 전용 ESM(`network: false`, `writes: []`).
- **범위 밖 4가지 오류**: GB 18218—2018 표 1/표 2 임계량을 내장하지 않으므로 임계량 조회 오류, 다중 위험성 최저 임계량 선택, 동일 설비 다물질 비율 합산(`S = Σ q_i/Q_i ≥ 1`), 설계 최대량 대 실재고 차이는 검증하지 않습니다.
- **적용 제외 범위**: 장외 운송, 원자력·군사 시설, 광업, 해상 유가스 채굴에는 적용되지 않으며 법정 안전평가 결론을 대체하지 않습니다.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환), Node.js `^24.22.3 || >=26.13.1`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참고.

## 확장 및 고급 사용법

- **사용자 지정 규칙·어휘**: `rules/hazchem-check.yaml`을 복사해 `HZ-003`의 `overValues`/`atMostValues` 또는 `HZ-008`의 `terms`를 수정하고 `rulesFile`로 지정하세요.
- **다중 창고 대장**: 동일 CAS 번호가 여러 창고에 정상 등록된 경우 `disabledRules: [HZ-007]`로 중복 검사를 끌 수 있습니다.

## FAQ

**저장량이 임계량보다 큰데 판정이 "아니오"로 적힌 행을 찾아내나요?**
네. `HZ-003`이 대장에 기재된 저장량·임계량과 판정 간의 모순을 행 단위로 보고합니다(임계량 수치 자체의 정확성은 검증하지 않음).

**동일 설비 다물질의 `S = q1/Q1 + q2/Q2`를 계산해 주나요?**
아니요. 다물질 합산은 전문 안전평가 업무이며 본 플러그인은 행 단위 정합성만 확인합니다.

**같은 CAS 번호가 두 창고에 있으면 왜 `HZ-007`이 발생하나요?**
중복 합산 위험을 알리기 위함입니다. 의도된 다중 창고 등록이라면 `HZ-007`을 비활성화하세요.

## 생태계 및 상호운용성

PerryLink의 DeepSeek Harness 플러그인 제품군에 속하며 `dsh-hazplan-check`, `dsh-hidden-risk-map`, `dsh-guard-plan-qc`와 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 검사, 테스트, `check:citations`, README 동기화, 자체 완결성, 락파일 검사를 실행합니다. 라이선스는 [Apache-2.0](LICENSE)입니다.
