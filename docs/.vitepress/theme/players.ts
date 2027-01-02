// 「游戏最低配置」页的规则，网页（PlayerReports.vue、PlayerForm.vue）和同步脚本（scripts/sync_players.mjs）共用。
// 表单谁都能填、链接里的内容也能改，所以能不能上官网只看 publicReports，不看网页有没有拦。

export const FORM_URL = 'https://wcnsi3opmdo5.feishu.cn/share/base/form/shrcnPHyIy8lm9Wd3cwJUNfjFXb'

// 飞书表单的问题名，和表里的列名一字不差；改了列名，预填和同步会一起失效。
export const FIELD = {
  game: '游戏',
  result: '结果',
  cores: '实例核数',
  mem: '实例内存 GB',
  fps: '帧率',
  version: 'ModAVD 版本',
  os: '系统',
  cpu: '处理器',
  gpu: '显卡',
  ram: '内存 GB', // 电脑的内存
  note: '备注',
} as const

// 这两列只在表里，不放进表单，由维护者勾
export const REVIEW = { approve: '公开', hide: '不公开' } as const

export type Key = keyof typeof FIELD
export type Values = Partial<Record<Key, string>>

// 名单里的游戏提交后直接上官网，别的要维护者勾了才上。在名单里只表示能选，不表示测过。
// 中文名要和管理器「复制配置信息」里的一样，粘贴时才认得出。
// icon 在 docs/public/images/games/，192×192 的 JPG，用应用商店里的图标；没有就显示名字的第一个字。
export interface Game { zh: string; en: string; icon?: string }
export const GAME_GROUPS: { zh: string; en: string; games: Game[] }[] = [
  {
    zh: '二次元', en: 'Anime and gacha', games: [
      { zh: '明日方舟', en: 'Arknights', icon: 'arknights' },
      { zh: '明日方舟：终末地', en: 'Arknights: Endfield', icon: 'endfield' },
      { zh: '重返未来：1999', en: 'Reverse: 1999', icon: 'reverse1999' },
      { zh: '碧蓝航线', en: 'Azur Lane', icon: 'azurlane' },
      { zh: '蔚蓝档案', en: 'Blue Archive', icon: 'bluearchive' },
      { zh: '原神', en: 'Genshin Impact', icon: 'genshin' },
      { zh: '崩坏：星穹铁道', en: 'Honkai: Star Rail', icon: 'starrail' },
      { zh: '绝区零', en: 'Zenless Zone Zero', icon: 'zenless' },
      { zh: '崩坏3', en: 'Honkai Impact 3rd', icon: 'honkai3' },
      { zh: '崩坏学园2', en: 'Houkai Gakuen 2', icon: 'houkai2' },
      { zh: '鸣潮', en: 'Wuthering Waves', icon: 'wutheringwaves' },
      { zh: '战双帕弥什', en: 'Punishing: Gray Raven', icon: 'punishing' },
      { zh: '异环', en: 'Neverness to Everness', icon: 'nte' },
      { zh: '幻塔', en: 'Tower of Fantasy', icon: 'toweroffantasy' },
      { zh: '阴阳师', en: 'Onmyoji', icon: 'onmyoji' },
      { zh: '如鸢', en: 'Ruyuan', icon: 'ruyuan' },
      { zh: '命运-冠位指定', en: 'Fate/Grand Order', icon: 'fgo' },
      { zh: '公主连结Re:Dive', en: 'Princess Connect! Re:Dive', icon: 'priconne' },
      { zh: '赛马娘', en: 'Umamusume: Pretty Derby', icon: 'umamusume' },
      { zh: '胜利女神：妮姬', en: 'GODDESS OF VICTORY: NIKKE', icon: 'nikke' },
      { zh: '少女前线', en: "Girls' Frontline", icon: 'girlsfrontline' },
      { zh: '少女前线2：追放', en: "Girls' Frontline 2: Exilium", icon: 'girlsfrontline2' },
      { zh: '无期迷途', en: 'Path to Nowhere', icon: 'pathtonowhere' },
      { zh: '尘白禁区', en: 'Snowbreak: Containment Zone', icon: 'snowbreak' },
      { zh: '深空之眼', en: 'Aether Gazer', icon: 'aethergazer' },
      { zh: '恋与深空', en: 'Love and Deepspace', icon: 'deepspace' },
      { zh: '未定事件簿', en: 'Tears of Themis', icon: 'tearsofthemis' },
      { zh: '世界计划', en: 'Project SEKAI', icon: 'projectsekai' },
      { zh: '学园偶像大师', en: 'Gakuen Idolmaster', icon: 'gakumas' },
    ],
  },
  {
    zh: '射击、动作和对战', en: 'Shooters, action and versus', games: [
      { zh: '王者荣耀', en: 'Honor of Kings', icon: 'honorofkings' },
      { zh: '和平精英', en: 'Peacekeeper Elite', icon: 'peacekeeper' },
      { zh: 'PUBG Mobile', en: 'PUBG Mobile', icon: 'pubgmobile' },
      { zh: '三角洲行动', en: 'Delta Force', icon: 'deltaforce' },
      { zh: '使命召唤手游', en: 'Call of Duty: Mobile', icon: 'codmobile' },
      { zh: '穿越火线：枪战王者', en: 'CrossFire: Legends', icon: 'crossfire' },
      { zh: '暗区突围', en: 'Arena Breakout', icon: 'arenabreakout' },
      { zh: '英雄联盟手游', en: 'League of Legends: Wild Rift', icon: 'wildrift' },
      { zh: '火影忍者', en: 'Naruto Mobile', icon: 'naruto' },
      { zh: '永劫无间手游', en: 'Naraka: Bladepoint Mobile', icon: 'naraka' },
      { zh: '第五人格', en: 'Identity V', icon: 'identityv' },
      { zh: '荒野乱斗', en: 'Brawl Stars', icon: 'brawlstars' },
      { zh: '宝可梦大集结', en: 'Pokémon UNITE', icon: 'pokemonunite' },
    ],
  },
  {
    zh: '策略、卡牌和塔防', en: 'Strategy, cards and tower defense', games: [
      { zh: '植物大战僵尸2', en: 'Plants vs. Zombies 2', icon: 'pvz2' },
      { zh: '金铲铲之战', en: 'Golden Spatula', icon: 'goldenspatula' },
      { zh: '部落冲突', en: 'Clash of Clans', icon: 'clashofclans' },
      { zh: '皇室战争', en: 'Clash Royale', icon: 'clashroyale' },
      { zh: '率土之滨', en: 'Infinite Borders', icon: 'infiniteborders' },
      { zh: '三国志·战略版', en: 'Three Kingdoms Tactics', icon: 'sanzhan' },
      { zh: '三国杀', en: 'Legends of the Three Kingdoms', icon: 'sanguosha' },
      { zh: '炉石传说', en: 'Hearthstone', icon: 'hearthstone' },
      { zh: '魔灵召唤', en: 'Summoners War', icon: 'summonerswar' },
    ],
  },
  {
    zh: '角色扮演、休闲和模拟', en: 'RPG, casual and simulation', games: [
      { zh: '燕云十六声', en: 'Where Winds Meet', icon: 'wherewindsmeet' },
      { zh: '逆水寒手游', en: 'Justice Mobile', icon: 'justice' },
      { zh: '梦幻西游', en: 'Fantasy Westward Journey', icon: 'fantasywestward' },
      { zh: '我的世界', en: 'Minecraft', icon: 'minecraft' },
      { zh: '光·遇', en: 'Sky: Children of the Light', icon: 'sky' },
      { zh: '蛋仔派对', en: 'Eggy Party', icon: 'eggyparty' },
      { zh: '开心消消乐', en: 'Anipop', icon: 'anipop' },
      { zh: 'World of Airports', en: 'World of Airports', icon: 'worldofairports' },
    ],
  },
]
export const GAMES = GAME_GROUPS.flatMap(g => g.games)

// 维护者测过、确定玩不了的游戏。只放有实测依据的，以后能玩了就挪到上面的名单里。
// 表单里选不了；有人用「其他游戏」报上来，和名单外的游戏一样要维护者勾了才上。
export const UNSUPPORTED: (Game & { alias: string; why: { zh: string; en: string } })[] = [
  {
    zh: '边狱巴士', en: 'Limbus Company', alias: '边狱公司', icon: 'limbus',
    why: {
      zh: '打开就退出：游戏自带的防篡改程序（AppSealing）会把 ModAVD 当成 root 过的手机。Google 官方的安卓模拟器也一样。维护者 2026 年 12 月实测。',
      en: 'Closes right after launch: its anti-tamper software (AppSealing) treats ModAVD as a rooted phone. Google\'s own Android Emulator has the same problem. Tested by the maintainer in December 2026.',
    },
  },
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
  cores: number
  mem: number
  date: string
  fps?: number
  version?: string
  os?: string
  cpu?: string
  gpu?: string
  ram?: number
  note?: string
}

// 硬件名按产品线逐类写死型号的样子，对不上就算认不出。
// 不要放宽成「几个字母加数字」：表单谁都能填，群号、手机号拆开就能混进来。
const VRAM = '(?: (?:[1-468]|10|11|12|16|20|24|32|48) ?GB)?'
const INTEL = '(?:K|KF|KS|F|T|S|H|HK|HF|HX|HQ|U|P|Y|X|XE|V|G[1-7]|HL|M|MQ)?' // 酷睿的后缀
const AMD = '(?:X3D2?|HX3D|X|XT|G|GE|GT|F|E|U|H|HS|HX|WX)?' // 锐龙的后缀
const shape = (...parts: string[]) => new RegExp(`^(?:${parts.join('')})$`, 'i')
const GPUS = [
  shape('NVIDIA (?:GeForce )?(?:RTX|GTX|GT|MX) ?\\d{3,4}M?(?: ?(?:Ti|SUPER|D)){0,2}', VRAM, '(?: (?:Laptop GPU|Mobile|with Max-Q Design))?'),
  shape('NVIDIA GeForce [89]\\d0MX?'),
  shape('NVIDIA (?:GeForce )?(?:GTX )?TITAN(?: (?:V|X|Xp|Z|RTX|Black))?'),
  shape('NVIDIA (?:Quadro |Tesla )?(?:RTX A?|GV|GP|[AKMPTV])\\d{2,4}(?: SFF)?(?: Ada Generation)?', VRAM, '(?: Laptop GPU)?'),
  shape('(?:AMD )?Radeon(?: Pro)?(?: RX)?(?: Vega)? W?\\d{1,4}(?:M|S|XT)?(?: (?:XT|XTX|GRE|GME|2048SP))?', VRAM, '(?: Series)?(?: Graphics)?'),
  shape('(?:AMD )?Radeon R[579](?: [MW]?\\d{3}X?)?(?: Series| Graphics)?'),
  shape('(?:AMD )?Radeon(?: VII|(?: RX)? Vega)?(?: Graphics)?'),
  shape('Intel (?:U?HD|Iris(?: Xe| Plus| Pro)?)(?: Graphics)?(?: P?\\d{3,4})?'),
  shape('Intel(?: Arc)?(?: Pro)?(?: [AB]?\\d{2,3}[MTV]?)? (?:Graphics|GPU)'),
  shape('Intel Arc(?: Pro)? [AB]\\d{2,3}M?'),
  shape('Apple M\\d(?: (?:Pro|Max|Ultra))?'),
  shape('Qualcomm Adreno(?: X\\d-\\d{2})?(?: GPU)?'),
]
const CPUS = [
  shape('AMD Ryzen (?:AI )?(?:Max\\+? )?(?:Threadripper )?(?:[3579] )?(?:PRO )?(?:HX )?(?:PRO )?\\d{3,4}', AMD),
  shape('AMD Ryzen Z\\d(?: Extreme)?'),
  shape('AMD (?:FX-\\d{4}|EPYC \\d{4}[FPX]?|Athlon (?:Gold |Silver )?\\d{3,4}(?:G|GE|U)?)'),
  shape('(?:\\d\\dth Gen )?Intel Core (?:i[3579]-(?:\\d{3,5}|N\\d{3})', INTEL, '|i[3579] \\d{3}|(?:Ultra )?X?[3579] \\d{3}', INTEL, '(?: Plus)?)'),
  shape('Intel Xeon (?:(?:Gold|Silver|Bronze|Platinum) \\d{4}[A-Z]?|E[357]?-\\d{4}[GLMPW]?(?: v\\d)?|w[3579]?-\\d{4}X?|[EXLW]\\d{4})'),
  shape('Intel (?:(?:Pentium|Celeron)(?: Gold| Silver)? |Processor )?[GJNU]?\\d{3,4}[TUY]?'),
  shape('Apple M\\d(?: (?:Pro|Max|Ultra))?'),
  shape('Snapdragon X(?: (?:Elite|Plus))?'),
]

const squeeze = (s: string) => s.replace(/\s+/g, ' ').trim()

function hardware(text: string, shapes: RegExp[]): string {
  const s = squeeze(text.replace(/\((?:R|TM|C)\)|[®™]/gi, ' ').replace(/ -(?=\d)/g, '-'))
  return s.length <= 60 && shapes.some(r => r.test(s)) ? s : ''
}

export function cleanCpu(text: string): string {
  const s = text.slice(0, 200).replace(/\s+@.*$/, '').replace(/\s+(?:with|w\/)\s+Radeon.*$/i, '').replace(/(Snapdragon.*?)\s+-\s.*$/i, '$1')
    .replace(/\s+(?:\d+|Dual|Quad|Six|Eight|Twelve|Sixteen)-Cores?(?: Processor)?\s*$/i, '').replace(/\s+CPU\b/i, '')
  return hardware(s, CPUS)
}

export const cleanGpu = (text: string) => hardware(text.slice(0, 200).replace(/\(\d{1,2} ?GB\)/i, ''), GPUS)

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

// 实例能给的范围，和管理器一致（ModAVDManager 的 NextMinCPU、NextMaxMemoryMB 等），那边改了这里跟着改
export const CORES = [1, 2, 3, 4, 5, 6]
export const MEMORY = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6]

function cleanSetting(text: string, max: number, shape: RegExp): number | undefined {
  const n = shape.test(text.trim()) ? Number(text) : 0
  return n >= 1 && n <= max ? n : undefined
}

export interface Setting { cores: number; mem: number }
const fits = (a: Setting, b: Setting) => a.cores <= b.cores && a.mem <= b.mem

// 一组配置里最低的几个：没有别的配置核数和内存都不比它高。2 核 4 GB 和 4 核 3 GB 分不出高低，都留下。
function lowestOf(list: Setting[]): Setting[] {
  const all = [...new Map(list.map(({ cores, mem }) => [`${cores}/${mem}`, { cores, mem }])).values()]
  return all.filter(a => !all.some(b => b !== a && fits(b, a))).sort((a, b) => a.mem - b.mem)
}

// 一个游戏最低要几核几 GB：good 是有人报流畅的，issues 是比它们更低、能玩但有问题的
export function lowest(reports: Report[]): { good: Setting[]; issues: Setting[] } {
  const good = lowestOf(reports.filter(r => r.result === 'good'))
  const issues = lowestOf(reports.filter(r => r.result === 'issues')).filter(a => !good.some(b => fits(b, a)))
  return { good, issues }
}

export interface Config {
  version: string; os: string; cpu: string; gpus: string[]; ram: string
  instances: { mem: string; games: string[] }[]
}

// 认管理器「复制配置信息」的输出。只取下面这几项，别的行（硬盘、驱动）不带走。里面没有核数，要自己选。
export function parseConfig(text: string): Config {
  const lines = text.split(/\r?\n/)
  const all = (label: string) => lines.filter(l => l.startsWith(`${label}：`)).map(l => l.slice(label.length + 1))
  const bare = (s: string) => squeeze(s.replace(/（.*$/, ''))
  const gpus = all('显卡').map(s => cleanGpu(bare(s))).filter(Boolean)
  // 笔记本双显卡：独显排前面，默认选它
  const rank = (g: string) => (/NVIDIA|Radeon RX|Arc [AB]\d/i.test(g) ? 0 : 1)
  const known = (s: string) => {
    const names = s.split('、').map(x => squeeze(x.replace(/（.*$/, '').replace(/\s[\d.]+$/, '')))
    return GAMES.map(g => g.zh).filter(zh => names.includes(zh))
  }
  // 开着的每台一行「实例 1，6 GB（新引擎）：游戏、游戏」；都没开时是一行「实例：2 个（实例 1，4 GB；实例 2，3 GB）」
  const instances = lines.filter(l => /^实例 \d+.*：/.test(l))
    .map(l => ({ mem: /^实例 \d+，(\d+) GB/.exec(l)?.[1] ?? '', games: known(l.slice(l.indexOf('：') + 1)) }))
  if (!instances.length) {
    for (const m of (all('实例')[0] ?? '').matchAll(/实例 \d+，(\d+) GB/g)) instances.push({ mem: m[1], games: [] })
  }
  return {
    version: cleanVersion(all('ModAVD 整包')[0] ?? ''),
    os: cleanOs(all('系统')[0] ?? ''),
    cpu: cleanCpu(bare(all('CPU')[0] ?? '')),
    gpus: [...new Set(gpus)].sort((a, b) => rank(a) - rank(b)),
    ram: /^(\d+) GB/.exec(all('内存')[0] ?? '')?.[1] ?? '',
    instances,
  }
}

// 带预填的表单链接。游戏、结果和实例配置留着给人核对，其余的题藏起来。
export function formLink(values: Values, base = FORM_URL): string {
  const q: string[] = []
  for (const key of Object.keys(FIELD) as Key[]) {
    const name = encodeURIComponent(FIELD[key])
    const value = squeeze(values[key] ?? '')
    if (value) q.push(`prefill_${name}=${encodeURIComponent(value)}`)
    if (!['game', 'result', 'cores', 'mem'].includes(key)) q.push(`hide_${name}=1`)
  }
  return `${base}?${q.join('&')}`
}

export interface Row { values: Values; approved: boolean; hidden: boolean; created: number }

// 表里的行 → 能公开的内容。
// 实例核数和内存必须有：这一页就是查它的。没勾「公开」：名单外的游戏整行不要，认不出的硬件和备注只去掉那一项。勾了「不公开」：整行不要。
export function publicReports(rows: Row[]): Report[] {
  const seen = new Set<string>()
  const out: Report[] = []
  for (const { values, approved, hidden, created } of rows.filter(r => r.created > 0).sort((a, b) => b.created - a.created)) {
    const get = (k: Key) => squeeze(values[k] ?? '')
    const raw = (k: Key) => (approved ? get(k).slice(0, 60) : '')
    const game = GAMES.find(g => g.zh === get('game'))?.zh || raw('game')
    const result = RESULTS.find(r => r.zh === get('result'))?.id
    const cores = cleanSetting(get('cores'), Math.max(...CORES), /^\d{1,2}$/)
    const mem = cleanSetting(get('mem'), Math.max(...MEMORY), /^\d{1,2}(?:\.\d{1,3})?$/)
    if (hidden || !game || !result || !cores || !mem) continue
    const report: Report = {
      game,
      result,
      cores,
      mem,
      date: new Date(created).toISOString().slice(0, 10),
      fps: cleanNumber(get('fps'), 240),
      version: cleanVersion(get('version')) || undefined,
      os: cleanOs(get('os')) || undefined,
      cpu: cleanCpu(get('cpu')) || raw('cpu') || undefined,
      gpu: cleanGpu(get('gpu')) || raw('gpu') || undefined,
      ram: cleanNumber(get('ram'), 1024),
      note: (approved && get('note').slice(0, 200)) || undefined,
    }
    // 内容完全一样的重复提交只算最新的一份。配置不全的认不出是不是同一台，都算；勾过「公开」的不会被挤掉
    if (!approved && report.cpu && report.gpu) {
      const same = JSON.stringify([game, result, cores, mem, report.fps, report.version, report.os, report.cpu, report.gpu, report.ram])
      if (seen.has(same)) continue
      seen.add(same)
    }
    out.push(report)
  }
  return out
}
