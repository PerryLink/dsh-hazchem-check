# dsh-hazchem-check 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与规则概览
- **现有素材**：`docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png`
- **展示重点**：`hazchem_check` 工具卡片、R0 只读权限标识、8 条危化品台账核对规则概览（`HZ-001`–`HZ-008`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/HZ-001-unsafe.json`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `issueCount: 1`（`error: 0, warn: 1, info: 0`、`skippedCount: 0`）、行号与原列名定位及免责声明。

## 镜头 3：双通道合流核对流程图
- **现有素材**：`docs/assets/dsh-hazchem-check-flow-v5-light.svg`
- **展示重点**：JSON/YAML 材料通道与 `rules/hazchem-check.yaml` 规则通道并行装载 → `runTableCheck` 内存核对 → `issues[]` / `skipped[]` 与 `warnings` 输出。
