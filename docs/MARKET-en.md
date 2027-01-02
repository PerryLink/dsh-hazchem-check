# Hazardous Chemical Threshold Check (dsh-hazchem-check)

> **P0 Regulatory Freshness Notice (2026-05-01)**: The *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64) took effect on 2026-05-01, and the former *Regulations on the Safety Management of Hazardous Chemicals* (State Council Decree No. 591) was repealed on 2026-11-05. Verify verbatim statutory text before updating rules.

An offline, read-only DeepSeek Harness (DSH) checker plugin for EHS officers and hazardous-chemical coordinators. It evaluates JSON/YAML hazardous-chemical inventories and major-hazard identification registers against `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) for chemical names and hazard classes, parseable storage quantities, threshold quantities, self-consistent verdicts, assessment basis, SDS IDs, CAS uniqueness, and placeholders.

## When to Use

- Pre-audit checks on hazardous-chemical registers to spot rows where storage exceeds threshold yet verdict says "No", missing SDS IDs, unparseable quantities, or leftover placeholders.
- Handling unit strings such as `1,500 kg` and bilingual column aliases with explicit `skipped` reporting when columns are absent.
- Customizing `HZ-003` verdict vocabularies or disabling `HZ-007` when multi-warehouse inventories share CAS numbers.

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Evaluates `samples/quickstart/input/HZ-001-unsafe.json` (or run `node samples/quickstart/run.mjs --json`) with expected summary `issueCount: 1` (`warn: 1`, `skippedCount: 0`).

## Core Capabilities

- **8 Register & Arithmetic Rules (`HZ-001`–`HZ-008`)**: Covers names/classes, numeric storage quantities, quantity-vs-threshold verdict consistency, header basis, SDS IDs, CAS uniqueness, and placeholder detection.
- **Flexible Column & Unit Parsing**: Preserves original column headers while extracting numbers from unit-bearing cells.
- **Honest Citations & Explicit Skips**: Does not bundle GB 18218—2018 statutory threshold tables; rule severities cap at `warn` or `info`.
- **Offline & Read-Only**: Registers the `R0` tool `hazchem_check` with zero network traffic, file writes, or external models.

## Scope & Boundaries

- Does not verify statutory threshold lookups, compute multi-substance unit ratios (`S = Σ q_i/Q_i ≥ 1`), or issue legal major-hazard determinations; final judgment stays with qualified safety reviewers.
