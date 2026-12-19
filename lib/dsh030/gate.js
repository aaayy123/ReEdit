/**
 * dsh-purge (ReEdit) — DeepSeek Harness 0.3.0 compatibility: host version gate.
 *
 * 只认已实际测试的桌面构建 0.3.0-rc.4。其他 0.3.0 预发布/正式版、Web 与源码启动
 * 都没有测试过，这里一律拒绝加载并给出可读原因。
 */
export const SUPPORTED_HOST = "0.3.0-rc.4";
export const HOST_ENV = "DSH_CLIENT_VERSION";

/** Read the host build version the desktop shell passes to its Host child process. */
export function hostVersionOf(env = process.env) {
  const v = env && env[HOST_ENV];
  return typeof v === "string" ? v.trim() : "";
}

/** Exact-match gate: only the host build this branch was verified against is accepted. */
export function isSupportedHost(version) {
  return version === SUPPORTED_HOST;
}

/** Human-readable refusal shown in the Host log and plugin diagnostics. */
export function unsupportedHostMessage(version, envName = HOST_ENV) {
  const seen = version ? `"${version}"` : `未知（未提供 ${envName}，可能不是官方桌面壳启动）`;
  return `[dsh-purge] 不支持的宿主版本：${seen}。本分支仅适配并测试过 DeepSeek Harness ${SUPPORTED_HOST}（Windows 桌面版）；其他 RC/正式版、Web 与源码启动均未测试，已停止加载插件。请改用 ${SUPPORTED_HOST}，或安装与该宿主匹配的插件版本。`;
}

/**
 * Throw when the running host is not the verified build.
 * @param env - environment mapping carrying DSH_CLIENT_VERSION.
 * @param envName - environment variable to read (test seam).
 * @returns the accepted host version.
 */
export function assertHost(env = process.env, envName = HOST_ENV) {
  const version = envName === HOST_ENV ? hostVersionOf(env) : (typeof env[envName] === "string" ? env[envName].trim() : "");
  if (!isSupportedHost(version)) throw new Error(unsupportedHostMessage(version, envName));
  return version;
}
