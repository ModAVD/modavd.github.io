// 「大家在玩什么」的规则，网页（PlayerReports.vue）和同步脚本（scripts/sync_players.mjs）共用。
// 表单谁都能填、链接里的内容也能改，所以能不能上官网只看 publicReports，不看网页有没有拦。

export const FORM_URL = 'https://wcnsi3opmdo5.feishu.cn/share/base/form/shrcnPHyIy8lm9Wd3cwJUNfjFXb'

// 飞书表单的问题名，和表里的列名一字不差；改了列名，预填和同步会一起失效。
export const FIELD = {
  game: '游戏',
  result: '结果',
  fps: '帧率',
  version: 'ModAVD 版本',
  os: '系统',
  cpu: '处理器',
  gpu: '显卡',
  ram: '内存 GB',
  note: '备注',
} as const

// 这两列只在表里，不放进表单，由维护者勾
export const REVIEW = { approve: '公开', hide: '不公开' } as const

export type Key = keyof typeof FIELD
export type Values = Partial<Record<Key, string>>

// 名单里的游戏提交后直接上官网，别的要维护者勾了才上。icon 在 docs/public/images/games/
export const GAMES: { zh: string; en: string; icon?: string }[] = [
  { zh: '明日方舟', en: 'Arknights', icon: 'arknights' },
  { zh: '明日方舟：终末地', en: 'Arknights: Endfield', icon: 'endfield' },
  { zh: '重返未来：1999', en: 'Reverse: 1999', icon: 'reverse1999' },
  { zh: '碧蓝航线', en: 'Azur Lane', icon: 'azurlane' },
  { zh: '崩坏学园2', en: 'Houkai Gakuen 2', icon: 'houkai2' },
  { zh: '崩坏：星穹铁道', en: 'Honkai: Star Rail' },
  { zh: '崩坏3', en: 'Honkai Impact 3rd' },
  { zh: '原神', en: 'Genshin Impact' },
  { zh: '绝区零', en: 'Zenless Zone Zero' },
  { zh: '鸣潮', en: 'Wuthering Waves' },
  { zh: '阴阳师', en: 'Onmyoji' },
  { zh: '蔚蓝档案', en: 'Blue Archive' },
  { zh: '如鸢', en: 'Ruyuan' },
  { zh: '命运-冠位指定', en: 'Fate/Grand Order' },
  { zh: '植物大战僵尸2', en: 'Plants vs. Zombies 2' },
]

export const RESULTS = [
  { id: 'good', zh: '流畅', en: 'Runs well' },
  { id: 'issues', zh: '能玩但有问题', en: 'Playable with problems' },
  { id: 'broken', zh: '打不开', en: 'Does not run' },
] as const
export type ResultId = typeof RESULTS[number]['id']

export interface Report {
  game: string
  result: ResultId
  date: string
  fps?: number
  version?: string
  os?: string
  cpu?: string
  gpu?: string
  ram?: number
  note?: string
}

const GPU_WORDS = new Set(('nvidia geforce rtx gtx gt mx titan quadro ti super laptop gpu mobile max-q with design ada generation '
  + 'amd radeon rx pro wx xt xtx gre vega graphics vii intel arc iris xe plus uhd hd apple max ultra v x xp '
  + 'qualcomm adreno').split(' '))
const CPU_WORDS = new Set(('amd ryzen threadripper athlon epyc pro ai max max+ hx intel core ultra xeon gold silver bronze platinum '
  + 'pentium celeron processor apple gen qualcomm snapdragon x elite plus').split(' '))
const GPU_MODEL = /^[a-z]{0,2}\d{1,5}[a-z]{0,3}$/i
const CPU_MODEL = /^(?:i[3579]-|[ew]\d?-)?[a-z]{0,2}\d{1,5}(?:x3d|[a-z]{0,4}\d?)$/i

const squeeze = (s: string) => s.replace(/\s+/g, ' ').trim()

// 每个词都得是认识的词或型号，才算一个正常的硬件名；认不出来返回空
function hardware(text: string, vendor: RegExp, words: Set<string>, model: RegExp): string {
  const s = squeeze(text.replace(/\((?:R|TM|C)\)|[®™]/gi, ' '))
  if (!s || s.length > 60 || !vendor.test(s)) return ''
  return s.split(' ').every(w => words.has(w.toLowerCase()) || model.test(w)) ? s : ''
}

export function cleanCpu(text: string): string {
  const s = text.replace(/\s+@.*$/, '').replace(/\s+(?:with|w\/)\s+Radeon.*$/i, '')
    .replace(/\s+\d+-Core Processor\s*$/i, '').replace(/\s+CPU\b/i, '')
  return hardware(s, /^(?:\d+th Gen )?(?:AMD|Intel|Apple|Qualcomm|Snapdragon)\b/i, CPU_WORDS, CPU_MODEL)
}

export const cleanGpu = (text: string) =>
  hardware(text, /^(?:NVIDIA|AMD|Radeon|Intel|Apple|Qualcomm)\b/i, GPU_WORDS, GPU_MODEL)

export function cleanOs(text: string): string {
  const win = /Windows (10|11)\b/.exec(text)
  if (win) return squeeze(`Windows ${win[1]} ${/\b2\dH\d\b/.exec(text)?.[0] ?? ''}`)
  const mac = /macOS (\d{1,2}(?:\.\d{1,2}){0,2})/.exec(text)
  if (mac) return `macOS ${mac[1]}`
  return /\bLinux\b/i.test(text) ? 'Linux' : ''
}

export const cleanVersion = (text: string) => /^v?(\d{1,2}\.\d{1,3}\.\d{1,3})(?![\d.])/.exec(text.trim())?.[1] ?? ''

function cleanNumber(text: string, max: number): number | undefined {
  const m = /^(\d{1,4})(?:\.\d+)?$/.exec(text.trim())
  const n = m ? Number(m[1]) : 0
  return n >= 1 && n <= max ? n : undefined
}

export type GpuMaker = 'nvidia' | 'amd' | 'intel' | 'other'
export function gpuMaker(gpu = ''): GpuMaker {
  if (/NVIDIA|GeForce/i.test(gpu)) return 'nvidia'
  if (/AMD|Radeon/i.test(gpu)) return 'amd'
  return /Intel/i.test(gpu) ? 'intel' : 'other'
}

export interface Config { version: string; os: string; cpu: string; gpus: string[]; ram: string; games: string[] }

// 认管理器「复制配置信息」的输出。只取下面这几项，别的行（硬盘、驱动、实例）不带走。
export function parseConfig(text: string): Config {
  const all = (label: string) => text.split(/\r?\n/).filter(l => l.startsWith(`${label}：`)).map(l => l.slice(label.length + 1))
  const bare = (s: string) => squeeze(s.replace(/（.*$/, ''))
  const gpus = all('显卡').map(s => cleanGpu(bare(s))).filter(Boolean)
  // 笔记本双显卡：独显排前面，默认选它
  const rank = (g: string) => (/NVIDIA|Radeon RX|Arc [AB]\d/i.test(g) ? 0 : 1)
  const played = text.split(/\r?\n/).filter(l => /^实例 \d+.*：/.test(l))
    .flatMap(l => l.slice(l.indexOf('：') + 1).split('、')).map(s => squeeze(s.replace(/（.*$/, '').replace(/\s[\d.]+$/, '')))
  return {
    version: cleanVersion(all('ModAVD 整包')[0] ?? ''),
    os: cleanOs(all('系统')[0] ?? ''),
    cpu: cleanCpu(bare(all('CPU')[0] ?? '')),
    gpus: [...new Set(gpus)].sort((a, b) => rank(a) - rank(b)),
    ram: /^(\d+) GB/.exec(all('内存')[0] ?? '')?.[1] ?? '',
    games: GAMES.map(g => g.zh).filter(zh => played.includes(zh)),
  }
}

// 带预填的表单链接。游戏和结果留着给人核对，其余的题藏起来。
export function formLink(values: Values, base = FORM_URL): string {
  const q: string[] = []
  for (const key of Object.keys(FIELD) as Key[]) {
    const name = encodeURIComponent(FIELD[key])
    const value = squeeze(values[key] ?? '')
    if (value) q.push(`prefill_${name}=${encodeURIComponent(value)}`)
    if (key !== 'game' && key !== 'result') q.push(`hide_${name}=1`)
  }
  return `${base}?${q.join('&')}`
}

export interface Row { values: Values; approved: boolean; hidden: boolean; created: number }

// 表里的行 → 能公开的内容。
// 没勾「公开」：名单外的游戏整行不要，认不出的硬件和备注只去掉那一项。勾了「不公开」：整行不要。
export function publicReports(rows: Row[]): Report[] {
  const seen = new Set<string>()
  const out: Report[] = []
  for (const { values, approved, hidden, created } of [...rows].sort((a, b) => b.created - a.created)) {
    const get = (k: Key) => squeeze(values[k] ?? '')
    const raw = (k: Key) => (approved ? get(k).slice(0, 60) : '')
    const game = GAMES.find(g => g.zh === get('game'))?.zh || raw('game')
    const result = RESULTS.find(r => r.zh === get('result'))?.id
    if (hidden || !game || !result) continue
    const report: Report = {
      game,
      result,
      date: new Date(created).toISOString().slice(0, 10),
      fps: cleanNumber(get('fps'), 240),
      version: cleanVersion(get('version')) || undefined,
      os: cleanOs(get('os')) || undefined,
      cpu: cleanCpu(get('cpu')) || raw('cpu') || undefined,
      gpu: cleanGpu(get('gpu')) || raw('gpu') || undefined,
      ram: cleanNumber(get('ram'), 1024),
      note: (approved && get('note').slice(0, 200)) || undefined,
    }
    // 同一台电脑、同一版本、同一个结果反复提交，只算最新的一份
    const same = JSON.stringify([game, result, report.version, report.os, report.cpu, report.gpu, report.ram])
    if (seen.has(same)) continue
    seen.add(same)
    out.push(report)
  }
  return out
}
