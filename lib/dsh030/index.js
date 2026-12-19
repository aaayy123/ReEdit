/**
 * dsh-purge (ReEdit) — DeepSeek Harness 0.3.0 compatibility entry (ordinary features only).
 *
 * Source: https://github.com/aaayy123/ReEdit (upstream: https://github.com/YuJunZhiXue/dsh-purge)
 * License: Apache-2.0. Copyright 2026 YuJunZhiXue. Retain LICENSE and NOTICE.
 *
 * This entry only uses public plugin interfaces: a Config schema (volatile fields so the
 * Host exposes an editable settings namespace), logging, and lifecycle cleanup. It does
 * not read or write Host packages, profiles or user data.
 */
import Schema from "@deepseek-ai/schemastery";
import { SUPPORTED_HOST, assertHost, hostVersionOf } from "./gate.js";

export const name = "dsh-purge";
export const PLUGIN_VERSION = "2.1.3-dsh030.1";

export const Config = Schema.object({
  enabled: Schema.boolean().default(true).description("启用 ReEdit 面板、状态展示与设置页").volatile(),
  showStatus: Schema.boolean().default(true).description("在会话状态面板显示 ReEdit 状态区").volatile(),
  verboseLog: Schema.boolean().default(false).description("输出详细加载、配置更新与卸载日志").volatile(),
}).description("ReEdit（dsh-purge）0.3.0 兼容设置");

/** Read a config field whether the Host handed us a volatile wrapper or a plain value. */
function valueOf(config, key, fallback) {
  try {
    const v = config && config[key];
    if (v && typeof v.get === "function") {
      const live = v.get();
      return live === undefined ? fallback : live;
    }
    return v === undefined ? fallback : v;
  } catch {
    return fallback;
  }
}

function log(ctx, level, message) {
  try {
    const logger = ctx && ctx.logger;
    if (logger && typeof logger[level] === "function") logger[level](message);
  } catch {
    /* logging must never fail the plugin */
  }
}

export function apply(ctx, config) {
  // Runtime gate: refuse to activate on any host build other than the verified 0.3.0-rc.4 desktop.
  const host = assertHost();
  log(ctx, "info", `[dsh-purge] 0.3.0 兼容入口已加载：plugin=${PLUGIN_VERSION} host=${host} features=panel,status,settings`);

  if (valueOf(config, "verboseLog", false)) {
    log(ctx, "info", `[dsh-purge] config: enabled=${valueOf(config, "enabled", true)} showStatus=${valueOf(config, "showStatus", true)} verboseLog=true`);
  }

  ctx.on("loader/volatile-update", () => {
    if (valueOf(config, "verboseLog", false)) {
      log(ctx, "info", `[dsh-purge] 配置已更新：enabled=${valueOf(config, "enabled", true)} showStatus=${valueOf(config, "showStatus", true)}`);
    }
  });

  // Lifecycle cleanup via the public effect API; the Host calls the disposer on unload.
  ctx.effect(() => () => {
    log(ctx, "info", "[dsh-purge] 0.3.0 兼容入口已卸载");
  }, "dsh-purge: unload");
}

export { SUPPORTED_HOST, hostVersionOf };
