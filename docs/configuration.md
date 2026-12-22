# dsh-hazchem-check 配置与规则参考

> **P0 法规时效预警（2026-05-01）**：《中华人民共和国危险化学品安全法》（主席令第 64 号）已于 2026-05-01 施行，原《危险化学品安全管理条例》（国务院令第 591 号）已于 2026-11-05 废止。更新规则前请人工核对新法逐字条文。

本文档列出 `dsh-hazchem-check` 的全部插件配置键、规则表（`HZ-001`–`HZ-008`）、规则级参数、材料格式与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。按 `id` 覆盖会替换整行，请重述所有需要的键。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/hazchem-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/hazchem-check.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `HZ-001` | 每行同时记录化学品名称与危险性类别 | `warn` | `derived-from-principle` |
| `HZ-002` | 最大储存量可解析为数字（支持带单位如 `1,500 kg`） | `warn` | `derived-from-principle` |
| `HZ-003` | 「是否重大危险源」判定结论与台账自身储存量、临界量关系相符 | `warn` | `derived-from-principle` |
| `HZ-004` | 临界量栏目已填写 | `warn` | `derived-from-principle` |
| `HZ-005` | 表头声明了辨识依据（`basis`） | `warn` | `derived-from-principle` |
| `HZ-006` | 有储存量的化学品已记录安全技术说明书（SDS）编号 | `warn` | `derived-from-principle` |
| `HZ-007` | CAS 号在台账内不重复（缺少 CAS 号栏时进入 `skipped`） | `warn` | `derived-from-principle` |
| `HZ-008` | 品名栏不残留未替换的模板占位符 | `warn` | `derived-from-principle` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `HZ-003` `valueField` / `limitField` / `verdictField` | 储存量 / 临界量 / 判定结论 | 对应台账列名与容差 `tolerance` |
| `HZ-003` `overValues` / `atMostValues` | `[是, Y, yes, true, 构成, 重大危险源, √]` / `[否, N, no, false, 不构成, 未构成]` | 判定为「是」与「否」的识别词表 |
| `HZ-008` `terms` | 规则包内置词表 | 品名栏中需排查的模板占位符词表 |

## 材料格式与依据标准

- **工具名**：`hazchem_check`；支持 JSON 与 YAML，列名匹配忽略大小写、空格、下划线与连字符。
- **依据标准**：《危险化学品重大危险源辨识》（GB 18218—2018，强制性标准，代替 GB 18218—2009；表 1 核对至第 35 行、表 2 未取得）及历史引用《危险化学品安全管理条例》（国务院令第 591 号，已于 2026-11-05 废止，详见顶部预警）。
- **核心边界**：不内置临界量数值、不执行多物质比值求和（`S = Σ q_i/Q_i ≥ 1`）、不核对多危险性取最低临界量或设计最大量基准，且不适用于场外运输、核/军事设施、采矿及海上油气开采。
