# dsh-hazchem-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

> **P0 法规时效预警（2026-05-01）**：《中华人民共和国危险化学品安全法》（主席令第 64 号）已于 2026-05-01 施行，原《危险化学品安全管理条例》（国务院令第 591 号）已于 2026-11-05 废止。更新规则前请人工核对新法逐字条文。

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,700**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazchem-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-hazchem-check` 是一款面向安全管理员与危险化学品管理岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的危险化学品台账与重大危险源辨识记录（厂区表头 + 每种化学品一行），依据随包规则库 `rules/hazchem-check.yaml`（`HZ-001`–`HZ-008`）逐行核对名称与危险性类别、储存量可解析性、临界量填写、重大危险源判定自洽、表头辨识依据、安全技术说明书（SDS）编号、CAS 号唯一性及品名占位符残留，输出精确到行与栏的复核差异清单。

![dsh-hazchem-check 工具卡片截图](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/HZ-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动使用随包 `rules/hazchem-check.yaml`）：

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazchem-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazchem-check'
node samples/quickstart/run.mjs --json
```

期望输出摘要：`{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`（对应 `samples/quickstart/expected/result.json`）。卸载请执行 `dsh plugin --profile <name> remove dsh-hazchem-check`。

**首跑对话示例**：*「用 `hazchem_check` 核验我的危化品台账样例，列出缺失的 SDS/UN 编号或储运合规告警。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **八条规则覆盖危化品台账齐备与算术**：核对品名与危险性类别（`HZ-001`）、储存量数字解析（`HZ-002`）、储存量与临界量对比及判定结论自洽（`HZ-003`）、临界量填写（`HZ-004`）、表头辨识依据（`HZ-005`）、有储存量行的 SDS 编号（`HZ-006`）、CAS 号去重（`HZ-007`）与品名占位符排查（`HZ-008`）。
- **宽容列名与单位解析**：列名匹配忽略大小写、空格、下划线与连字符，并保留原列名；储存量兼容 `1,500 kg` 等带单位格式。
- **不静默跳过与诚实引文**：缺少 CAS 号列或必要字段时规则自动进入 `skipped` 并写明原因；未内置临界量数值，规则严重级封顶 `warn` 或 `info`。
- **只读非裁决输出**：原件永不修改，措辞守卫确保报告只列台账内部差异，并附带非致命解析提示 `warnings`。

## 工作原理

插件并行装载材料通道（JSON/YAML → `parseTable` → `rows[]`）与规则通道（`rules/hazchem-check.yaml` → `loadRulesetFile`），在 `runTableCheck` 合流执行纯内存核对，并分流输出 `issues[]` 与 `skipped[]`。

![dsh-hazchem-check 核对流程结构图](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`hazchem_check`（支持 JSON/YAML 文件路径或内联内容；完整参数、规则清单与标准对照表见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，核对结果直接通过 DSH 宿主工具卡片渲染。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`；规则级支持自定义 `HZ-003` 的判定词表、列名、容差与 `HZ-008` 的占位符词表。详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
      config:
        disabledRules: [HZ-007]
        timeoutMs: 180000
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、不调用外部模型、不修改用户原件。
- **四类无法替代人工核验的错误**：插件不内置 GB 18218—2018 表 1/表 2 临界量，因此无法识别临界量查表错误、多危险性未取最低临界量、同单元多物质比值求和（`S = Σ q_i/Q_i ≥ 1`）以及实际库存与设计最大量口径差异。
- **适用范围限制**：不适用于场外危险化学品运输、核设施与军事设施、采矿（不含加工与储存）及海上油气开采；结果不构成重大危险源备案或安全评价结论。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.7.0`。
- **变更记录**：版本演进与历史调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **替换规则包与判定词表**：复制 `rules/hazchem-check.yaml` 并修改 `HZ-003` 的 `overValues`/`atMostValues` 或 `HZ-008` 的 `terms`，通过 `rulesFile` 加载即可适配本企业台账口径。
- **分库房台账处理**：同一 CAS 号在多库房分别登记属正常情形时，可在台账中增加储存位置列区分，或通过 `disabledRules: [HZ-007]` 关闭 CAS 查重。

## FAQ

**台账写「否」但储存量大于旁边填写的临界量，插件能查出来吗？**
能。`HZ-003` 将台账自身填写的储存量与临界量比对，若与判定结论冲突会逐行报出；但它不核对临界量数值本身是否正确。

**插件会帮我算同一单元多物质的 `S = q1/Q1 + q2/Q2` 吗？**
不会。多物质校正需按生产或储存单元分组并依据完整临界量表计算，属于安全评价与专业辨识工作，插件只核对台账逐行自洽。

**同一个 CAS 号出现在两个库房为什么会触发 `HZ-007`？**
重复 CAS 号容易导致汇总重算。若属于分库房正常登记，可结合储存位置人工复核，或在配置中停用 `HZ-007`。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-hazplan-check`、`dsh-hidden-risk-map`、`dsh-guard-plan-qc` 组成安全合规核查组合。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
