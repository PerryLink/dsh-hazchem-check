# Changelog

## [Unreleased]

## [0.2.31] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.30] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.29] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.28] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.27] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.26] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.25] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.24] - 2026-12-15

### Fixed

- Docs: the `allow-version` troubleshooting example hard-coded `dsh-hazchem-check@0.1.0`, a version that no longer exists on npm; it now uses the `@<version>` placeholder so it cannot drift from the package version. No code change.

- Audit follow-ups and release metadata refresh; DSH 0.3.x compatibility documentation alignment.

## [0.2.23] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `hazchem_check` output (1 warn, all declared checks executed). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors and assertions. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.2.22] - 2026-12-13

### Changed

- README: add an explicit boundary section (`## 它不做什么` / `## What it does not do` / `## Lo que no hace` / `## O que ele não faz` / `## यह क्या नहीं करता`) in all five languages — no compliance/legal/audit verdict, no network access or model calls, source material stays read-only, rules cover only the clauses declared in the pack with unexecuted checks reported in `skipped`, and JSON/YAML-only input without OCR. No code/API change.

## [0.2.21] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.20] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.19] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.18] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.17] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.16] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.15] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.11] - 2026-10-18

### Changed

- Move `tsdown` and `typescript` from runtime dependencies to devDependencies; a published checker no longer pulls a build chain into the profile. Same rollout as the 0.2.11 pilot.

## [0.2.10] - 2026-10-18

### Fixed

- HZ-005 now quotes the obtained GB 18218—2018 §4.2.1 instead of a placeholder: the standard defines major-hazard identification by the threshold quantity. The rule remains `derived-from-principle` because a ledger header is not itself mandated by that clause.

## [0.2.9] - 2026-10-18

### Changed

- Move the Install section to the first screen in all five READMEs.

## [0.2.8] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the checker’s own output; `screenshots.json` is an object array and `capture.json` records the storyboard.

## [0.2.7] - 2026-10-18

### Fixed

- **`check:citations` checks every `excerpt`, including `alsoBasis`.** The gate read only the first excerpt per rule; this pack had additional `alsoBasis` quotations that were never checked. It now reports the complete segment count.

## 0.2.6 - 2026-10-18

- Fix: a rule that executed and found no difference is no longer placed in `skipped`. The report view labels only genuinely unexecuted rules as “未执行的检查”; `skippedCount` no longer counts executed-clean rules.


## 0.2.5 - 2026-10-17

- Compatibility: declare `engines.dsh` `>=0.2.1-0 <0.3.0`; move `@deepseek-ai/dsh-*` devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.
- Docs: the compatibility table no longer claims `engines.dsh` is undeclared; drop the retired `both` tool mode.


## 0.2.4

- Add a demo card to the README: one terminal shot of this plugin's real output
  over its own test fixture, plus the DSH Market badge.

  The card is generated by running this repository's check core over a committed
  fixture and rendering the report it returned, so the findings, rule ids, cited
  documents and "not obtained" notes are the plugin's own output rather than an
  artist's impression. In a family whose claim is that it never fabricates a
  citation, a hand-drawn screenshot would undercut the thing being demonstrated.

  Added to all five READMEs together, which `check:readmes` requires.


## 0.2.3

- Rework the README first screen. The H1 now names what the plugin checks rather
  than repeating the package name, and a question-and-answer table and a standards
  table come before the boundary paragraph.

  The substance is unchanged and the boundary paragraph is verbatim: in a
  compliance tool that paragraph is what stops a wrong "pass" being read as
  approval, so it moved rather than shrank. What changed is the order - a reader
  or an extractor previously met eleven badges, an install command and a
  disclaimer before learning what the plugin does. The Q&A rows are derived from
  each plugin's own rules and the standards table from the rule pack's
  `document`/`number` fields, so no answer and no standard is hand-typed.

  All five languages were restructured together; `check:readmes` holds them to the
  same section count, install command and configuration keys.

## 0.2.2

- Correct the document named by HZ-002, HZ-003 and HZ-004. All three carried the
  right decree number (国务院令第591号), the right article numbers (第十九条,
  第二十五条) and verbatim text whose own wording says 「本条例所称」, but the
  `document` field named 《危险化学品重大危险源辨识》 - a national standard that
  does not contain those articles. The rendered report therefore told a reader
  that a GB standard says something it does not say. The evidence record has
  always attributed both passages to 《危险化学品安全管理条例》, so only the
  pointer was wrong, not the quotation.

  The citation gate could not have caught this: it checks that each excerpt is
  traceable in `rules/evidence/`, and every excerpt was. It did not check that
  the excerpt's document and number belong to the same instrument. A scan of all
  408 rules across the 53 checkers found no other rule with this mismatch.

## 0.2.1

- Ship `CHANGELOG.md` and `SECURITY.md` inside the package. `files` is an
  allowlist and neither was on it, so no release note had ever reached anyone
  who installed this package, and npm had no changelog section to show.
## 0.2.0

- Release infrastructure brought to the family standard: `verify:self-contained`,
  `check:lockfile`, `check:readmes` and `check:citations` gates, a `prepublishOnly` that
  re-runs the whole chain, SECURITY.md, dependabot, and the OpenSSF Scorecard workflow.
- `check:citations` enforces the rule this pack's own header states: every `excerpt`
  must be a verbatim quotation, findable in `rules/evidence/`. Rules that are not
  traceable yet are listed in `rules/citations-baseline.json`, and that file can only
  shrink - anything new has to be sourced before it can land.
- The README install command now names the published package instead of a local tarball.
- Five-language READMEs hold the same section count and the same configuration keys.
- Rule pack: 8 rules across HZ-001..HZ-008.
- Licensed Apache-2.0.


