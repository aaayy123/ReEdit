#!/usr/bin/env node
// 插件内检查入口自测：node scripts/armor-plugin-selftest.mjs
import assert from "node:assert/strict";
import { renderArmorStatus, handleArmorCommand } from "../lib/index.js";
import { MARK_HEAD, MARK_TAIL } from "../lib/armor.js";

let n = 0;
const ok = (name, fn) => {
  try { fn(); n += 1; console.log(`✓ ${name}`); }
  catch (e) { console.error(`✗ ${name}: ${e.message}`); process.exitCode = 1; }
};

const cfg = { armorEnabled: true, armorMode: "wrap", armorPreset: "armor-v2-lite" };

ok("status 含开关/预设/首尾标记", () => {
  const t = renderArmorStatus(cfg, true);
  assert.ok(t.includes("armorEnabled=true"));
  assert.ok(t.includes("armor-v2-lite"));
  assert.ok(t.includes(MARK_HEAD));
  assert.ok(t.includes(MARK_TAIL));
  assert.ok(t.includes("生效预览"));
});

ok("关闭时 status 标关闭", () => {
  const t = renderArmorStatus({ ...cfg, armorEnabled: false }, false);
  assert.ok(t.includes("（关闭）"));
});

const res = await handleArmorCommand("presets", cfg);
ok("presets 清单", () => {
  assert.equal(res.kind, "success");
  assert.ok(res.text.includes("artex-laowei"));
  assert.ok(res.text.includes("← 当前"));
});

const help = await handleArmorCommand("help", cfg);
ok("help 提示用法", () => {
  assert.ok(help.text.includes("用法: /armor"));
});

console.log(`\n${n} 项通过`);
