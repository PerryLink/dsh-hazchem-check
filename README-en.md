# dsh-hazchem-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

> **P0 Regulatory Freshness Notice (2026-05-01)**: The *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64) took effect on 2026-05-01, and the former *Regulations on the Safety Management of Hazardous Chemicals* (State Council Decree No. 591) was repealed on 2026-11-05. Verify verbatim statutory text before updating rules.

<!-- automd:npm-downloads -->
> npm total downloads: **6,700** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazchem-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-hazchem-check` is an offline, read-only DeepSeek Harness (DSH) plugin for EHS officers and hazardous-chemical coordinators. It reads a JSON or YAML hazardous-chemical inventory and major-hazard identification register (site header plus one row per chemical) and checks it against `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) for chemical names and hazard classes, parseable storage quantities, threshold quantities, self-consistent major-hazard verdicts, declared assessment basis, SDS IDs, unique CAS numbers, and placeholder strings.

![dsh-hazchem-check tool card screenshot](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/HZ-001-unsafe.json`)*


2. Enable it in your profile patch (defaults use `rules/hazchem-check.yaml` automatically):

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazchem-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazchem-check'
node samples/quickstart/run.mjs --json
```

Expected output summary: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (matching `samples/quickstart/expected/result.json`). Uninstall via `dsh plugin --profile <name> remove dsh-hazchem-check`.

**First-run chat prompt:** *"Run `hazchem_check` on my hazardous-chemicals ledger sample and list any missing SDS/UN codes or storage compliance warnings."*

## Core Capabilities

- **Eight rules for register completeness and arithmetic**: Checks chemical name and hazard class (`HZ-001`), numeric storage quantity (`HZ-002`), consistency between quantity, threshold, and verdict (`HZ-003`), presence of threshold quantity (`HZ-004`), header assessment basis (`HZ-005`), SDS IDs for stocked items (`HZ-006`), CAS number uniqueness (`HZ-007`), and placeholder terms (`HZ-008`).
- **Flexible column and unit parsing**: Matches column names case-insensitively while ignoring spaces, underscores, and hyphens, and extracts numbers from unit strings such as `1,500 kg`.
- **Explicit skips and citation guards**: Missing columns (such as CAS number) record rules under `skipped` instead of silently passing; because threshold tables are not bundled, rule severities cap at `warn` or `info`.
- **Read-only, non-adjudicative output**: Never alters input files and pairs structured `issues`/`skipped` results with non-fatal parse `warnings`.

## How It Works

The material pipeline (JSON/YAML → `parseTable` → `rows[]`) and ruleset pipeline (`rules/hazchem-check.yaml` → `loadRulesetFile`) merge inside `runTableCheck` for deterministic in-memory evaluation, emitting `issues[]` and `skipped[]`.

![dsh-hazchem-check architecture flow](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `hazchem_check` (accepts JSON/YAML file paths or inline material; full parameter and rule reference in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly via the DSH host tool card with no extra client slots or slash commands.

## Configuration

Top-level options include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options customize `HZ-003` verdict vocabularies/columns/tolerance and `HZ-008` placeholder terms. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
      config:
        disabledRules: [HZ-007]
        timeoutMs: 180000
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) with zero network traffic, model calls, or file writes.
- **Four Errors Out of Scope**: Does not bundle GB 18218—2018 Table 1/Table 2 thresholds, so it cannot catch wrong threshold lookups, multi-hazard minimum-threshold rules, multi-substance unit summation (`S = Σ q_i/Q_i ≥ 1`), or design-maximum vs. actual-stock discrepancies.
- **Regulatory Scope**: Excludes off-site transport, nuclear/military facilities, mining (excluding processing/storage), and offshore oil/gas extraction. Findings never constitute legal major-hazard determinations.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`, and `pnpm@11.7.0`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Custom Rulesets & Vocabularies**: Copy `rules/hazchem-check.yaml` to customize `HZ-003` `overValues`/`atMostValues` or `HZ-008` `terms`, then point `rulesFile` to your custom YAML.
- **Multi-Warehouse Inventories**: When the same CAS number legitimately appears across multiple warehouses, record distinct storage locations or disable `HZ-007` via `disabledRules`.

## FAQ

**Can it catch a row marked 「No」 when its storage quantity exceeds its listed threshold?**
Yes. `HZ-003` compares the row's own storage quantity against its listed threshold and flags contradictions with the recorded verdict, without verifying whether the threshold number itself is accurate.

**Does it compute multi-substance unit ratios (`S = q1/Q1 + q2/Q2`)?**
No. Unit-level multi-substance summation requires grouping by production/storage unit and consulting full statutory tables, which remains a qualified safety assessment task.

**Why does the same CAS number in two warehouses trigger `HZ-007`?**
Duplicate CAS numbers risk double-counting total storage. Review storage locations manually or disable `HZ-007` if multi-warehouse entries are expected.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, pairing with `dsh-hazplan-check`, `dsh-hidden-risk-map`, and `dsh-guard-plan-qc`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
