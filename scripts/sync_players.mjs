// 把飞书表里能公开的上报写成 docs/public/data/players.json，由 deploy.yml 在构建前运行（Node.js 24）。
// 飞书读不到时沿用线上那一份，不让页面变空；两边都读不到就失败，不发布。
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FIELD, publicReports, REVIEW } from '../docs/.vitepress/theme/players.ts'

const API = 'https://open.feishu.cn/open-apis'
const LIVE = 'https://modavd.github.io/data/players.json'
const OUT = new URL('../docs/public/data/players.json', import.meta.url)

// 文本列读出来是 [{ text }]，数字、单选是原值
const plain = v => (Array.isArray(v) ? v.map(x => x?.text ?? x).join('') : v == null ? '' : String(v))

async function json(fetcher, url, options = {}) {
  const res = await fetcher(url, { ...options, signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  // 解析错误的原文会带响应片段，不能进日志
  return res.json().catch(() => { throw new Error('返回的不是 JSON') })
}

async function feishu(fetcher, path, body, token) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', ...(token && { Authorization: `Bearer ${token}` }) }
  const data = await json(fetcher, API + path, { method: 'POST', headers, body: JSON.stringify(body) })
  // 只报错误码：msg 里可能带请求内容
  if (data.code !== 0) throw new Error(`飞书返回错误码 ${data.code}`)
  return data
}

export async function readRows(env, fetcher = fetch) {
  const { tenant_access_token: token } = await feishu(fetcher, '/auth/v3/tenant_access_token/internal',
    { app_id: env.FEISHU_APP_ID, app_secret: env.FEISHU_APP_SECRET })
  const rows = []
  const seen = new Set()
  let page = ''
  do {
    const query = `page_size=500${page && `&page_token=${encodeURIComponent(page)}`}`
    const { data } = await feishu(fetcher, `/bitable/v1/apps/${env.FEISHU_BASE}/tables/${env.FEISHU_TABLE}/records/search?${query}`,
      { field_names: [...Object.values(FIELD), ...Object.values(REVIEW)], automatic_fields: true }, token)
    for (const { fields = {}, created_time } of data.items ?? []) {
      rows.push({
        values: Object.fromEntries(Object.entries(FIELD).map(([key, name]) => [key, plain(fields[name])])),
        approved: fields[REVIEW.approve] === true,
        hidden: fields[REVIEW.hide] === true,
        created: created_time,
      })
    }
    page = data.has_more ? data.page_token : ''
    // 说还有下一页却不给新页码：宁可报错，不把半份当完整的发布，也不空转
    if (data.has_more && (!page || seen.has(page))) throw new Error('飞书分页异常')
    seen.add(page)
  } while (page)
  return rows
}

// 线上那一份 { reports, commit }；还没发布过（404）算空
export async function readLive(fetcher = fetch) {
  const res = await fetcher(`${LIVE}?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) })
  if (res.status === 404) return {}
  if (!res.ok) throw new Error(`读线上数据：HTTP ${res.status}`)
  return res.json()
}

// changed：上报变了，或者线上不是当前提交。后一种是 push 的发布被定时任务挤掉、或者发布失败了，要补发。
export async function sync(env, fetcher = fetch, warn = console.log) {
  let fresh
  if (env.FEISHU_APP_ID && env.FEISHU_APP_SECRET) {
    try {
      fresh = publicReports(await readRows(env, fetcher))
    } catch (e) {
      warn(`::warning::读飞书失败，沿用线上数据：${e.message}`)
    }
  } else {
    warn('::notice::没有配飞书密钥，沿用线上数据')
  }
  let live
  try {
    live = await readLive(fetcher)
  } catch (e) {
    if (!fresh) throw e
    live = {} // 有新数据就照常发布
  }
  const reports = fresh ?? live.reports ?? []
  const changed = JSON.stringify(reports) !== JSON.stringify(live.reports) || live.commit !== env.GITHUB_SHA
  return { reports, changed }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { reports, changed } = await sync(process.env)
  mkdirSync(new URL('.', OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify({ reports, commit: process.env.GITHUB_SHA }))
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`)
  console.log(`${reports.length} 份上报，${changed ? '有变化' : '没有变化'}`)
}
