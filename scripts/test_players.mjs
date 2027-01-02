// Node.js 24: node --test scripts/test_players.mjs
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { cleanCpu, cleanGpu, cleanOs, formLink, GAMES, lowest, parseConfig, publicReports, UNSUPPORTED } from '../docs/.vitepress/theme/players.ts'
import { sync } from './sync_players.mjs'

const CONFIG = `【ModAVD 试用配置】
ModAVD 整包：0.64.0
管理器：0.64.0
系统：Windows 11 专业版 25H2（26200.7019）
CPU：Intel(R) Core(TM) i7-12700K CPU @ 3.60GHz（12 核 20 线程）
内存：32 GB（现在可用 12 GB）
显卡：Intel(R) UHD Graphics 770（驱动 31.0.101.5186）
显卡：NVIDIA GeForce RTX 4070（驱动 32.0.15.6094，2024-08-14）
模拟器：mas-36，放在 D: 盘（剩余 206 GB，USB SSD）
实例 1，6 GB（新引擎）：com.example.zeta、明日方舟（官服） 2.6.21、崩坏：星穹铁道（官服） 3.5.0
效果（能跑 / 有问题，问题是…）：`

test('认出管理器复制的配置，独显排在核显前面', () => {
  const expected = {
    version: '0.64.0', os: 'Windows 11 25H2', cpu: 'Intel Core i7-12700K', ram: '32',
    gpus: ['NVIDIA GeForce RTX 4070', 'Intel UHD Graphics 770'], instances: [{ mem: '6', games: ['明日方舟', '崩坏：星穹铁道'] }],
  }
  assert.deepEqual(parseConfig(CONFIG), expected)
  assert.deepEqual(parseConfig(CONFIG.replaceAll('\n', '\r\n')), expected)
})

test('不相干的文字什么也认不出', () => {
  assert.deepEqual(parseConfig('你好'), { version: '', os: '', cpu: '', gpus: [], ram: '', instances: [] })
})

test('实例都没开时也认得出内存', () => {
  assert.deepEqual(parseConfig('实例：3 个（实例 1，4 GB（新引擎）；实例 10；实例 2，3 GB）').instances,
    [{ mem: '4', games: [] }, { mem: '3', games: [] }])
})

test('最低配置：流畅的取最低，分不出高低的都留；更低但有问题的另列', () => {
  const r = (cores, mem, result = 'good') => ({ game: 'x', date: '', cores, mem, result })
  assert.deepEqual(lowest([r(4, 4), r(6, 6), r(4, 4), r(2, 6), r(1, 1, 'broken')]),
    { good: [{ cores: 4, mem: 4 }, { cores: 2, mem: 6 }], issues: [] })
  assert.deepEqual(lowest([r(4, 4), r(2, 3, 'issues'), r(6, 4, 'issues')]),
    { good: [{ cores: 4, mem: 4 }], issues: [{ cores: 2, mem: 3 }] })
  assert.deepEqual(lowest([r(6, 6, 'broken')]), { good: [], issues: [] })
})

test('常见硬件名认得出', () => {
  for (const [raw, want] of [
    ['AMD Ryzen 7 7800X3D 8-Core Processor', 'AMD Ryzen 7 7800X3D'],
    ['AMD Ryzen 5 5600G with Radeon Graphics', 'AMD Ryzen 5 5600G'],
    ['12th Gen Intel(R) Core(TM) i5-12400F', '12th Gen Intel Core i5-12400F'],
    ['Intel(R) Core(TM) Ultra 7 155H', 'Intel Core Ultra 7 155H'],
    ['Intel(R) Xeon(R) CPU E5-2680 v4 @ 2.40GHz', 'Intel Xeon E5-2680 v4'],
    ['Intel(R) N100', 'Intel N100'],
    ['Apple M4 Pro', 'Apple M4 Pro'],
    ['AMD Ryzen 9 7945HX3D with Radeon Graphics', 'AMD Ryzen 9 7945HX3D'],
    ['AMD Ryzen AI 9 HX PRO 370 w/ Radeon 890M', 'AMD Ryzen AI 9 HX PRO 370'],
    ['Intel(R) Core(TM) i3-N305', 'Intel Core i3-N305'],
    ['Intel(R) Core(TM) i7 CPU 920 @ 2.67GHz', 'Intel Core i7 920'],
    ['Intel(R) Core(TM) i9-14900KF', 'Intel Core i9-14900KF'],
    ['Intel(R) Xeon(R) w7-2495X', 'Intel Xeon w7-2495X'],
    ['Intel(R) Xeon(R) CPU X5650 @ 2.67GHz', 'Intel Xeon X5650'],
    ['AMD Ryzen Z1 Extreme', 'AMD Ryzen Z1 Extreme'],
    ['AMD Ryzen AI 9 HX 370 w/ Radeon 890M', 'AMD Ryzen AI 9 HX 370'],
    ['AMD Ryzen 7 PRO 5850U with Radeon Graphics', 'AMD Ryzen 7 PRO 5850U'],
    ['AMD Ryzen Threadripper PRO 5995WX 64-Cores', 'AMD Ryzen Threadripper PRO 5995WX'],
    ['AMD FX(tm)-8350 Eight-Core Processor', 'AMD FX-8350'],
    ['Intel(R) Core(TM) i7-1065G7 CPU @ 1.30GHz', 'Intel Core i7-1065G7'],
    ['Intel(R) Core(TM) i7-5960X CPU @ 3.00GHz', 'Intel Core i7-5960X'],
    ['Intel(R) Core(TM) Ultra 9 285K', 'Intel Core Ultra 9 285K'],
    ['Snapdragon(R) X Elite - X1E80100 - Qualcomm(R) Oryon(TM) CPU', 'Snapdragon X Elite'],
  ]) assert.equal(cleanCpu(raw), want, raw)
  for (const raw of ['NVIDIA GeForce RTX 4060 Laptop GPU', 'NVIDIA TITAN V', 'AMD Radeon RX 7900 XTX', 'AMD Radeon 780M Graphics',
    'Intel Arc B580 Graphics', 'NVIDIA GeForce GTX 1060 6GB', 'NVIDIA GeForce RTX 4070 Ti SUPER', 'NVIDIA Tesla P40', 'NVIDIA GeForce 940MX', 'NVIDIA GeForce GTX 965M',
    'AMD Radeon RX 580 2048SP', 'AMD Radeon RX 590 GME', 'AMD Radeon R7 200 Series', 'Radeon RX Vega', 'NVIDIA RTX A2000 12GB',
    'NVIDIA RTX 4000 SFF Ada Generation', 'NVIDIA RTX A2000 Laptop GPU', 'NVIDIA T1000', 'Radeon RX 580 Series', 'AMD Radeon RX 6600M',
    'AMD Radeon RX Vega 56', 'AMD Radeon Pro W6800', 'Intel Iris Xe Graphics', 'Intel HD Graphics 4600', 'Apple M4']) assert.equal(cleanGpu(raw), raw)
  assert.equal(cleanGpu('AMD Radeon(TM) Graphics'), 'AMD Radeon Graphics')
  assert.equal(cleanGpu('Intel(R) Arc(TM) 140V GPU (16GB)'), 'Intel Arc 140V GPU')
  assert.equal(cleanOs('Windows 10 家庭版 22H2（19045.1）'), 'Windows 10 22H2')
})

test('硬件栏塞不进广告、网址和拆开的号码', () => {
  for (const s of ['NVIDIA QQ12345 67890', 'NVIDIA 12345 67890', 'AMD vx138 0013 8000', 'NVIDIA GeForce RTX 4070 12345',
    'AMD Radeon 1380 0138', 'Intel 12345 678 GPU', 'AMD Ryzen 1380 0138', 'Intel N1234 5678', 'AMD Radeon 1075QQ 41GB', 'Intel Core i7-10754QQ1',
    'NVIDIA RTX 1075 TiTiDDMM 41GB', 'Snapdragon '.repeat(9000)]) {
    assert.equal(cleanGpu(s), '', s)
    assert.equal(cleanCpu(s), '', s)
  }
  for (const s of ['NVIDIA 加群 123456', 'NVIDIA example.com', 'NVIDIA <b>RTX</b>', 'RTX 4070', 'NVIDIA buy cheap RTX 4070',
    `NVIDIA ${'RTX '.repeat(30)}`]) assert.equal(cleanGpu(s), '', s)
  assert.equal(cleanCpu('Intel visit example.com'), '')
  assert.equal(cleanOs('快来 example.com'), '')
})

test('表单链接：值会转义，游戏、结果和实例配置不藏', () => {
  const url = new URL(formLink({ game: '重返未来：1999', result: '流畅', gpu: 'A & B=C#D' }, 'https://f.test/x'))
  assert.equal(url.searchParams.get('prefill_游戏'), '重返未来：1999')
  assert.equal(url.searchParams.get('prefill_显卡'), 'A & B=C#D')
  assert.equal(url.searchParams.get('hide_显卡'), '1')
  assert.equal(url.searchParams.get('hide_备注'), '1')
  assert.equal(url.searchParams.has('hide_游戏'), false)
  for (const q of ['结果', '实例核数', '实例内存 GB']) assert.equal(url.searchParams.has(`hide_${q}`), false)
  assert.equal(url.hash, '')
})

const row = (values, more = {}) => ({
  values: { game: '明日方舟', result: '流畅', cores: '4', mem: '4', ...values }, approved: false, hidden: false, created: Date.UTC(2027, 0, 1), ...more,
})

test('没勾公开：名单外的游戏不上，备注和认不出的硬件去掉', () => {
  assert.deepEqual(publicReports([row({ game: '加群领皮肤' })]), [])
  assert.deepEqual(publicReports([row({ result: '随便写的' })]), [])
  const [r] = publicReports([row({ gpu: 'NVIDIA 加群 123', cpu: 'AMD Ryzen 7 7800X3D', note: '广告', fps: '60', ram: '32' })])
  assert.deepEqual(JSON.parse(JSON.stringify(r)),
    { game: '明日方舟', result: 'good', cores: 4, mem: 4, date: '2027-01-01', fps: 60, cpu: 'AMD Ryzen 7 7800X3D', ram: 32 })
})

test('勾了公开就都上，勾了不公开就都不上', () => {
  const values = { game: '新游戏', gpu: 'Moore Threads S80', note: '很流畅' }
  const [r] = publicReports([row(values, { approved: true })])
  assert.deepEqual([r.game, r.gpu, r.note], ['新游戏', 'Moore Threads S80', '很流畅'])
  assert.deepEqual(publicReports([row(values, { approved: true, hidden: true })]), [])
})

test('游戏名单不重名，不支持的游戏不在名单里，没勾公开就不上', () => {
  for (const key of ['zh', 'en']) {
    const names = [...GAMES, ...UNSUPPORTED].map(g => g[key])
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [])
  }
  for (const g of UNSUPPORTED) {
    assert.deepEqual(publicReports([row({ game: g.zh })]), [])
    assert.equal(publicReports([row({ game: g.zh }, { approved: true })]).length, 1)
  }
})

test('游戏图标都在，不重复用', () => {
  const icons = [...GAMES, ...UNSUPPORTED].map(g => g.icon).filter(Boolean)
  assert.equal(new Set(icons).size, icons.length)
  for (const icon of icons) assert.ok(existsSync(new URL(`../docs/public/images/games/${icon}.jpg`, import.meta.url)), icon)
})

test('没有实例配置或超出范围的不上', () => {
  for (const bad of [{ cores: '' }, { mem: '' }, { cores: '0' }, { cores: '7' }, { cores: '2.5' }, { mem: '64' }, { mem: '4 GB 加群' }, { mem: '1e0' }]) {
    assert.deepEqual(publicReports([row(bad)]), [], JSON.stringify(bad))
  }
  assert.equal(publicReports([row({ mem: '1.5' })])[0].mem, 1.5)
})

test('离谱的数字不要，内容一样的重复提交只留最新', () => {
  const [r] = publicReports([row({ fps: '99999', ram: '-1' })])
  assert.deepEqual([r.fps, r.ram], [undefined, undefined])
  const pc = { cpu: 'AMD Ryzen 7 7800X3D', gpu: 'NVIDIA GeForce RTX 4070' }
  const later = { created: Date.UTC(2027, 0, 3) }
  const many = publicReports([row(pc), row(pc, later), row({ ...pc, fps: '30' }), row({ ...pc, version: '0.64.0' })])
  assert.equal(many.length, 3)
  assert.equal(many[0].date, '2027-01-03')
  // 配置不全的不合并；审过的备注不会被后来的挤掉
  assert.equal(publicReports([row({}), row({}), row({ ...pc, gpu: 'Foo' }), row({ ...pc, gpu: 'Bar' })]).length, 4)
  assert.deepEqual(publicReports([row({ ...pc, note: '好' }, { approved: true }), row(pc, later)]).map(r => r.note), [undefined, '好'])
})

test('缺时间的坏行跳过，不影响别的', () => {
  assert.equal(publicReports([row({}), row({}, { created: undefined })]).length, 1)
})

const ENV = { FEISHU_APP_ID: 'id', FEISHU_APP_SECRET: 'top-secret', FEISHU_BASE: 'base', FEISHU_TABLE: 'tbl', GITHUB_SHA: 'new' }
const item = (game, extra = {}) => ({
  created_time: Date.UTC(2027, 0, 1), created_by: { name: 'Guest User 1' },
  fields: { 游戏: [{ text: game, type: 'text' }], 结果: [{ text: '流畅', type: 'text' }], 实例核数: [{ text: '4' }], '实例内存 GB': [{ text: '4' }], ...extra },
})
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })

function fake({ pages = [[item('明日方舟')]], code = 0, live = () => reply({}, 404) } = {}) {
  const calls = []
  const fetcher = async (url, options) => {
    calls.push({ url, options })
    if (url.includes('/auth/')) return reply({ code: 0, tenant_access_token: 'tok' })
    if (url.startsWith('https://modavd.github.io/')) return live()
    const i = Number(new URL(url).searchParams.get('page_token') ?? 0)
    return reply({ code, msg: 'top-secret', data: { items: pages[i], has_more: i + 1 < pages.length, page_token: String(i + 1) } })
  }
  return { fetcher, calls }
}

test('同步：翻完所有页，不带出提交人', async () => {
  const { fetcher, calls } = fake({ pages: [[item('明日方舟')], [item('碧蓝航线'), item('没听过', { 公开: true })]] })
  const { reports, changed } = await sync(ENV, fetcher)
  assert.deepEqual(reports.map(r => r.game).sort(), ['明日方舟', '没听过', '碧蓝航线'].sort())
  assert.equal(changed, true)
  assert.equal(JSON.stringify(reports).includes('Guest'), false)
  assert.equal(calls.filter(c => c.url.includes('/records/search')).length, 2)
})

test('同步：和线上一样就不用重新发布', async () => {
  const first = await sync(ENV, fake().fetcher)
  const live = commit => () => reply({ reports: first.reports, commit })
  assert.equal((await sync(ENV, fake({ live: live('new') }).fetcher)).changed, false)
  // 线上还是旧提交：push 的发布被挤掉或失败了，补发
  assert.equal((await sync(ENV, fake({ live: live('old') }).fetcher)).changed, true)
})

test('同步：飞书出错沿用线上，不打印返回内容；两边都不行就失败', async () => {
  const reports = [{ game: '明日方舟', result: 'good', date: '2027-01-01' }]
  const logs = []
  const ok = await sync(ENV, fake({ code: 99, live: () => reply({ reports, commit: 'new' }) }).fetcher, m => logs.push(m))
  assert.deepEqual(ok, { reports, changed: false })
  assert.match(logs.join(), /错误码 99/)
  assert.doesNotMatch(logs.join(), /top-secret/)
  await assert.rejects(sync(ENV, fake({ code: 99, live: () => reply({}, 500) }).fetcher, () => {}))
})

test('同步：分页异常和非 JSON 都当失败，日志不带原文', async () => {
  const live = () => reply({ reports: [], commit: 'new' })
  for (const body of ['{"code":0,"data":{"items":[],"has_more":true}}', '{"code":0,"data":{"items":[],"has_more":true,"page_token":"1"}}', '\n::error::x']) {
    const logs = []
    const fetcher = async url => url.includes('/auth/') ? reply({ code: 0, tenant_access_token: 'tok' })
      : url.startsWith('https://modavd') ? live() : new Response(body)
    assert.deepEqual(await sync(ENV, fetcher, m => logs.push(m)), { reports: [], changed: false })
    assert.match(logs.join(), /^::warning::读飞书失败/)
    assert.doesNotMatch(logs.join(), /::error/)
  }
})

test('同步：没配密钥不访问飞书', async () => {
  const { fetcher, calls } = fake({ live: () => reply({ reports: [], commit: 'new' }) })
  assert.deepEqual(await sync({ GITHUB_SHA: 'new' }, fetcher, () => {}), { reports: [], changed: false })
  assert.equal(calls.some(c => c.url.includes('feishu')), false)
})
