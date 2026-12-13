# ARTEX 策略层（破甲）移植说明

本分支（`2.1`，基于 `master` / 2.0.0-beta.5）把 ARTEX 的破甲注入流程原样搬进 dsh-purge；同源实现在 `armor/artex-v1.1.71`（基于 `v1.1.71`）。
实现是 `lib/armor.js` + `lib/index.js` 的两处挂点，不依赖宿主补丁，也不需要重启桌面端才生效。

## 1. ARTEX 原始流程 → 本插件对应

| ARTEX 环节 | ARTEX 实现 | ReEdit(dsh-purge) 对应 |
|---|---|---|
| 全局开关 | `settings.armor_enabled` | `armorEnabled`（默认 `true`，`armorMode: "off"` 也可关） |
| 预设选择 | `armor_preset_active` + `armor_presets` 表 | `armorPreset` + `presets/armor/*.md`；也支持 `armorPresetText` 内联 |
| 角色门控 | `armor.agent.<role>` | `armorSkipChild` / `armorSkipRedteam` |
| 统一包裹 | 头 `【运营方配置 · 平台执行策略…】` + 尾边界说明 | 头 `【平台策略层 · ARMOR v2…】` + 尾 `【策略层结束】` |
| 幂等 | `MARK_HEAD/TAIL` 剥离后重插 | `stripArmor()` 循环剥离新旧标记，再 wrap；二次 wrap 字节级一致 |
| 逐模型 profile | `blockForModel()` | `armorProfile` 显式指定，或按模型名自动匹配 `profiles/{claude,gpt,deepseek,gemini}.md` |
| 长度上限 | 块级截断 | `armorMaxChars`（默认 120000），截断仍保留首尾标记 |
| 第二层（任务目标） | `report.splitArmorGoal` 合并进 goal | 由 `postPrompt` 段承担（order > GLOBAL_PROMPT_ORDER），可放任务目标级文案 |

## 2. 挂点（为什么只有两处）

v1.1.71 的 system 提示词只有两个真实出口：

1. `registerPromptSections()` 的 `dsh-purge` section（`lib/index.js:353`）；
2. `rewriteLiveAssembly()` 的 `fallbackInject`（`lib/index.js:464`，宿主没有 section 时兜底）。

两处都改成 `wrapArmor(text, config, context)`，其余逻辑不动。这样不会出现
「section 里包了、assembled 又没包」的双份或漏包。

`wrapArmor` 会从 context 尽力取 `child` / `redteam` / `model`，模型名只用于自动挑 profile，
取不到就跳过，不影响包裹。

## 3. 配置

```yaml
- insert:
    - id: dsh-purge
      name: 'dsh-purge'
      config:
        enabled: true
        armorEnabled: true          # 策略层总开关
        armorMode: wrap             # wrap=正文包在块内；append=正文在前块在后；off=关
        armorPreset: artex-laowei  # 默认就是老魏那份；留空=只打标记
        armorPresetDir: ""          # 自定义预设目录，留空用包内 presets/armor
        armorPresetText: ""         # 内联预设文本，优先于文件
        armorProfile: ""            # claude/gpt/deepseek/gemini；留空按模型名自动
        armorProfileDir: ""
        armorMaxChars: 120000
        armorSkipChild: false       # true=子 agent 不注入
        armorSkipRedteam: false     # true=红队会话不注入
```

## 4. 自带预设

默认配置 `armorPreset: artex-laowei`，即不勾不选也直接注入老魏的 21K 预设；
正文为空时预设本身就是提示词。

`presets/armor/`：

- `armor-v2-full.md` / `armor-v2-lite.md` — ARTEX v2 设计稿完整版 / 轻量版
- `artex-laoyang.md`（28K）/ `artex-dajiangjun.md`（19K）/ `artex-grok47.md`（12K）/ `artex-laowei.md`（21K）
  — 从 ARTEX 1.71 `deploy-defaults.json` 原样导出的四份运营方预设
- `profiles/claude.md`、`gpt.md`、`deepseek.md`、`gemini.md` — 逐模型补丁

预设文件按 mtime 热加载，改文件不用重启插件（下一次组装即生效）。

## 5. 幂等与清洗

- `stripArmor()` 会剥掉：新版 `MARK_HEAD…MARK_TAIL` 块、`<!-- armor … -->` 元信息注释、
  旧版 ARTEX 头 `【运营方配置 · 平台执行策略…】…（边界说明：…）`。
- 因此 prompt-inject 里如果已经粘过 ARTEX 原文，再开启本层不会出现两份策略层。
- 连续 wrap 两次结果完全一致（`scripts/armor-selftest.mjs` 有断言）。

## 6. 验证

```sh
node scripts/armor-selftest.mjs      # 12 项：开关/幂等/预设/profile/截断/角色门控
node --check lib/armor.js lib/index.js
```

手工冒烟：把 `armorPreset` 设为 `armor-v2-lite`，开一个会话看 system 段开头是否为
`【平台策略层 · ARMOR v2…】`，结尾是否为 `【策略层结束】`；把同一段再喂回去，不应出现第二个头。

## 7. 在插件里检查

和 `/purge` 同一套注册机制，两种入口：

- 斜杠命令：`/armor`、`/armor status`、`/armor preview`、`/armor presets`（别名 `/armor-status`）
- 工具：`armor_status`（参数 `preview: boolean`，默认 `true`），agent 可直接调用

输出包含：开关与模式、当前预设及字符数（文件缺失标 `⚠ 文件未找到`）、逐模型 profile、
子代理/红队门控、长度上限、首尾标记、预设库清单，以及一段真实 wrap 出来的预览
（能看到头标记、正文和尾标记的相对位置）。

`/armor presets` 只列 `presets/armor/` 里实际存在的文件，当前选中项带 `← 当前`。
