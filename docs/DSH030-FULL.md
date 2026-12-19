# 全量迁移到 0.3.0-rc.4（feat/dsh-0.3-full）

目标：把 dsh-purge 2.1.2 的全部原有功能搬到 DeepSeek Harness 0.3.0-rc.4 Windows 桌面版（隔离环境验证）。
基线：`feat/dsh-0.3-compat` 分支提交 171dea9（master@36b4336 + 兼容层）。

## 当前状态（2026-12-19）

- package.json 入口已恢复为旧版：`main: lib/index.js`、`client: client.js`、`bundle.patch: cordis.patch.yml`，版本 `2.1.3-dsh030.2`，`engines.dsh` 锁 `0.3.0-rc.4`。
- 隔离环境（verify2，独立 DSH_HOME/userData）首次启动：旧 Host 入口能跑（prompt-inject.md、.agent-presets/redteam、redteam 存储），旧客户端 dock 能挂载（清洗 / 演练台 / 补丁）。
- 用旧引擎 `applyPatches` 在 0.3.0 宿主包副本（applytest/ai）上实测：45 applied、6 already、10 missing_file、17 drifted、7 na、1 skipped；46 个文件被改，36 个 JS 全部通过 `node --check`。
- 还需处理 27 条：多数是 0.3.0 已移除的包（escalation、preset-unrestricted/liangshen、hooks-claude-code/codex、rewind client）→ 标记不适用；其余需按 0.3.0 源码重写 pattern：agent-loop / system-prompt 提示词链路（40/55/67/68/74/87/88）、dsh-tools 审批（60/62）、llm-deepseek（72）、deliverables（54）、subagent（37）、repeat-tool-reminder（18）、pi-ai（47/49/57）。
- 现用 0.2.1 与真实 `~/.dsh` 未动；未推送。

