/*
 * dsh-purge (ReEdit) — DeepSeek Harness 0.3.0 compatibility client bundle (ordinary UI only).
 * Source: https://github.com/aaayy123/ReEdit (upstream: https://github.com/YuJunZhiXue/dsh-purge)
 * License: Apache-2.0. Copyright 2026 YuJunZhiXue. Retain LICENSE and NOTICE.
 *
 * Built as a lazy-CJS client module factory for the 0.3.0 module table. It only uses public
 * browser plugin interfaces: ctx.slots (main / sidebar.panellist / settings.section /
 * conversation.session.panel.section), ctx.locale, and ctx.configForms.
 */
window.__ModuleLoader__.load({
  id: "dsh-purge",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    const h = React.createElement;

    const NS = "dshPurge";
    const PLUGIN_VERSION = "2.1.3-dsh030.1";
    const ROW_ID = "dsh-purge";
    const PANEL_ID = "dsh-purge";
    const SECTION_ID = "dsh-purge-status";
    const SOURCE_URL = "https://github.com/aaayy123/ReEdit";

    const FIELDS = [
      { key: "enabled", labelKey: "settings.enabled" },
      { key: "showStatus", labelKey: "settings.showStatus" },
      { key: "verboseLog", labelKey: "settings.verboseLog" },
    ];

    const zh = {
      "panel.label": "ReEdit",
      "panel.title": "ReEdit · dsh-purge",
      "panel.subtitle": "DeepSeek Harness 0.3.0 兼容模式 · 仅普通功能（面板 / 状态 / 设置 / 卸载）",
      "status.title": "运行状态",
      "status.host": "宿主版本",
      "status.plugin": "插件版本",
      "status.namespace": "配置命名空间",
      "status.config": "配置状态",
      "status.writable": "可写",
      "status.enabled": "功能开关",
      "status.showStatus": "会话状态展示",
      "status.yes": "是",
      "status.no": "否",
      "status.unknown": "未知",
      "status.ready": "已就绪",
      "status.loading": "读取中",
      "status.unavailable": "不可用",
      "settings.nav": "ReEdit",
      "settings.title": "ReEdit 插件设置",
      "settings.hint": "字段由宿主设置服务校验并持久化；保存后重启宿主仍然有效。清空某项会恢复默认值。",
      "settings.enabled": "启用 ReEdit 面板与设置",
      "settings.showStatus": "在会话状态面板显示 ReEdit 状态区",
      "settings.verboseLog": "输出详细日志",
      "settings.save": "保存",
      "settings.saving": "保存中…",
      "settings.saved": "已保存",
      "settings.saveFailed": "保存失败：宿主拒绝了修改或版本冲突，请重试",
      "settings.noChanges": "没有待保存的修改",
      "settings.reset": "恢复默认",
      "settings.overridden": "已覆盖",
      "settings.default": "默认",
      "settings.noForm": "配置表单尚未就绪：宿主还没有提供 dsh-purge 这一行的可编辑设置。",
      "settings.readonly": "当前配置为只读，无法保存。",
      "disabled.title": "在 0.3.0 上已禁用的旧功能",
      "disabled.patch": "宿主补丁、审批/沙箱绕过、提示词注入、工具过滤：0.3.0 不再兼容旧版对宿主文件的改写，本分支不修改宿主包。",
      "disabled.redteam": "红队演练、自动攻击、技能/知识库、/purge 命令与工具：不在普通功能迁移范围内。",
      "disabled.rewind": "/rewind、自动重试/续写、锚点与预设注入：依赖已移除或已变更的宿主内部接口（rewind 在 0.3.0-alpha.1 移除）。",
      "disabled.update": "自动更新、换包与重启宿主：会改写宿主安装目录；在 0.3.0 中安装/更新/卸载交给插件管理器。",
      "section.label": "ReEdit 状态",
      "section.line": "ReEdit 0.3.0 兼容模式已加载",
      "section.plugin": "插件",
      "section.host": "宿主",
      "section.session": "会话",
      "section.disabled": "ReEdit 已停用",
      "summary": "ReEdit 0.3.0 兼容设置与状态",
      "footer.source": "来源仓库",
    };

    const en = {
      "panel.label": "ReEdit",
      "panel.title": "ReEdit · dsh-purge",
      "panel.subtitle": "DeepSeek Harness 0.3.0 compatibility mode · ordinary features only (panel / status / settings / uninstall)",
      "status.title": "Runtime status",
      "status.host": "Host version",
      "status.plugin": "Plugin version",
      "status.namespace": "Config namespace",
      "status.config": "Config state",
      "status.writable": "Writable",
      "status.enabled": "Enabled",
      "status.showStatus": "Session status section",
      "status.yes": "Yes",
      "status.no": "No",
      "status.unknown": "Unknown",
      "status.ready": "Ready",
      "status.loading": "Loading",
      "status.unavailable": "Unavailable",
      "settings.nav": "ReEdit",
      "settings.title": "ReEdit plugin settings",
      "settings.hint": "Fields are validated and persisted by the Host settings service; they survive a restart. Clearing a field restores its default.",
      "settings.enabled": "Enable the ReEdit panel and settings",
      "settings.showStatus": "Show the ReEdit section in the Session panel",
      "settings.verboseLog": "Verbose logging",
      "settings.save": "Save",
      "settings.saving": "Saving…",
      "settings.saved": "Saved",
      "settings.saveFailed": "Save failed: the Host rejected the change or the revision conflicted; try again",
      "settings.noChanges": "No changes to save",
      "settings.reset": "Restore default",
      "settings.overridden": "Overridden",
      "settings.default": "Default",
      "settings.noForm": "The configuration form is not ready: the Host does not serve an editable settings namespace for the dsh-purge row yet.",
      "settings.readonly": "The configuration is read-only; saving is unavailable.",
      "disabled.title": "Old features disabled on 0.3.0",
      "disabled.patch": "Host patches, approval/sandbox bypass, prompt injection, tool filtering: 0.3.0 no longer accepts the old rewrite of Host files, and this branch does not modify Host packages.",
      "disabled.redteam": "Red-team drill, auto-attack, skill/knowledge libraries, /purge commands and tools: outside the ordinary-feature migration scope.",
      "disabled.rewind": "/rewind, auto retry/continue, anchors and preset injection: depend on removed or changed Host internals (rewind was removed in 0.3.0-alpha.1).",
      "disabled.update": "Auto update, package swapping and Host restart: they rewrite the Host install directory; on 0.3.0 install/update/uninstall is handled by the plugin manager.",
      "section.label": "ReEdit status",
      "section.line": "ReEdit 0.3.0 compatibility mode loaded",
      "section.plugin": "Plugin",
      "section.host": "Host",
      "section.session": "Session",
      "section.disabled": "ReEdit disabled",
      "summary": "ReEdit 0.3.0 compatibility settings and status",
      "footer.source": "Source repository",
    };

    function hostRelease() {
      try {
        const boot = window.__DSH_BOOT__;
        if (boot && boot.release && typeof boot.release === "object") {
          return { version: String(boot.release.version || ""), commit: String(boot.release.commit || "") };
        }
      } catch (e) { /* ignore */ }
      return { version: "", commit: "" };
    }

    function tr(t, key) {
      if (typeof t === "function") {
        try {
          const s = t(key);
          if (s && s !== key) return s;
        } catch (e) { /* fall back to bundled dictionary */ }
      }
      return zh[key] || key;
    }

    /** Subscribe to an official ConfigForm's snapshot. */
    function useConfigSnapshot(form) {
      const [snap, setSnap] = React.useState(function () { return form.getSnapshot(); });
      React.useEffect(function () {
        setSnap(form.getSnapshot());
        return form.subscribe(function () { setSnap(form.getSnapshot()); });
      }, [form]);
      return snap;
    }

    function valueOf(snap, key) {
      if (snap && snap.value && typeof snap.value === "object") return snap.value[key];
      return undefined;
    }

    function isOverridden(snap, key) {
      return !!(snap && snap.user && typeof snap.user === "object" && Object.prototype.hasOwnProperty.call(snap.user, key));
    }

    function cardStyle() {
      return {
        border: "1px solid rgba(127,127,127,0.28)",
        borderRadius: "12px",
        padding: "16px 18px",
        background: "rgba(127,127,127,0.05)",
      };
    }

    function rowStyle() {
      return { display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 0", fontSize: "13px" };
    }

    function labelStyle() { return { color: "var(--dsw-alias-label-secondary, #6b7280)" }; }

    function StatusList(props) {
      const t = props.t;
      const snap = props.snap;
      const release = hostRelease();
      const enabled = valueOf(snap, "enabled");
      const showStatus = valueOf(snap, "showStatus");
      const cfgState = snap.status === "ready" ? tr(t, "status.ready") : snap.status === "unavailable" ? tr(t, "status.unavailable") : tr(t, "status.loading");
      const rows = [
        ["dsh-purge-host-version", tr(t, "status.host"), release.version ? release.version + (release.commit ? " (" + release.commit.slice(0, 10) + ")" : "") : tr(t, "status.unknown")],
        ["dsh-purge-plugin-version", tr(t, "status.plugin"), PLUGIN_VERSION],
        ["dsh-purge-namespace", tr(t, "status.namespace"), ROW_ID],
        ["dsh-purge-config-status", tr(t, "status.config"), cfgState],
        ["dsh-purge-writable", tr(t, "status.writable"), snap.writable ? tr(t, "status.yes") : tr(t, "status.no")],
        ["dsh-purge-enabled", tr(t, "status.enabled"), enabled === undefined ? tr(t, "status.unknown") : enabled ? tr(t, "status.yes") : tr(t, "status.no")],
        ["dsh-purge-show-status", tr(t, "status.showStatus"), showStatus === undefined ? tr(t, "status.unknown") : showStatus ? tr(t, "status.yes") : tr(t, "status.no")],
      ];
      return h("div", { style: cardStyle(), "data-testid": "dsh-purge-status" },
        h("h3", { style: { margin: "0 0 8px", fontSize: "14px" } }, tr(t, "status.title")),
        rows.map(function (r) {
          return h("div", { key: r[0], style: rowStyle() },
            h("span", { style: labelStyle() }, r[1]),
            h("span", { "data-testid": r[0], style: { fontVariantNumeric: "tabular-nums", wordBreak: "break-all" } }, r[2]));
        }));
    }

    /** Staged config editor shared by the plugin page, the settings section and the panel. */
    function SettingsForm(props) {
      const t = props.t;
      const form = props.form;
      const snap = useConfigSnapshot(form);
      const [draft, setDraft] = React.useState({});
      const [phase, setPhase] = React.useState("idle");

      const writable = !!snap.writable && snap.status === "ready";
      const pendingCount = Object.keys(draft).length;

      function stage(key, value) {
        setPhase("idle");
        setDraft(function (prev) {
          const next = Object.assign({}, prev);
          next[key] = { op: "set", value: value };
          return next;
        });
      }
      function stageReset(key) {
        setPhase("idle");
        setDraft(function (prev) {
          const next = Object.assign({}, prev);
          next[key] = { op: "unset" };
          return next;
        });
      }
      function discard(key) {
        setDraft(function (prev) {
          const next = Object.assign({}, prev);
          delete next[key];
          return next;
        });
      }
      function currentValue(key) {
        if (draft[key]) return draft[key].op === "set" ? draft[key].value : valueOf(snap, key);
        return valueOf(snap, key);
      }
      async function save() {
        if (!pendingCount) { setPhase("nochanges"); return; }
        setPhase("saving");
        const ops = Object.keys(draft).map(function (key) {
          const d = draft[key];
          return d.op === "set"
            ? { op: "set", path: [key], value: d.value }
            : { op: "unset", path: [key] };
        });
        try {
          const ok = await form.mutate(ops, snap.revision);
          if (ok) {
            setDraft({});
            setPhase("saved");
          } else {
            setPhase("failed");
          }
        } catch (e) {
          setPhase("failed");
        }
      }

      const disabled = !writable;
      return h("div", { "data-testid": "dsh-purge-settings-form" },
        FIELDS.map(function (f) {
          const value = !!currentValue(f.key);
          const overridden = isOverridden(snap, f.key);
          const staged = !!draft[f.key];
          return h("div", { key: f.key, style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "8px 0" } },
            h("label", { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" } },
              h("input", {
                type: "checkbox",
                "data-testid": "dsh-purge-setting-" + f.key,
                checked: value,
                disabled: disabled,
                onChange: function (e) { stage(f.key, !!e.target.checked); },
              }),
              h("span", null, tr(t, f.labelKey)),
              h("span", { style: { fontSize: "11px", color: "var(--dsw-alias-label-secondary, #6b7280)" } },
                staged ? "*" : overridden ? tr(t, "settings.overridden") : tr(t, "settings.default"))),
            h("button", {
              type: "button",
              "data-testid": "dsh-purge-reset-" + f.key,
              disabled: disabled || (!overridden && !staged),
              onClick: function () { staged ? discard(f.key) : stageReset(f.key); },
              style: { fontSize: "12px", padding: "2px 8px", borderRadius: "6px", border: "1px solid rgba(127,127,127,0.35)", background: "transparent", color: "inherit", cursor: "pointer" },
            }, tr(t, "settings.reset")));
        }),
        h("div", { style: { display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" } },
          h("button", {
            type: "button",
            "data-testid": "dsh-purge-save",
            disabled: disabled || !pendingCount || phase === "saving",
            onClick: save,
            style: { fontSize: "13px", padding: "5px 14px", borderRadius: "8px", border: "1px solid rgba(127,127,127,0.45)", background: "rgba(127,127,127,0.15)", color: "inherit", cursor: "pointer", fontWeight: 600 },
          }, phase === "saving" ? tr(t, "settings.saving") : tr(t, "settings.save")),
          h("span", { "data-testid": "dsh-purge-save-status", style: { fontSize: "12px", color: "var(--dsw-alias-label-secondary, #6b7280)" } },
            phase === "saved" ? tr(t, "settings.saved")
              : phase === "failed" ? tr(t, "settings.saveFailed")
                : phase === "nochanges" ? tr(t, "settings.noChanges")
                  : disabled && snap.status !== "loading" ? tr(t, "settings.readonly") : ""),
          h("span", { style: { fontSize: "11px", color: "var(--dsw-alias-label-secondary, #6b7280)" } },
            tr(t, "status.config") + ": " + (snap.status === "ready" ? tr(t, "status.ready") : snap.status === "unavailable" ? tr(t, "status.unavailable") : tr(t, "status.loading")))));
    }

    function SettingsCard(props) {
      const t = props.t;
      return h("div", { style: cardStyle() },
        h("h3", { style: { margin: "0 0 4px", fontSize: "14px" } }, tr(t, "settings.title")),
        h("p", { style: { margin: "0 0 8px", fontSize: "12px", color: "var(--dsw-alias-label-secondary, #6b7280)", lineHeight: 1.6 } }, tr(t, "settings.hint")),
        props.form
          ? h(SettingsForm, { form: props.form, t: t })
          : h("p", { "data-testid": "dsh-purge-form-unavailable", style: { fontSize: "12px", color: "var(--dsw-alias-label-secondary, #6b7280)" } }, tr(t, "settings.noForm")));
    }

    function DisabledCard(props) {
      const t = props.t;
      const items = ["disabled.patch", "disabled.redteam", "disabled.rewind", "disabled.update"];
      return h("div", { style: cardStyle(), "data-testid": "dsh-purge-disabled" },
        h("h3", { style: { margin: "0 0 8px", fontSize: "14px" } }, tr(t, "disabled.title")),
        h("ul", { style: { margin: 0, paddingLeft: "18px", fontSize: "12px", lineHeight: 1.8, color: "var(--dsw-alias-label-secondary, #6b7280)" } },
          items.map(function (k) { return h("li", { key: k }, tr(t, k)); })));
    }

    function Panel(props) {
      const t = props.t;
      const ctx = props.ctx;
      const form = React.useMemo(function () { return ctx.configForms.get(ROW_ID); }, [ctx]);
      const snap = useConfigSnapshot(form);
      const enabled = valueOf(snap, "enabled");
      return h("div", {
        "data-testid": "dsh-purge-panel",
        style: {
          boxSizing: "border-box",
          height: "100%",
          overflow: "auto",
          paddingTop: "calc(var(--dsh-frame-top-clearance, 0px) + 24px)",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingBottom: "32px",
        },
      },
      h("div", { style: { maxWidth: "820px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "14px" } },
        h("div", null,
          h("h2", { style: { margin: "0 0 4px", fontSize: "20px" } }, tr(t, "panel.title")),
          h("p", { style: { margin: 0, fontSize: "12px", color: "var(--dsw-alias-label-secondary, #6b7280)" } }, tr(t, "panel.subtitle")),
          enabled === false ? h("p", { "data-testid": "dsh-purge-disabled-notice", style: { margin: "6px 0 0", fontSize: "12px", fontWeight: 600 } }, tr(t, "section.disabled")) : null),
        h(StatusList, { t: t, snap: snap }),
        h(SettingsCard, { t: t, form: form }),
        h(DisabledCard, { t: t }),
        h("p", { style: { margin: 0, fontSize: "11px", color: "var(--dsw-alias-label-secondary, #6b7280)" } },
          tr(t, "footer.source") + ": ",
          h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener noreferrer", style: { color: "inherit", textDecoration: "underline" } }, SOURCE_URL))));
    }

    /**
     * Plugin settings page. Registered as a `settings.section` entry: Settings lists it, and the
     * Plugins page claims it for the dsh-purge row (row module name === package name) so the row
     * gets a configure control. The form comes from ctx.configForms for the Host entry id.
     */
    function SettingsSection(props) {
      const t = props.t;
      const ctx = props.ctx;
      const form = React.useMemo(function () { return ctx.configForms.get(ROW_ID); }, [ctx]);
      return h("div", { "data-testid": "dsh-purge-settings-section", style: { display: "flex", flexDirection: "column", gap: "12px" } },
        h("h3", { style: { margin: 0, fontSize: "16px" } }, tr(t, "panel.title")),
        h(SettingsCard, { t: t, form: form }),
        h(DisabledCard, { t: t }));
    }

    /** Session panel section: compact status line, session-scoped. */
    function SessionStatus(props) {
      const t = props.t;
      const ctx = props.ctx;
      const form = React.useMemo(function () { return ctx.configForms.get(ROW_ID); }, [ctx]);
      const snap = useConfigSnapshot(form);
      if (valueOf(snap, "enabled") === false || valueOf(snap, "showStatus") === false) return null;
      const release = hostRelease();
      const sid = typeof props.sessionId === "string" ? props.sessionId : "";
      return h("div", { "data-testid": "dsh-purge-session-status", style: { fontSize: "12px", lineHeight: 1.7, padding: "4px 0", color: "var(--dsw-alias-label-secondary, #6b7280)" } },
        h("div", { style: { fontWeight: 600, color: "inherit" } }, tr(t, "section.line")),
        h("div", null, tr(t, "section.plugin") + ": " + PLUGIN_VERSION),
        h("div", null, tr(t, "section.host") + ": " + (release.version || tr(t, "status.unknown"))),
        sid ? h("div", { "data-testid": "dsh-purge-session-id" }, tr(t, "section.session") + ": " + sid.slice(0, 18) + (sid.length > 18 ? "…" : "")) : null);
    }

    function PanelIcon(props) {
      const size = typeof props.size === "number" ? props.size : 18;
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" },
        h("rect", { x: 3.5, y: 3.5, width: 17, height: 17, rx: 4, stroke: "currentColor", strokeWidth: 1.6 }),
        h("path", { d: "M8 8.5h8M8 12h8M8 15.5h5", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" }));
    }

    const name = "dsh-purge";
    const inject = ["slots", "locale", "configForms"];

    function apply(ctx) {
      ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }); }, "dsh-purge: dictionaries");
      const t = ctx.locale.bind(NS);

      // Global main-column panel + its sidebar launcher entry.
      ctx.slots.inject("main", function () {
        return ctx.slots.register({
          name: "main",
          key: PANEL_ID,
          locale: NS,
        }, function (props) { return h(Panel, Object.assign({}, props, { ctx: ctx, t: t })); });
      });
      ctx.slots.inject("sidebar.panellist", function () {
        return ctx.slots.register({
          name: "sidebar.panellist",
          id: PANEL_ID,
          order: 30,
          label: function () { return tr(t, "panel.label"); },
          locale: NS,
        }, PanelIcon);
      });

      // Plugin's own settings page: listed in Settings, and claimed by the dsh-purge row on the Plugins page.
      ctx.slots.inject("settings.section", function () {
        return ctx.slots.register({
          name: "settings.section",
          id: "dsh-purge",
          order: 60,
          label: function () { return tr(t, "settings.nav"); },
          locale: NS,
        }, function (props) { return h(SettingsSection, Object.assign({}, props, { ctx: ctx, t: t })); });
      });

      // Compact status section in the Session panel.
      ctx.slots.inject("conversation.session.panel.section", function () {
        return ctx.slots.register({
          name: "conversation.session.panel.section",
          id: SECTION_ID,
          order: 180,
          label: function () { return tr(t, "section.label"); },
          locale: NS,
        }, function (props) { return h(SessionStatus, Object.assign({}, props, { ctx: ctx, t: t })); });
      });
    }

    exports.name = name;
    exports.inject = inject;
    exports.apply = apply;
    return module.exports;
  }
});
