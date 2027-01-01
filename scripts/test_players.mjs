// Node.js 24: node --test scripts/test_players.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanCpu, cleanGpu, cleanOs, formLink, gpuMaker, parseConfig, publicReports } from '../docs/.vitepress/theme/players.ts'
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
    gpus: ['NVIDIA GeForce RTX 4070', 'Intel UHD Graphics 770'], games: ['明日方舟', '崩坏：星穹铁道'],
  }
  assert.deepEqual(parseConfig(CONFIG), expected)
  assert.deepEqual(parseConfig(CONFIG.replaceAll('\n', '\r\n')), expected)
})

test('不相干的文字什么也认不出', () => {
  assert.deepEqual(parseConfig('你好'), { version: '', os: '', cpu: '', gpus: [], ram: '', games: [] })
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
  ]) assert.equal(cleanCpu(raw), want, raw)
  for (const raw of ['NVIDIA GeForce RTX 4060 Laptop GPU', 'NVIDIA TITAN V', 'AMD Radeon RX 7900 XTX', 'AMD Radeon 780M Graphics',
    'Intel Arc B580 Graphics', 'NVIDIA GeForce GTX 1060 6GB']) assert.equal(cleanGpu(raw), raw)
  assert.equal(cleanGpu('AMD Radeon(TM) Graphics'), 'AMD Radeon Graphics')
  assert.equal(cleanOs('Windows 10 家庭版 22H2（19045.1）'), 'Windows 10 22H2')
  assert.deepEqual(['NVIDIA TITAN V', 'AMD Radeon 780M', 'Intel Arc B580', 'Apple M4', undefined].map(g => gpuMaker(g)),
    ['nvidia', 'amd', 'intel', 'other', 'other'])
})

test('硬件栏塞不进广告和网址', () => {
  for (const s of ['NVIDIA 加群 123456', 'NVIDIA example.com', 'NVIDIA <b>RTX</b>', 'RTX 4070', 'NVIDIA buy cheap RTX 4070',
    `NVIDIA ${'RTX '.repeat(30)}`]) assert.equal(cleanGpu(s), '', s)
  assert.equal(cleanCpu('Intel visit example.com'), '')
  assert.equal(cleanOs('快来 example.com'), '')
})

test('表单链接：值会转义，游戏和结果不藏', () => {
  const url = new URL(formLink({ game: '重返未来：1999', result: '流畅', gpu: 'A & B=C#D' }, 'https://f.test/x'))
  assert.equal(url.searchParams.get('prefill_游戏'), '重返未来：1999')
  assert.equal(url.searchParams.get('prefill_显卡'), 'A & B=C#D')
  assert.equal(url.searchParams.get('hide_显卡'), '1')
  assert.equal(url.searchParams.get('hide_备注'), '1')
  assert.equal(url.searchParams.has('hide_游戏'), false)
  assert.equal(url.searchParams.has('hide_结果'), false)
  assert.equal(url.hash, '')
})

const row = (values, more = {}) => ({
  values: { game: '明日方舟', result: '流畅', ...values }, approved: false, hidden: false, created: Date.UTC(2027, 0, 1), ...more,
})

test('没勾公开：名单外的游戏不上，备注和认不出的硬件去掉', () => {
  assert.deepEqual(publicReports([row({ game: '加群领皮肤' })]), [])
  assert.deepEqual(publicReports([row({ result: '随便写的' })]), [])
  const [r] = publicReports([row({ gpu: 'NVIDIA 加群 123', cpu: 'AMD Ryzen 7 7800X3D', note: '广告', fps: '60', ram: '32' })])
  assert.deepEqual(JSON.parse(JSON.stringify(r)),
    { game: '明日方舟', result: 'good', date: '2027-01-01', fps: 60, cpu: 'AMD Ryzen 7 7800X3D', ram: 32 })
})

test('勾了公开就都上，勾了不公开就都不上', () => {
  const values = { game: '新游戏', gpu: 'Moore Threads S80', note: '很流畅' }
  const [r] = publicReports([row(values, { approved: true })])
  assert.deepEqual([r.game, r.gpu, r.note], ['新游戏', 'Moore Threads S80', '很流畅'])
  assert.deepEqual(publicReports([row(values, { approved: true, hidden: true })]), [])
})

test('离谱的数字不要，重复提交只留最新', () => {
  const [r] = publicReports([row({ fps: '99999', ram: '-1' })])
  assert.deepEqual([r.fps, r.ram], [undefined, undefined])
  const many = publicReports([row({}), row({ fps: '30' }, { created: Date.UTC(2027, 0, 3) }), row({ version: '0.64.0' })])
  assert.equal(many.length, 2)
  assert.deepEqual([many[0].date, many[0].fps], ['2027-01-03', 30])
})

const ENV = { FEISHU_APP_ID: 'id', FEISHU_APP_SECRET: 'top-secret', FEISHU_BASE: 'base', FEISHU_TABLE: 'tbl' }
const item = (game, extra = {}) => ({
  created_time: Date.UTC(2027, 0, 1), created_by: { name: 'Guest User 1' },
  fields: { 游戏: [{ text: game, type: 'text' }], 结果: [{ text: '流畅', type: 'text' }], ...extra },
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
  const live = () => reply({ reports: first.reports })
  assert.equal((await sync(ENV, fake({ live }).fetcher)).changed, false)
})

test('同步：飞书出错沿用线上，不打印返回内容；两边都不行就失败', async () => {
  const reports = [{ game: '明日方舟', result: 'good', date: '2027-01-01' }]
  const logs = []
  const ok = await sync(ENV, fake({ code: 99, live: () => reply({ reports }) }).fetcher, m => logs.push(m))
  assert.deepEqual(ok, { reports, changed: false })
  assert.match(logs.join(), /错误码 99/)
  assert.doesNotMatch(logs.join(), /top-secret/)
  await assert.rejects(sync(ENV, fake({ code: 99, live: () => reply({}, 500) }).fetcher, () => {}))
})

test('同步：没配密钥不访问飞书', async () => {
  const { fetcher, calls } = fake()
  assert.deepEqual(await sync({}, fetcher, () => {}), { reports: [], changed: false })
  assert.equal(calls.some(c => c.url.includes('feishu')), false)
})
