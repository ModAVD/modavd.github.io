<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { GAMES, lowest, RESULTS, UNSUPPORTED, type Report, type Setting } from './players'

// 「游戏最低配置」页的查询部分：每个游戏一张卡，最显眼的是最低几核几 GB 能跑，点开按配置列出每一份上报。
// 数据由 scripts/sync_players.mjs 在发布时生成，规则在 players.ts。
const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const t = computed(() => zh.value ? {
  search: '找游戏', loading: '正在读取……', failed: '没读到数据，请刷新重试。',
  empty: '还没有人报过，来当第一个吧。', none: '没有找到这个游戏的上报，你可以在下面报一份。',
  setting: (s: Setting) => `${s.cores} 核 ${s.mem} GB`, or: ' 或 ',
  good: '最低流畅', issues: '更低也能玩，但有问题', issuesOnly: '最低能玩，但有问题', broken: '有人报打不开', unsupported: '目前不支持',
  count: (n: number) => `${n} 份上报`, fps: '帧', unknown: '没写电脑配置',
} : {
  search: 'Find a game', loading: 'Loading…', failed: 'Could not load the reports. Please refresh the page.',
  empty: 'No reports yet. Be the first!', none: 'No reports for this game. You can add one below.',
  setting: (s: Setting) => `${s.cores} ${s.cores === 1 ? 'core' : 'cores'}, ${s.mem} GB`, or: ' or ',
  good: 'Runs well from', issues: 'Playable with problems from', issuesOnly: 'Playable with problems from', broken: 'Reported as not running', unsupported: 'Not supported yet',
  count: (n: number) => `${n} ${n === 1 ? 'report' : 'reports'}`, fps: 'fps', unknown: 'Computer not given',
})

const reports = ref<Report[]>()
const failed = ref(false)
onMounted(async () => {
  try {
    const res = await fetch('/data/players.json', { cache: 'no-cache' })
    if (!res.ok) throw new Error(String(res.status))
    // 旧数据里没有实例配置的不显示
    reports.value = (await res.json()).reports.filter((r: Report) => r.cores && r.mem)
  } catch {
    failed.value = true
  }
})

const games = computed(() => [...new Set((reports.value ?? []).map(r => r.game))].map(name => {
  const known = GAMES.find(g => g.zh === name)
  const list = reports.value!.filter(r => r.game === name)
  const settings = new Map<string, Setting & { list: Report[] }>()
  for (const r of list) {
    const key = `${r.mem}/${r.cores}`
    if (!settings.has(key)) settings.set(key, { cores: r.cores, mem: r.mem, list: [] })
    settings.get(key)!.list.push(r)
  }
  return {
    name, icon: known?.icon, title: known && !zh.value ? known.en : name,
    words: `${name} ${known?.en ?? ''}`.toLowerCase(), count: list.length, low: lowest(list),
    settings: [...settings.values()].sort((a, b) => a.mem - b.mem || a.cores - b.cores),
  }
}).sort((a, b) => b.count - a.count))

const query = ref('')
const wanted = computed(() => query.value.trim().toLowerCase())
const shown = computed(() => games.value.filter(g => g.words.includes(wanted.value)))
// 有人报过、维护者又放出来的，以上报为准，不再列成不支持
const unsupported = computed(() => UNSUPPORTED.filter(g => !games.value.some(x => x.name === g.zh)
  && `${g.zh} ${g.alias} ${g.en}`.toLowerCase().includes(wanted.value)))

const result = (id: string) => RESULTS.find(r => r.id === id)!
const names = (list: Setting[]) => list.map(s => t.value.setting(s)).join(t.value.or)
const machine = (r: Report) => [r.gpu, r.cpu, r.ram && `${r.ram} GB`, r.os].filter(Boolean).join(' · ') || t.value.unknown
</script>

<template>
  <div class="players">
    <p v-if="failed">{{ t.failed }}</p>
    <p v-else-if="!reports">{{ t.loading }}</p>
    <template v-else>
      <input v-model="query" class="search" type="search" :placeholder="t.search" :aria-label="t.search">
      <p v-if="!reports.length && !wanted">{{ t.empty }}</p>
      <p v-else-if="!shown.length && !unsupported.length">{{ t.none }}</p>
      <details v-for="g in shown" :key="g.name" class="card">
        <summary>
          <img v-if="g.icon" :src="`/images/games/${g.icon}.jpg`" alt="" width="48" height="48">
          <span v-else class="letter" aria-hidden="true">{{ g.title.slice(0, 1) }}</span>
          <span class="name"><strong>{{ g.title }}</strong><small>{{ t.count(g.count) }}</small></span>
          <span class="low">
            <template v-if="g.low.good.length"><small>{{ t.good }}</small><strong>{{ names(g.low.good) }}</strong></template>
            <template v-else-if="g.low.issues.length"><small>{{ t.issuesOnly }}</small><strong>{{ names(g.low.issues) }}</strong></template>
            <span v-else class="result broken">{{ t.broken }}</span>
            <small v-if="g.low.good.length && g.low.issues.length">{{ t.issues }}{{ zh ? '：' : ' ' }}{{ names(g.low.issues) }}</small>
          </span>
        </summary>
        <section v-for="s in g.settings" :key="`${s.mem}/${s.cores}`">
          <strong class="setting">{{ t.setting(s) }}</strong>
          <ul>
            <li v-for="(r, i) in s.list" :key="i">
              <span class="result" :class="r.result">{{ zh ? result(r.result).zh : result(r.result).en }}</span>
              <template v-if="r.fps">{{ r.fps }} {{ t.fps }}</template>
              <small>{{ machine(r) }}<template v-if="r.version"> · ModAVD {{ r.version }}</template> · {{ r.date }}</small>
              <small v-if="r.note">{{ r.note }}</small>
            </li>
          </ul>
        </section>
      </details>
      <details v-for="g in unsupported" :key="g.zh" class="card">
        <summary>
          <img v-if="g.icon" :src="`/images/games/${g.icon}.jpg`" alt="" width="48" height="48">
          <span v-else class="letter" aria-hidden="true">{{ (zh ? g.zh : g.en).slice(0, 1) }}</span>
          <span class="name"><strong>{{ zh ? g.zh : g.en }}</strong><small v-if="zh">{{ g.en }}</small></span>
          <span class="low"><span class="result broken">{{ t.unsupported }}</span></span>
        </summary>
        <section>{{ zh ? g.why.zh : g.why.en }}</section>
      </details>
    </template>
  </div>
</template>

<style scoped>
.players { margin: 24px 0; }

.search {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.search:focus-visible,
.card summary:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.players small { display: block; color: var(--vp-c-text-2); font-size: 13px; font-weight: 400; line-height: 1.5; }
.card { margin: 12px 0; border: 1px solid var(--vp-c-divider); border-radius: 12px; }
.card summary { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin: 0; padding: 12px 16px; cursor: pointer; }
.card img, .letter { flex: none; width: 48px; height: 48px; border-radius: 11px; }
.letter { display: grid; place-items: center; background: var(--vp-c-default-soft); font-size: 20px; }
.name { flex: 1 1 140px; }
.low { text-align: right; }
.low strong { display: block; color: var(--vp-c-brand-1); font-size: 18px; line-height: 1.4; }
.card section { padding: 10px 16px; border-top: 1px solid var(--vp-c-divider); }
.card section { font-size: 14px; }
.low .result { margin-right: 0; }
.setting { font-size: 15px; }
.card ul { margin: 0; padding: 0; list-style: none; }
.card li { margin: 6px 0 0; font-size: 14px; overflow-wrap: anywhere; }
.result { display: inline-block; margin-right: 8px; padding: 0 8px; border-radius: 10px; font-size: 13px; }
.result.good { background: var(--vp-c-success-soft); color: var(--vp-c-success-1); }
.result.issues { background: var(--vp-c-warning-soft); color: var(--vp-c-warning-1); }
.result.broken { background: var(--vp-c-danger-soft); color: var(--vp-c-danger-1); }

@media (max-width: 639px) {
  .low { flex-basis: 100%; text-align: left; }
}
</style>
