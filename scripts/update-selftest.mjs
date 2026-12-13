#!/usr/bin/env node
// 更新器 ref 归一/切换判定自测：node scripts/update-selftest.mjs
import assert from "node:assert/strict";
import { listedUpdateRef } from "../lib/update.js";

let n = 0;
const ok = (name, fn) => {
  try { fn(); n += 1; console.log(`✓ ${name}`); }
  catch (e) { console.error(`✗ ${name}: ${e.message}`); process.exitCode = 1; }
};

const listed = {
  versions: [
    { ref: "stable", id: "stable", sha: "0fdfd4c1111", channel: "stable" },
    { ref: "master", id: "master", sha: "de45a982222", channel: "beta" },
    { ref: "v2.1.0", id: "v2.1.0", sha: "73013fe3333", channel: "stable", version: "2.1.0" },
    { ref: "v2.1.1", id: "v2.1.1", sha: "aaaaaaa4444", channel: "stable", version: "2.1.1" },
  ],
};

ok("2.1.0 无 v 前缀能归一到 v2.1.0", () => assert.equal(listedUpdateRef("2.1.0", listed), "v2.1.0"));
ok("v2.1.0 原样命中", () => assert.equal(listedUpdateRef("v2.1.0", listed), "v2.1.0"));
ok("2.1.1 命中最新 tag", () => assert.equal(listedUpdateRef("2.1.1", listed), "v2.1.1"));
ok("master 分支 ref 命中", () => assert.equal(listedUpdateRef("master", listed), "master"));
ok("sha 前缀命中", () => assert.equal(listedUpdateRef("73013fe", listed), "v2.1.0"));
ok("未知值返回空", () => assert.equal(listedUpdateRef("9.9.9", listed), ""));

console.log(`\n${n} 项通过`);
