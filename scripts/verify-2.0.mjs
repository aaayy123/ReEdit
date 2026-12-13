#!/usr/bin/env node
/**
 * dsh-purge 2.0 自检脚本
 *
 * 用法：
 *   node scripts/verify-2.0.mjs                 # 自动探测已安装插件
 *   node scripts/verify-2.0.mjs --profile <dir> # 指定插件目录
 *   node scripts/verify-2.0.mjs --http <url>    # 额外测 HTTP 桥（DSH 在跑时）
 *
 * 设计原则：
 *   · 只读 —— 不写数据库、不改配置、不联网（除非显式给 --http）
 *   · 失败要具体：每条给出"期望 vs 实际"，不打印一堆 OK 让人猜
 *   · 退出码：0 全过，1 有失败
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '..')

/* ── 参数 ─────────────────────────────────────────────────────────────── */
const argv = process.argv.slice(2)
const argOf = (name) => {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] ? argv[i + 1] : ''
}
const FORCE_PROFILE = argOf('--profile')
const HTTP_URL = argOf('--http')

const DSH_HOME = process.env.DSH_HOME || join(homedir(), '.dsh')
const RT_HOME = join(DSH_HOME, 'redteam')

/* ── 结果收集 ─────────────────────────────────────────────────────────── */
let pass = 0
let fail = 0
const failures = []
const section = (t) => console.log(`\n\x1b[1m── ${t} ──\x1b[0m`)
const ok = (name, cond, detail = '') => {
  if (cond) { pass += 1; console.log(`  \x1b[32mPASS\x1b[0m  ${name}${detail ? '  ' + detail : ''}`) }
  else { fail += 1; failures.push(name + (detail ? ' — ' + detail : '')); console.log(`  \x1b[31mFAIL\x1b[0m  ${name}${detail ? '  ' + detail : ''}`) }
}
const info = (msg) => console.log(`        ${msg}`)

/* ── 定位插件目录 ─────────────────────────────────────────────────────── */
function findProfile() {
  if (FORCE_PROFILE) return resolve(FORCE_PROFILE)
  const cands = []
  // 1) profiles/*/node_modules/dsh-purge（实际被加载的那份）
  const profRoot = join(DSH_HOME, 'profiles')
  if (existsSync(profRoot)) {
    for (const d of readdirSync(profRoot)) {
      const p = join(profRoot, d, 'node_modules', 'dsh-purge')
      if (existsSync(join(p, 'package.json'))) cands.push(p)
    }
  }
  // 2) plugins 下的旧安装
  const plugRoot = join(DSH_HOME, 'plugins')
  if (existsSync(plugRoot)) {
    for (const d of readdirSync(plugRoot)) {
      const p = join(plugRoot, d)
      if (existsSync(join(p, 'package.json'))) {
        try {
          const j = JSON.parse(readFileSync(join(p, 'package.json'), 'utf8'))
          if (j.name === 'dsh-purge') cands.push(p)
        } catch { /* 忽略 */ }
      }
    }
  }
  // 3) 仓库自己
  if (existsSync(join(REPO, 'package.json'))) cands.push(REPO)
  return cands[0] || ''
}

const PROFILE = findProfile()

/* ── A. 安装完整性 ────────────────────────────────────────────────────── */
section('A. 安装完整性')
if (!PROFILE) {
  ok('找到插件目录', false, '请用 --profile 指定')
} else {
  info('插件目录: ' + PROFILE)
  const pkgPath = join(PROFILE, 'package.json')
  let pkg = null
  let bom = false
  try {
    const raw = readFileSync(pkgPath)
    bom = raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf
    pkg = JSON.parse(raw.toString('utf8'))
  } catch (e) {
    ok('package.json 可被 JSON.parse', false, e.message.split('\n')[0])
  }
  if (pkg) {
    ok('package.json 无 UTF-8 BOM', !bom, bom ? '有 BOM（Node 会直接抛错）' : '')
    ok('package.json 可被 JSON.parse', true)
    ok('version 是 2.0.x', /^2\.0\./.test(pkg.version), pkg.version)
    ok('中文未乱码', pkg.keywords?.[4] === '红队评测', `keywords[4]=${pkg.keywords?.[4]}`)
  }

  const must = [
    'client.js',
    'lib/index.js',
    'lib/redteam/store-core.js',
    'lib/redteam/tools.js',
    'lib/redteam/schema.js',
    'lib/redteam/proxy-pool.js',
    'lib/redteam/precheck.js',
    'lib/redteam/sysinfo.js',
    'lib/redteam/mcp-config.js',
    'lib/redteam/seed-knowledge.js',
  ]
  const missing = must.filter((f) => !existsSync(join(PROFILE, f)))
  ok('关键文件齐全', missing.length === 0, missing.length ? '缺: ' + missing.join(', ') : `${must.length} 个`)

  const skDir = join(PROFILE, 'skills', 'redteam')
  const skCount = existsSync(skDir) ? readdirSync(skDir).filter((f) => f.endsWith('.md')).length : 0
  ok('随包技能 ≥ 100', skCount >= 100, `${skCount} 个`)

  ok('知识库 SQL 在包里', existsSync(join(PROFILE, 'data', 'knowledge', 'artex-poc-insert.sql')))

  const toolsSrc = existsSync(join(PROFILE, 'lib/redteam/tools.js'))
    ? readFileSync(join(PROFILE, 'lib/redteam/tools.js'), 'utf8') : ''
  ok('tools.js 无 KB 禁用', (toolsSrc.match(/return KB_DISABLED/g) || []).length === 0)
  const coreSrc = existsSync(join(PROFILE, 'lib/redteam/store-core.js'))
    ? readFileSync(join(PROFILE, 'lib/redteam/store-core.js'), 'utf8') : ''
  const opDisabled = /return \{ ok: false, error: '开源版已下架知识库'/.test(coreSrc)
  ok('op 分派层无禁用', !opDisabled)
  ok('op 分派已接到真实实现', /op === 'pocSearch'/.test(coreSrc) && /store\.searchPocs\(/.test(coreSrc))
}

/* ── B. 知识库数据 ────────────────────────────────────────────────────── */
section('B. 知识库数据')
const dbPath = join(RT_HOME, 'knowledge.db')
ok('knowledge.db 存在', existsSync(dbPath), existsSync(dbPath) ? `${(statSync(dbPath).size / 1024 / 1024).toFixed(2)} MB` : '')

/* ── C ~ F：需要动态 import 插件模块 ──────────────────────────────────── */
if (PROFILE) {
  const P = (rel) => pathToFileURL(join(PROFILE, rel)).href
  let Store = null
  let store = null
  try {
    const m = await import(P('lib/redteam/store-core.js'))
    Store = m.RedteamStore || m.default
    store = new Store(RT_HOME)
  } catch (e) {
    ok('加载 store-core', false, e.message.split('\n')[0])
  }

  if (store) {
    section('C. 数据库（通过插件自己的 store）')
    try {
      const st = store.pocStats()
      ok('poc 条数 = 489', st.total === 489, `实际 ${st.total}`)
      ok('已验证 = 410', st.verified === 410, `实际 ${st.verified}`)
      ok('FTS 索引可用', (() => {
        const r = store.searchPocs({ q: 'ssrf', limit: 3 })
        return Array.isArray(r) && r.length > 0
      })())
      for (const kw of ['ssrf', 'thinkphp', '未授权', '1panel']) {
        const r = store.searchPocs({ q: kw, limit: 2 })
        ok(`检索 "${kw}"`, r.length > 0, `${r.length} 条${r[0] ? ' | ' + String(r[0].title).slice(0, 24) : ''}`)
      }
      const g = store.getPoc(2)
      ok('取单条正文', !!g && String(g.content || '').length > 100, g ? `${String(g.content).length} 字符` : '')
    } catch (e) {
      ok('数据库读取', false, e.message.split('\n')[0])
    }

    section('D. op 分派（面板 / HTTP 桥走的路）')
    try {
      const dispatch = (await import(P('lib/redteam/store-core.js'))).dispatch
      const r1 = dispatch(store, { op: 'pocSearch', q: 'ssrf', limit: 3 })
      ok('pocSearch 未禁用', r1.ok === true && r1.disabled !== true, `total=${r1.total}`)
      const r2 = dispatch(store, { op: 'pocGet', id: 2 })
      ok('pocGet 未禁用', r2.ok === true, `content=${String(r2.content || '').length}`)
      const r3 = dispatch(store, { op: 'pocStats' })
      ok('pocStats 未禁用', r3.ok === true && r3.total === 489)
      const r4 = dispatch(store, { op: 'pocList', limit: 2 })
      ok('pocList 未禁用', r4.ok === true)
    } catch (e) {
      ok('op 分派', false, e.message.split('\n')[0])
    }

    section('E. 工具层（抽取 tools.js 的 execute 体执行）')
    try {
      const src = readFileSync(join(PROFILE, 'lib/redteam/tools.js'), 'utf8')
      const bodyOf = (name) => {
        const i = src.indexOf(`name: '${name}'`)
        if (i < 0) return null
        const j = src.indexOf('async execute(', i)
        let k = src.indexOf('{', j); let d = 0; let end = -1
        for (let p = k; p < src.length; p += 1) {
          if (src[p] === '{') d += 1
          else if (src[p] === '}') { d -= 1; if (d === 0) { end = p; break } }
        }
        return src.slice(k + 1, end)
      }
      const ppMod = await import(P('lib/redteam/proxy-pool.js'))
      const pcMod = await import(P('lib/redteam/precheck.js'))
      const siMod = await import(P('lib/redteam/sysinfo.js'))
      const mcMod = await import(P('lib/redteam/mcp-config.js'))
      const scope = {
        store,
        text: (v) => String(v),
        proxyTracker: new ppMod.BanTracker(),
        ...ppMod, ...pcMod, ...siMod, ...mcMod,
        loadProxyConfig: ppMod.loadProxyConfig,
        proxyStatus: ppMod.proxyStatus,
        switchExit: ppMod.switchExit,
        setAutoRotate: ppMod.setAutoRotate,
        pinExit: ppMod.pinExit,
        unpinExit: ppMod.unpinExit,
        classifyFailure: ppMod.classifyFailure,
        loadPrecheckConfig: pcMod.loadPrecheckConfig,
        precheck: pcMod.precheck,
        recentDecisions: pcMod.recentDecisions,
        sysSampler: siMod.sysSampler,
        buildMcpConfig: mcMod.buildMcpConfig,
        detectPython: mcMod.detectPython,
      }
      /* 过滤掉 default 与非法标识符：new Function 的参数名不能是保留字，
         `...module` 展开会把 `default` 一起带进来，直接语法错误。 */
      const keys = Object.keys(scope).filter((k) => k !== 'default' && /^[A-Za-z_$][\w$]*$/.test(k))
      const run = async (name, args) => {
        const b = bodyOf(name)
        if (!b) throw new Error('找不到 ' + name)
        const fn = new Function(...keys, 'args', b)
        return JSON.parse(await fn(...keys.map((k) => scope[k]), args))
      }
      const t1 = await run('redteam_poc_search', { q: 'ssrf', limit: 3 })
      ok('redteam_poc_search', t1.ok === true && t1.knowledge_base.total === 489, `count=${t1.count}`)
      const t2 = await run('redteam_poc_get', { id: 2 })
      ok('redteam_poc_get', t2.ok === true, `content=${String(t2.content || '').length}`)
      const t3 = await run('redteam_proxy_status', {})
      ok('redteam_proxy_status', t3.ok === true, `mode=${t3.mode}`)
      const t4 = await run('redteam_precheck', { command: 'rm -rf /usr' })
      ok('redteam_precheck 拦强删', t4.decision === 'ask', `rule=${t4.ruleId}`)
      const t5 = await run('redteam_sysinfo', {})
      ok('redteam_sysinfo', t5.ok === true, `cpu=${t5.cpu?.pct}% mem=${t5.mem?.pct}%`)
      const t6 = await run('redteam_mcp_config', {})
      ok('redteam_mcp_config', typeof t6.ok === 'boolean')
    } catch (e) {
      ok('工具层', false, e.message.split('\n')[0])
    }

    section('F. 技能加载')
    try {
      const sk = await import(P('lib/redteam/skill-availability.js'))
      const list = sk.bundledSkillSummaries()
      ok('加载 skill ≥ 100', list.length >= 100, `${list.length} 个`)
      ok('无重名', list.length === new Set(list.map((x) => x.name)).size)
      ok('无空正文', list.every((x) => x.content.trim() !== ''))
    } catch (e) {
      ok('技能加载', false, e.message.split('\n')[0])
    }

    store.close()
  }
}

/* ── G. 2.0 新模块单元行为 ────────────────────────────────────────────── */
if (PROFILE) {
  section('G. 2.0 模块行为')
  const P = (rel) => pathToFileURL(join(PROFILE, rel)).href
  try {
    const pp = await import(P('lib/redteam/proxy-pool.js'))
    ok('封禁: 403 → 立刻切', pp.classifyFailure({ httpCode: 403 }).action === 'switch')
    ok('封禁: reset → 等 2 次', pp.classifyFailure({ text: 'Connection reset by peer' }).action === 'wait')
    ok('封禁: 本地代理挂 → 不切', pp.classifyFailure({ text: '127.0.0.1:17890 refused' }).kind === 'local-proxy-down')
    const tr = new pp.BanTracker({ windowMs: 300000 })
    const blocked = pp.classifyFailure({ text: 'timeout' })
    ok('连续 2 次才切', tr.observe(blocked, 'e1') === false && tr.observe(blocked, 'e1') === true)
    ok('节点池耗尽告警', (() => { const t = new pp.BanTracker(); t.recordSwitch(1); t.recordSwitch(1); return t.recordSwitch(1).exhausted === true })())
    ok('root 默认值兜底', (() => { try { return !!pp.loadProxyConfig() } catch { return false } })())
  } catch (e) { ok('proxy-pool', false, e.message.split('\n')[0]) }

  try {
    const pc = await import(P('lib/redteam/precheck.js'))
    const cfg = pc.loadPrecheckConfig()
    ok('内置规则 5 条', cfg.rules.length >= 5, `${cfg.rules.length} 条`)
    ok('规则命中: 递归强删', pc.precheck({ command: 'rm -rf /usr' }, cfg).ruleId === 'mass-delete')
    ok('规则命中: 口令进命令行', pc.precheck({ command: 'mysql -psecret123' }, cfg).ruleId === 'credential-in-cmdline')
    ok('规则不误伤: 普通命令', pc.precheck({ command: 'nmap -sV 10.0.0.1' }, cfg).decision === 'allow')
  } catch (e) { ok('precheck', false, e.message.split('\n')[0]) }
}

/* ── H. HTTP 桥（可选） ───────────────────────────────────────────────── */
if (HTTP_URL) {
  section('H. HTTP 桥（DSH 运行时）')
  try {
    const res = await fetch(HTTP_URL.replace(/\/$/, '') + '/redteam/api', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ op: 'pocSearch', q: 'ssrf', limit: 3 }),
    })
    const j = await res.json()
    ok('POST /redteam/api 返回 ok', j.ok === true && j.disabled !== true, JSON.stringify(j).slice(0, 80))
  } catch (e) {
    ok('HTTP 桥', false, e.message)
  }
}

/* ── 汇总 ─────────────────────────────────────────────────────────────── */
console.log(`\n\x1b[1m${'─'.repeat(52)}\x1b[0m`)
console.log(`  结果：\x1b[32mPASS ${pass}\x1b[0m / \x1b[31mFAIL ${fail}\x1b[0m`)
if (fail > 0) {
  console.log('\n  失败项：')
  for (const f of failures) console.log('   · ' + f)
}
console.log('')
process.exit(fail > 0 ? 1 : 0)
