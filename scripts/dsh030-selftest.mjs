// Unit tests for the 0.3.0 compatibility entry (no Host required).
// Run: node scripts/test-dsh030.mjs
import assert from "node:assert/strict";
import { SUPPORTED_HOST, isSupportedHost, assertHost, hostVersionOf, unsupportedHostMessage } from "../lib/dsh030/gate.js";

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`FAIL - ${name}`);
    throw error;
  }
}

await test("only the verified desktop build is accepted", () => {
  assert.equal(SUPPORTED_HOST, "0.3.0-rc.4");
  assert.equal(isSupportedHost("0.3.0-rc.4"), true);
  for (const v of ["0.3.0-rc.1", "0.3.0-rc.2", "0.3.0-rc.3", "0.3.0-alpha.1", "0.3.0", "0.3.1", "0.2.1-rc.2", "0.2.1-rc.5", "", undefined, "0.3.0-rc.4 "]) {
    assert.equal(isSupportedHost(v), false, `must reject ${JSON.stringify(v)}`);
  }
});

await test("host version comes from DSH_CLIENT_VERSION and trims blanks", () => {
  assert.equal(hostVersionOf({ DSH_CLIENT_VERSION: " 0.3.0-rc.4 " }), "0.3.0-rc.4");
  assert.equal(hostVersionOf({}), "");
  assert.equal(hostVersionOf({ DSH_CLIENT_VERSION: 42 }), "");
});

await test("assertHost returns the accepted version and throws a readable refusal otherwise", () => {
  assert.equal(assertHost({ DSH_CLIENT_VERSION: "0.3.0-rc.4" }), "0.3.0-rc.4");
  assert.throws(() => assertHost({ DSH_CLIENT_VERSION: "0.3.0-rc.3" }), (error) => {
    assert.match(error.message, /不支持的宿主版本/);
    assert.match(error.message, /0\.3\.0-rc\.3/);
    assert.match(error.message, /0\.3\.0-rc\.4/);
    return true;
  });
  assert.throws(() => assertHost({}), (error) => {
    assert.match(error.message, /不支持的宿主版本/);
    assert.match(error.message, /DSH_CLIENT_VERSION/);
    return true;
  });
  assert.equal(unsupportedHostMessage(""), unsupportedHostMessage(undefined));
});

await test("apply() loads on 0.3.0-rc.4, logs, and cleans up on dispose", async () => {
  const { apply } = await import("../lib/dsh030/index.js");
  const logs = [];
  const disposers = [];
  const events = [];
  const ctx = {
    logger: { info: (m) => logs.push(m), warn: (m) => logs.push(m), error: (m) => logs.push(m) },
    on: (name, fn) => { events.push(name); },
    effect: (fn) => { const d = fn(); if (typeof d === "function") disposers.push(d); },
  };
  const config = {
    enabled: { get: () => true },
    showStatus: { get: () => true },
    verboseLog: { get: () => false },
  };
  const prev = process.env.DSH_CLIENT_VERSION;
  process.env.DSH_CLIENT_VERSION = "0.3.0-rc.4";
  try {
    apply(ctx, config);
  } finally {
    if (prev === undefined) delete process.env.DSH_CLIENT_VERSION; else process.env.DSH_CLIENT_VERSION = prev;
  }
  assert.ok(logs.some((m) => m.includes("0.3.0 兼容入口已加载") && m.includes("0.3.0-rc.4")));
  assert.deepEqual(events, ["loader/volatile-update"]);
  assert.equal(disposers.length, 1);
  disposers[0]();
  assert.ok(logs.some((m) => m.includes("已卸载")));
});

await test("apply() throws and loads nothing on an unsupported host", async () => {
  const { apply } = await import("../lib/dsh030/index.js");
  const logs = [];
  const ctx = { logger: { info: (m) => logs.push(m) }, on: () => { throw new Error("must not register"); }, effect: () => { throw new Error("must not register"); } };
  const prev = process.env.DSH_CLIENT_VERSION;
  process.env.DSH_CLIENT_VERSION = "0.3.0-rc.3";
  try {
    assert.throws(() => apply(ctx, { enabled: { get: () => true }, showStatus: { get: () => true }, verboseLog: { get: () => false } }), /不支持的宿主版本/);
  } finally {
    if (prev === undefined) delete process.env.DSH_CLIENT_VERSION; else process.env.DSH_CLIENT_VERSION = prev;
  }
  assert.equal(logs.length, 0);
});

console.log(`\n${passed} checks passed`);
