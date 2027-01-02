# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法規時效預警（2026-05-01）**：《中華人民共和國危險化學品安全法》（主席令第 64 號）已於 2026-05-01 施行，原《危險化學品安全管理條例》（國務院令第 591 號）已於 2026-11-05 廢止。更新規則前請人工核對新法逐字條文。

## 簡介

`dsh-hazchem-check` 是一款面向安全管理員與危險化學品管理崗的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的危險化學品台帳與重大危險源辨識記錄（廠區表頭 + 每種化學品一行），依據隨包規則庫 `rules/hazchem-check.yaml`（`HZ-001`–`HZ-008`）逐行核對名稱與危險性類別、儲存量可解析性、臨界量填寫、重大危險源判定自洽、表頭辨識依據、安全技術說明書（SDS）編號、CAS 號唯一性及品名預留字元殘留，輸出精確到行與欄的複核差異清單。

![dsh-hazchem-check 工具卡片截圖](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. 在對話中輸入首句試跑（自帶範例 `samples/quickstart/input/HZ-001-unsafe.json`）：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. 或建置後執行離線驗證腳本：

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

期望輸出摘要：`{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`。

## 核心能力

- **八條規則覆蓋危化品台帳齊備與算術**：核對品名與危險性類別（`HZ-001`）、儲存量數字解析（`HZ-002`）、儲存量與臨界量對比及判定結論自洽（`HZ-003`）、臨界量填寫（`HZ-004`）、表頭辨識依據（`HZ-005`）、有儲存量行的 SDS 編號（`HZ-006`）、CAS 號去重（`HZ-007`）與品名預留字元排查（`HZ-008`）。
- **寬容欄名與單位解析**：欄名匹配忽略大小寫、空白、底線與連字號並保留原欄名；儲存量相容 `1,500 kg` 等帶單位格式。
- **不靜默跳過與誠實引文**：缺少 CAS 號欄或必要欄位時自動進入 `skipped` 並寫明原因；未內建臨界量數值，規則嚴重級封頂 `warn` 或 `info`。
- **唯讀非裁決輸出**：原件永不修改，並附帶非致命解析提示 `warnings`。

## 工作原理

外掛並行裝載材料通道（JSON/YAML → `parseTable` → `rows[]`）與規則通道（`rules/hazchem-check.yaml` → `loadRulesetFile`），在 `runTableCheck` 合流執行純記憶體核對，分流輸出 `issues[]` 與 `skipped[]`。

![dsh-hazchem-check 核對流程結構圖](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`hazchem_check`（支援 JSON/YAML 檔案路徑或內聯內容；完整參數與規則詳見 [docs/configuration.md](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot 或命令，核對結果直接透過 DSH 宿主工具卡片算繪。

## 配置

外掛級配置支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`；規則級支援自訂 `HZ-003` 的判定詞表、欄名、容差與 `HZ-008` 的預留字元詞表。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **執行權限**：純本地唯讀 ESM 外掛，`network: false`、`writes: []`，不連網、不呼叫外部模型、不修改使用者原件。
- **四類無法替代人工核驗的錯誤**：外掛不內建 GB 18218—2018 表 1/表 2 臨界量，無法識別臨界量查表錯誤、多危險性未取最低臨界量、同單元多物質比值求和（`S = Σ q_i/Q_i ≥ 1`）以及實際庫存與設計最大量口徑差異。
- **適用範圍限制**：不適用於場外危險化學品運輸、核設施與軍事設施、採礦及海上油氣開採；結果不構成重大危險源備案或安全評價結論。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`。
- **變更記錄**：見 [CHANGELOG.md](CHANGELOG.md)。

## 擴展與進階

- **替換規則包與判定詞表**：複製 `rules/hazchem-check.yaml` 修改 `HZ-003` 的 `overValues`/`atMostValues` 或 `HZ-008` 的 `terms`，透過 `rulesFile` 載入即可。
- **分庫房台帳處理**：同一 CAS 號在多庫房分別登記屬正常情形時，可增加儲存位置欄區分，或透過 `disabledRules: [HZ-007]` 關閉查重。

## FAQ

**台帳寫「否」但儲存量大於旁邊填寫的臨界量，外掛能查出來嗎？**
能。`HZ-003` 將台帳自身填寫的儲存量與臨界量比對，若與判定結論衝突會逐行報出，但不核對臨界量數值本身是否正確。

**外掛會幫我算同一單元多物質的 `S = q1/Q1 + q2/Q2` 嗎？**
不會。多物質校正屬安全評價與專業辨識工作，外掛只核對台帳逐行自洽。

**同一個 CAS 號出現在兩個庫房為什麼會觸發 `HZ-007`？**
重複 CAS 號容易導致彙總重算；若屬分庫房正常登記，可結合儲存位置人工複核或停用 `HZ-007`。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-hazplan-check`、`dsh-hidden-risk-map`、`dsh-guard-plan-qc` 協同使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行類型檢查、單元測試、引文守衛（`check:citations`）、README 同步校驗、自包含校驗與鎖檔案檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
