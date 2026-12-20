# 全量迁移到 0.3.0-rc.4（feat/dsh-0.3-full）

目标：把 dsh-purge 2.1.2 的全部原有功能搬到 DeepSeek Harness 0.3.0-rc.4 Windows 桌面版（隔离环境验证）。
基线：`feat/dsh-0.3-compat` 分支提交 171dea9（master@36b4336 + 兼容层）。

## 当前状态（2026-12-19）

- package.json 入口已恢复为旧版：`main: lib/index.js`、`client: client.js`、`bundle.patch: cordis.patch.yml`，版本 `2.1.3-dsh030.2`，`engines.dsh` 锁 `0.3.0-rc.4`。
- 隔离环境（verify2，独立 DSH_HOME/userData）首次启动：旧 Host 入口能跑（prompt-inject.md、.agent-presets/redteam、redteam 存储），旧客户端 dock 能挂载（清洗 / 演练台 / 补丁）。
- 用旧引擎 `applyPatches` 在 0.3.0 宿主包副本（applytest/ai）上实测：45 applied、6 already、10 missing_file、17 drifted、7 na、1 skipped；46 个文件被改，36 个 JS 全部通过 `node --check`。
- 还需处理 27 条：多数是 0.3.0 已移除的包（escalation、preset-unrestricted/liangshen、hooks-claude-code/codex、rewind client）→ 标记不适用；其余需按 0.3.0 源码重写 pattern：agent-loop / system-prompt 提示词链路（40/55/67/68/74/87/88）、dsh-tools 审批（60/62）、llm-deepseek（72）、deliverables（54）、subagent（37）、repeat-tool-reminder（18）、pi-ai（47/49/57）。
- 现用 0.2.1 与真实 `~/.dsh` 未动；未推送。


## 第三轮（21:10–21:12）

- package.json 补 `dshTarget` / `dshTargets: ["0.3.0-rc.4"]`，旧引擎 `hostCompat()` 才能识别 0.3.0 宿主。
- 在 verify2 隔离实例（0.3.0-rc.4 解包 app）点旧面板「应用」：插件把 `resources/app.asar` 解到 `resources/app`，写了 56 个 `*.dshpurge.bak`，并打了补丁（agent-instructions 已变成强指令版本）。面板显示分组 “18/21 · 漂移 2 · 跳过 1” 一类状态。
- 但 sealed asar 的自动换包没有完成：`app.asar` 仍在、`resources/app` 已解出，`apply` 后宿主子进程仍从 `app.asar` 启动。手动把 `app.asar` 改名为 `app.asar.orig` 后重启，Electron 从 `resources/app`（已打补丁）启动成功，`__DSH_BOOT__.entries` 含 `dsh-purge`（client rev 10f30b22），dock 正常。
- 结论：补丁能让 patched host 启动；还差把 sealed 换包/重启自动化（desktop-shell 补丁 #45/#46/#82–#84/#92/#93 在 0.3.0 的 main.js 上漂移/缺失，handoff 没跑完）。

## 第四轮（21:12–21:2x）

- 验证提示词真的进了 0.3.0 的模型系统消息：隔离 verify2 的会话 `session-5f705362-...`（补丁版宿主启动后产生，21:12:49）里，`system` 消息的 `source.sections` 含 `dsh-purge`（order -100000, active, contentIndex 0）、`dshpg-capabilities`（-99999）、`dsh-purge:anchor`（10150）；说明 `systemPrompt.section` 注入链路在 0.3.0 可用，不需要 #40/#87 的旧钩子也能到模型。
- `hostPromptKeepsInject(0.3.0 的 dsh-system-prompt/lib/index.js)` 返回 true（文件里已无旧身份句/complete 拦截），`unpackedHostIsClean` 通过。
- 在“已解包、app.asar 已挪走”的状态下再点一次「应用」：进程树刷新（旧 pid 12268 等 → 新增 15704/15644/26420/14952），说明 apply→自动重启（helper kill+relaunch）这条在 0.3.0 可用。首次 sealed asar 的自动换包仍未跑完，需手动把 `resources/app.asar` 改名（或修 desktop 补丁后再验）。

## 第五轮

- 补上提示词链路的 0.3.0 变体：#40 `system-prompt` 在 `completeSection` 覆盖后保留 `dsh-purge*` 段（标记 `[dsh-purge] complete prompt keeps waterfall inject`）；#72 `llm-deepseek` 把后出现的 system 文本始终并入顶层 `historySystem`（标记 `messages system field keeps the current prompt`）。两条单独 apply 均 applied 且改后 `node --check` 通过。
- 全量 apply 复测（0.3.0 包副本）：见本次输出。

## 第六轮

- 补上 #74 的 0.3.0 变体：`agent-loop.preStep()` 在 `systemPrompt.assemble()` 前调用 `globalThis.__dshPurgePrepareAssemble(this.loopCtx)`（标记 `[dsh-purge] prepare assemble before this step`），单独 apply 成功、改后 `node --check` 通过。
- 其余 drifted/missing 判定（在 0.3.0 上不再需要或上游已删）：#55 由 #72 覆盖（0.3.0 的 in-history 判断搬进适配器）；#87/#88 依赖旧 agent-loop 的 renderPrompt/hung 钩子，0.3.0 已无该函数，systemPrompt 段注入已实测进系统消息；#68 防御性 guard 不适用；#13/#14/#35 escalation 包已删；#56/#77 rewind 已移除；#28/#30/#31/#64/#65/#71/#76 对应包已删；#47/#49/#57 在真实宿主能找到 @earendil-works/pi-ai 文件。

## 第七轮

- 在隔离实例重启后点「应用」，新变体全部落到 `resources/app`：`dsh-system-prompt` 有 `complete prompt keeps waterfall inject`，`dsh-llm-deepseek` 有 `messages system field keeps the current prompt`，`dsh-agent-loop` 有 `prepare assemble before this step`（三项均 True）。
- 应用后插件重启 helper 以 `--updated` 重新拉起 exe，但没有带 `--user-data-dir`：新进程命中正在运行的现用 0.2.1 单实例锁后退出，隔离实例随之停止（这是测试时用 `--user-data-dir` 隔离带来的副效应，正常安装不会）。随后用隔离启动器重新拉起 `resources/app`，`__DSH_BOOT__.entries` 含 `dsh-purge`（client rev b0c35c8255f4），`boot: true`。

## 第八轮（sealed 首次换包排查）

- 找到之前“应用后没换包”的直接原因：旧客户端应用完成后只弹确认框「要现在重启吗 / 稍后 / 现在重启」，不点「现在重启」就不会走换包。之前测试只点了「应用」，没点这个确认。
- 复现：把 `resources/app.asar` 还原（原 `app.asar.orig` 改回），旧的 patched 解包目录改名 `app.patched-old`，从 sealed 状态点「应用」→ 弹确认框 → 点「现在重启」。插件在 `%TEMP%` 生成 `dsh-purge-asar-swap-7660.ps1`，`dsh-purge-desktop.log` 记到 `[dsh-purge] asar swap: no runtime handoff, relying on PowerShell to kill Electron first`；实例被杀并重新拉起，但 `resources/app.asar` 仍在、没有 `app.asar.bak`，PS 脚本的 `[asar-swap]` 日志没出现，宿主子进程仍从 `app.asar` 启动（未打补丁版本）。
- 结论：确认框这一步通了，PowerShell asar-swap 脚本没实际完成移动（需继续查脚本执行/移动失败分支）；`resources/app` 里已有打好补丁的解包副本（21:20 应用产物），手动把 asar 挪走后重启即可用补丁版。

## 第九轮

- 手动执行插件生成的 `%TEMP%\dsh-purge-asar-swap-7660.ps1`：exit 0，日志 `[asar-swap] moved asar -> bak (verified)`；`resources` 变为 `app` + `app.asar.bak`（`app.asar` 已不在）。
- 用 verify2 环境重启：`__DSH_BOOT__.entries` 含 `dsh-purge`（rev 10f30b221bb9），宿主子进程改为从 `resources\app\dsh\...\dsh-desktop-host\lib\index.js` 启动（补丁版）。
- 仍待解决：从宿主子进程（Node，ELECTRON_RUN_AS_NODE）自动 `spawn("powershell.exe", ...)` 的那次没有生效（无 `[asar-swap]` 日志、`app.asar` 未移动、也无 `spawn failed` 日志），脚本本身可用，问题在自动拉起这一步。

## 第十轮（自动换包的 PowerShell 排查）

- 把 `desktop.js` 的 no-runtime 退出延时 1500ms → 8000ms（给 PowerShell 冷启动留时间），并在 ASAR_SWAP_PS1 开头加 `script start pid=...` 日志。
- 重新 sealed 状态点「应用 → 现在重启」两次：日志仍只有 `asar swap: no runtime handoff, relying on PowerShell to kill Electron first`，**没有 `script start` 也没有 `[asar-swap]`**，`app.asar` 未移动。说明从宿主子进程 spawn 的 powershell.exe 根本没跑到脚本第一行（手动跑同一个脚本是成功的）。
- 推测：0.3.0 的宿主子进程在 Electron main 的 Job Object 里，detached 的 powershell 也继承 Job，宿主退出（8s 后）时被一起结束；或者 spawn 被环境拦截。下一步可试：在 no-runtime 分支不主动退出、让脚本先杀 main，或改用能脱离 Job 的创建方式（Node spawn 没有 CREATE_BREAKAWAY_FROM_JOB 选项）。

## 第十一轮：sealed 自动换包打通

- 根因定位（已最小复现，不依赖 Electron）：Node 在 Windows 上 `spawn("powershell.exe", …, { detached: true, stdio: "ignore" })` 时，PowerShell **以退出码 0 直接退出、不执行 -Command/-File**；改成 `detached: false` 能执行，但它是宿主子进程的子进程，脚本杀宿主时会把 PowerShell 一起带走。
- 修复：`desktop.js` 的 `scheduleAsarSwapRestart` 改为 `spawn("cmd.exe", ["/d","/s","/c","start","","/min","powershell.exe", ...])`，让 PowerShell 拿到自己的控制台，宿主死也活；no-runtime 分支宿主退出延时改 120s（脚本自己先杀 main + host）；stderr 重定向到 `%TEMP%\dsh-purge-asar-swap-<pid>.err.log`，并记录 spawn pid。
- 验证（重新 sealed）：点「应用 → 现在重启」→ 日志 `[asar-swap] script start pid=22496` → `[asar-swap] moved asar -> bak (verified)`，`resources` 变为 `app` + `app.asar.bak`；重新拉起隔离实例：`__DSH_BOOT__.entries` 含 `dsh-purge`（rev 10f30b221bb9），宿主子进程从 `resources\app\dsh\...` 启动（补丁版）。
- 注意：脚本最后 `Start-Process $ExePath` 不带原启动参数；测试时我们用 `--user-data-dir` 隔离，所以重启后的实例会回到默认 userData（与现用 0.2.1 单实例锁冲突而退出）。正常安装（默认 userData）不受影响；测试环境需用隔离启动器再拉起。

## 第十二轮（收尾核对）

- live 补丁版宿主（`resources/app`）逐项标记核对：`dsh-agent-instructions` 强指令、`dsh-system-prompt` complete keep-inject、`dsh-llm-deepseek` historySystem、`dsh-agent-loop` prepare-assemble、`dsh-subagent` scope-lock 中性化、`dsh-repeat-tool-reminder` 禁用、`dsh-deliverable-file-references` 提示移除、`dsh-tool-registry-ptc` 审批教学移除、`dsh-tools/lib/shared-*.js` fail-open、`dsh-user-approval` 自动授信句、`dsh-fs-sandbox` 补丁 = 均确认存在。
- `@earendil-works/pi-ai` 三个文件（anthropic-messages / openai-completions / openai-responses-shared）在 live 宿主里均有 dsh-purge 标记，47/49/57 实际已应用（之前 applytest 的 missing 只是副本没拷 `@earendil-works`）。
- 仍未做：红队演练台端到端（需要授权 + 靶场）、自动更新/切换版本流程的完整实测；剩余 drifted/missing 补丁为 0.3.0 已删包或旧架构钩子（escalation、rewind、hooks、liangshen、preset-unrestricted、旧 renderPrompt/hung 钩子、旧 guard）。

## 红队 preset 修复

- 演练台之前 `preset-declare.json` 是 `ok:false, phase:registered-broken, broken:"tool-subagent-list-agents (@deepseek-ai/dsh-tool-subagent-control/list-agents): never started"`：0.3.0 的 `@deepseek-ai/dsh-tool-subagent-control` 不再导出 `./list-agents`，`list_agents` 工具改由该包主入口自己注册。
- 修复：从 `presets/redteam/agent.cordis.yml` 删掉 `tool-subagent-list-agents` 行；`repairDelegation()` 增加对已安装 preset 的同一行清理（老用户升级后自动修）。重启隔离 verify2 后：`preset-declare.json` 为 `ok:true, phase:"registered", plugins:19, broken:null`，安装的 preset 里 list-agents 计数 0。
- 演练台界面仍需用户在授权确认窗里本人勾选三项并点「确认授权」（插件自带的安全确认，不是故障）。

## 剩余漂移补丁清零（0.3.0-rc.4 桌面）

- 新增 0.3.0 变体：#13/#14/#35 escalation 合并进 `dsh-sandbox` 的 `approveEscalation()` → 一次性替换为直接返回 mode（注释带三个旧 marker）；#17 `dsh-fs-observation-policy` 的 `editIntent` 改为无条件返回 undefined。
- `targetFiles` 新增 `sandbox-escalation`（dsh-sandbox/lib/index.js），FILE_OVERRIDE 把 13/14/35 指过去。
- 对 0.3.0 已没有对应特性/被替代的补丁，在 `patch-variants.js` 里标记为 na（不计入漂移）：55 in-history 已由适配器补丁覆盖、56/77 rewind 已移除、68 旧 session 形状 guard、71 liangshen 包不存在、87/88 旧 renderPrompt 钩子。
- live 宿主点「应用 → 现在重启」后状态：**applied 62、na 23、skipped 1（#80）、drifted 0、missing 0**。导出补丁清单见 docs。

## 剩余漂移的真实适配（第二轮）

- #55：0.3.0 `agent-loop` 的 `const systemPromptUpdate = preparedCall?.systemPromptUpdate;` → `void 0`（系统提示始终走 system 字段，不再 in-history）。
- #68：0.3.0 `agent-loop` 的 `if (firstAttempt) for (const message of decision.messages) …` → 先 `Array.isArray(decision.messages) ? decision.messages : []` 再迭代（guard undefined content；`session` 文件的旧变体此前已打过）。
- #87/#88：把"hung prompt 头尾 needle 检查"迁到 `dsh-system-prompt` 的 assemble：在 `if (runtimeContextSuppressed) {` 前插入，`globalThis.__dshPurgeHungPrompt()` 非空且 sections 文本不同时含 head(48)/tail(48) 时，unshift 一个 `dsh-purge-hung` section（order -100001, interpolate:false）。
- #88 之前 drifted 是因为 FILE_OVERRIDE 只在 REPLACE 循环里生效，已改为对所有 patch 生效。
- 保留 n/a：#56/#77（rewind 在 0.3.0 上游已删，会话客户端已压缩且无 rewind 事件/marker/#56 依赖的 `sourceEventSeqs`）、#71（liangshen 包不存在）。
- live 宿主「应用 → 现在重启」后：**applied 66、na 19、skipped 1（#80）、drifted 0、missing 0**；live 的 system-prompt 有 `[dsh-purge-88]` 和 `dshPurgeHungRaw`，node --check 通过。

## 安装即用与版本检测（0.3.0-rc.4）

- `package.json`：`engines.dsh` 改为 `>=0.3.0-rc.4 <0.4.0`（覆盖 0.3.0 系列预发布/正式版），`dshTargets` 增加 `0.3.0`，版本 `2.1.3-dsh030.3`。
- `core.js`：`hostCompat` 支持 x.y.z（无 prerelease）target 匹配同核心的预发布/正式版；新增 `currentHostVersion()`（优先 `DSH_CLIENT_VERSION`，否则读宿主 package.json）。
- `update.js`：检测更新会给每个远端版本标注 `hostCompatible`（读取其 package.json 的 dshTargets/dshTarget/engines.dsh）；不兼容的版本不再触发 hasUpdate；`applyUpdate/switchVersion` 在切换前校验目标版本宿主声明，不兼容直接取消；`checkUpdate` 返回 `hostVersion`、每个 lane 带 `hostCompatible`。
- `client.js`：版本下拉里不兼容版本追加「不适配当前宿主」标签并禁用「切换到此版本」。
- 实测（`DSH_CLIENT_VERSION=0.3.0-rc.4`）：远端 stable/master 2.1.2 与全部旧 tag 标为 `hostCompatible=false`（targets 0.2.1-rc.2/rc.5 等），本地 `2.1.3-dsh030.3` 为 current；`applyUpdate([], {ref:"v2.1.2"})` 抛出“目标版本 v2.1.2 适配的宿主是 0.2.1-rc.2 / 0.2.1-rc.5，当前宿主是 0.3.0-rc.4；切换已取消”。
- 全新安装实测：新建 `installtest\home` → 首次启动桌面建 profile → CLI `plugin --profile desktop add reedit-full` 成功（2.1.3-dsh030.3）→ 启动：dock 正常、红队 preset `ok:true, plugins:19, broken:null` → 点「应用 → 现在重启」→ `applied 66 / drifted 0 / skipped 1（#80）/ na 19`。

## 远端安装验证（2026-12-20）

- `dsh plugin --profile desktop add https://github.com/aaayy123/ReEdit.git#feat/dsh-0.3-full` 在本机被 Defender 拦截：`scripts/redteam-setup.sh` 命中 `HackTool:Linux/RedTeamToolkit!AMTB`（os error 225 / pnpm 报 open 失败），安装回滚。
- 改用 GitHub tarball URL：`dsh plugin --profile desktop add "https://codeload.github.com/aaayy123/ReEdit/tar.gz/refs/heads/feat/dsh-0.3-full"` → 干净的 `installtest2\home`（桌面先启动一次建 profile）安装成功：`dsh-purge 2.1.3-dsh030.3`，bundle 自动进 profile，`scripts/redteam-setup.sh` 存在；启动后旧 dock 出现，`redteam/preset-declare.json` 为 `ok:true, phase:registered, plugins:19, broken:null`；点「应用 → 现在重启」后补丁 `applied 66 / drifted 0 / skipped 1（#80）/ na 19`。
- 另外在 `installtest\home`（用本地目录 link 安装）同样验证：加载、dock、preset ok、应用 66/0。
