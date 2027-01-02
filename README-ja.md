# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法令鮮度アラート（2026-05-01）**：『中華人民共和国危険化学品安全法』（主席令第 64 号）は 2026-05-01 に施行され、旧『危険化学品安全管理条例』（国務院令第 591 号）は 2026-11-05 に廃止されました。規則更新前に新法の逐語条文を確認してください。

## 概要

`dsh-hazchem-check` は、EHS 担当者および危険化学品管理者向けの DeepSeek Harness（DSH）オフライン読み取り専用プラグインです。JSON/YAML の危険化学品台帳・重大危険源識別記録を `rules/hazchem-check.yaml`（`HZ-001`–`HZ-008`）で点検し、品名・危険性区分、貯蔵量の数値妥当性、臨界量、重大危険源判定の整合性、評価根拠、SDS 番号、CAS 番号の一意性、仮文字残留を行・列単位で出力します。

![dsh-hazchem-check ツールカード](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストール：

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. チャットで同梱サンプル（`samples/quickstart/input/HZ-001-unsafe.json`）を試す：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. またはビルド後にオフラインスクリプトを実行：

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

期待されるサマリー：`{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`。

## 主な機能

- **8 つの台帳網羅性・算術ルール（`HZ-001`–`HZ-008`）**：品名・危険性区分、貯蔵量解析、貯蔵量と臨界量・判定の整合性、臨界量記入、ヘッダー根拠、SDS 番号、CAS 重複、仮文字を検証します。
- **柔軟な列名・単位解析**：大文字小文字や記号の違いを無視して列名を照合し、`1,500 kg` のような単位付き数値も抽出します。
- **明示的な `skipped` と引用ガード**：CAS 列欠落時は `skipped` に記録。GB 18218—2018 臨界量表は同梱しないため重大度は `warn`/`info` 上限です。
- **読み取り専用・非裁定出力**：元ファイルを変更せず `issues`/`skipped`/`warnings` を返します。

## 仕組み

材料パイプライン（JSON/YAML → `parseTable` → `rows[]`）とルールパイプライン（`rules/hazchem-check.yaml` → `loadRulesetFile`）が `runTableCheck` で合流し、メモリ内で決定論的に評価します。

![dsh-hazchem-check フロー図](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`hazchem_check`（JSON/YAML ファイルまたはインライン文字列に対応。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：DSH ホストのツールカード上で直接描画されます。

## 設定

プラグイン設定として `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs` をサポートします。ルール単位の語彙・許容差設定は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限**：完全ローカル読み取り専用 ESM（`network: false`、`writes: []`）。
- **対象外の 4 誤り**：GB 18218—2018 表 1/表 2 の臨界量自体は同梱しないため、臨界量参照ミス、複数危険性の最小値選択、同一ユニット多物質比率合算（`S = Σ q_i/Q_i ≥ 1`）、設計最大量と実在庫の差異は判定できません。
- **適用範囲外**：場外輸送、原子力・軍事施設、採鉱、海洋油ガス採掘は対象外であり、法的届出結論を構成しません。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）、Node.js `^24.22.3 || >=26.13.1`。
- **履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **カスタムルール・語彙**：`rules/hazchem-check.yaml` を複製して `HZ-003` の `overValues`/`atMostValues` や `HZ-008` の `terms` を編集し、`rulesFile` で指定します。
- **複数倉庫台帳**：同一 CAS 番号が複数倉庫に出現する場合は `disabledRules: [HZ-007]` で重複チェックを無効化できます。

## FAQ

**貯蔵量が臨界量を超えているのに判定が「いいえ」になっている行を検出できますか？**
はい。`HZ-003` が台帳内の貯蔵量・臨界量と判定の矛盾を検出します（臨界量数値そのものの正誤は検証しません）。

**同一ユニット多物質の `S = q1/Q1 + q2/Q2` は計算しますか？**
いいえ。ユニット別の多物質合算は専門の安全評価業務であり、本プラグインは行単位の整合性のみ点検します。

**同じ CAS 番号が 2 倉庫にあると `HZ-007` が反応するのはなぜですか？**
重複集計リスクを警告するためです。意図的な複数倉庫登録なら `HZ-007` を無効化してください。

## エコシステムと相互運用性

PerryLink の DeepSeek Harness プラグイン群の一部であり、`dsh-hazplan-check`、`dsh-hidden-risk-map`、`dsh-guard-plan-qc` と併用できます。全一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型検査、テスト、`check:citations`、README 同期、自己完結性、ロックファイル検査を実行します。ライセンスは [Apache-2.0](LICENSE) です。
