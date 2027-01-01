<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { FORM_URL, formLink, GAMES, gpuMaker, parseConfig, RESULTS, type GpuMaker, type Report } from './players'

// 「大家在玩什么」页：上面填一份，下面看大家报的。规则在 players.ts，数据由 scripts/sync_players.mjs 在发布时生成。
const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const t = computed(() => zh.value ? {
  paste: '粘贴配置信息', pasteHint: '在管理器「问题反馈」里点「复制配置信息」，粘到这里。没有也可以在下面手填。',
  noMatch: '没认出配置，请检查是不是完整粘贴，或者在下面手填。',
  game: '游戏', choose: '请选择', other: '其他游戏', otherName: '游戏名字', result: '玩起来怎么样', fps: '帧率（选填）',
  version: 'ModAVD 版本', os: '系统', cpu: '处理器', gpu: '显卡', ram: '内存（GB）', note: '备注（选填）',
  submit: '去提交', need: '先选游戏和结果', range: '帧率填 1–240，内存填 1–1024',
  after: '会打开飞书表单，内容已经填好，点「匿名提交」就行，不用登录。',
  closed: '表单还没开放。',
  all: '全部显卡', otherGpu: '其他显卡', loading: '正在读取……', failed: '没读到数据，请刷新重试。',
  empty: '还没有人报过，来当第一个吧。', none: '没有用这类显卡的上报。',
  count: (n: number, ok: number) => `${n} 份上报，${ok} 份能玩`,
  fpsUnit: '帧', unknown: '没写显卡',
} : {
  paste: 'Paste your configuration info', pasteHint: 'Click Copy configuration info under Problem reports in the manager and paste it here, or fill in the fields below.',
  noMatch: 'No configuration found. Check that you pasted all of it, or fill in the fields below.',
  game: 'Game', choose: 'Choose', other: 'Another game', otherName: 'Name of the game', result: 'How does it run?', fps: 'Frame rate (optional)',
  version: 'ModAVD version', os: 'System', cpu: 'CPU', gpu: 'GPU', ram: 'RAM (GB)', note: 'Notes (optional)',
  submit: 'Continue to submit', need: 'Choose a game and a result first', range: 'Frame rate must be 1–240 and RAM 1–1024',
  after: 'This opens a Feishu form (in Chinese) that is already filled in. Click 匿名提交 (Submit anonymously). No sign-in needed.',
  closed: 'The form is not open yet.',
  all: 'All GPUs', otherGpu: 'Other GPUs', loading: 'Loading…', failed: 'Could not load the reports. Please refresh the page.',
  empty: 'No reports yet. Be the first!', none: 'No reports with this kind of GPU.',
  count: (n: number, ok: number) => `${n} ${n === 1 ? 'report' : 'reports'}, ${ok} playable`,
  fpsUnit: 'fps', unknown: 'GPU not given',
})

const OTHER = '*'
const config = ref('')
const gpus = ref<string[]>([])
const recognized = ref(true)
const form = reactive({ game: '', otherGame: '', result: '', fps: '', version: '', os: '', cpu: '', gpu: '', ram: '', note: '' })

watch(config, text => {
  const c = parseConfig(text)
  gpus.value = c.gpus
  recognized.value = !text.trim() || !!(c.os || c.cpu || c.gpus.length)
  if (!recognized.value || !text.trim()) return
  Object.assign(form, { version: c.version, os: c.os, cpu: c.cpu, gpu: c.gpus[0] ?? '', ram: c.ram })
  if (!form.game && c.games.length === 1) form.game = c.games[0]
})

const game = computed(() => form.game === OTHER ? form.otherGame.trim() : form.game)
const within = (v: string | number, max: number) => v === '' || (Number(v) >= 1 && Number(v) <= max)
const inRange = computed(() => within(form.fps, 240) && within(form.ram, 1024))
const ready = computed(() => !!FORM_URL && !!game.value && !!form.result && inRange.value)
// 数字框会把值变成 number
const href = computed(() => formLink({ ...form, game: game.value, fps: String(form.fps), ram: String(form.ram) }))

const reports = ref<Report[]>()
const failed = ref(false)
onMounted(async () => {
  try {
    const res = await fetch('/data/players.json', { cache: 'no-cache' })
    if (!res.ok) throw new Error(String(res.status))
    reports.value = (await res.json()).reports
  } catch {
    failed.value = true
  }
})

const maker = ref<GpuMaker | ''>('')
const makers = computed(() => [
  ['', t.value.all], ['nvidia', 'NVIDIA'], ['amd', 'AMD'], ['intel', 'Intel'], ['other', t.value.otherGpu],
] as [GpuMaker | '', string][])

const cards = computed(() => {
  const groups = new Map<string, Report[]>()
  for (const r of reports.value ?? []) {
    if (maker.value && gpuMaker(r.gpu) !== maker.value) continue
    groups.set(r.game, [...groups.get(r.game) ?? [], r])
  }
  return [...groups].map(([name, list]) => {
    const known = GAMES.find(g => g.zh === name)
    return {
      name, list, icon: known?.icon,
      title: known && !zh.value ? known.en : name,
      ok: list.filter(r => r.result !== 'broken').length,
    }
  }).sort((a, b) => b.list.length - a.list.length)
})

const resultText = (id: string) => {
  const r = RESULTS.find(x => x.id === id)
  return r && (zh.value ? r.zh : r.en)
}
const machine = (r: Report) => [r.cpu, r.ram && `${r.ram} GB`, r.os, r.version && `ModAVD ${r.version}`].filter(Boolean).join(' · ')
</script>

<template>
  <div class="players">
    <form class="report" @submit.prevent>
      <label class="wide">
        <span>{{ t.paste }}</span>
        <textarea v-model="config" rows="4" :placeholder="t.pasteHint" />
        <small v-if="!recognized" class="bad" role="alert">{{ t.noMatch }}</small>
      </label>
      <label>
        <span>{{ t.game }}</span>
        <select v-model="form.game">
          <option value="" disabled>{{ t.choose }}</option>
          <option v-for="g in GAMES" :key="g.zh" :value="g.zh">{{ zh ? g.zh : g.en }}</option>
          <option :value="OTHER">{{ t.other }}</option>
        </select>
      </label>
      <label v-if="form.game === OTHER">
        <span>{{ t.otherName }}</span>
        <input v-model="form.otherGame" maxlength="60">
      </label>
      <label>
        <span>{{ t.result }}</span>
        <select v-model="form.result">
          <option value="" disabled>{{ t.choose }}</option>
          <option v-for="r in RESULTS" :key="r.id" :value="r.zh">{{ zh ? r.zh : r.en }}</option>
        </select>
      </label>
      <label><span>{{ t.fps }}</span><input v-model="form.fps" type="number" min="1" max="240"></label>
      <label>
        <span>{{ t.gpu }}</span>
        <select v-if="gpus.length > 1" v-model="form.gpu"><option v-for="g in gpus" :key="g">{{ g }}</option></select>
        <input v-else v-model="form.gpu" maxlength="60" placeholder="NVIDIA GeForce RTX 4070">
      </label>
      <label><span>{{ t.cpu }}</span><input v-model="form.cpu" maxlength="60" placeholder="AMD Ryzen 7 7800X3D"></label>
      <label><span>{{ t.ram }}</span><input v-model="form.ram" type="number" min="1" max="1024"></label>
      <label><span>{{ t.os }}</span><input v-model="form.os" maxlength="60" placeholder="Windows 11 25H2"></label>
      <label><span>{{ t.version }}</span><input v-model="form.version" maxlength="20" placeholder="0.64.0"></label>
      <label class="wide"><span>{{ t.note }}</span><input v-model="form.note" maxlength="200"></label>
      <div class="wide go">
        <a v-if="ready" class="submit" :href="href" target="_blank" rel="noopener noreferrer">{{ t.submit }}</a>
        <button v-else class="submit" type="button" disabled>{{ t.submit }}</button>
        <small>{{ !FORM_URL ? t.closed : ready ? t.after : inRange ? t.need : t.range }}</small>
      </div>
    </form>

    <p v-if="failed">{{ t.failed }}</p>
    <p v-else-if="!reports">{{ t.loading }}</p>
    <p v-else-if="!reports.length">{{ t.empty }}</p>
    <template v-else>
      <div class="filter">
        <button v-for="[id, name] in makers" :key="id" type="button" :aria-pressed="maker === id" @click="maker = id">{{ name }}</button>
      </div>
      <p v-if="!cards.length">{{ t.none }}</p>
      <details v-for="c in cards" :key="c.name" class="card">
        <summary>
          <img v-if="c.icon" :src="`/images/games/${c.icon}.jpg`" alt="" width="48" height="48">
          <span v-else class="letter" aria-hidden="true">{{ c.title.slice(0, 1) }}</span>
          <span class="name"><strong>{{ c.title }}</strong><small>{{ t.count(c.list.length, c.ok) }}</small></span>
        </summary>
        <ul>
          <li v-for="(r, i) in c.list" :key="i">
            <span class="result" :class="r.result">{{ resultText(r.result) }}</span>
            <strong>{{ r.gpu ?? t.unknown }}</strong><template v-if="r.fps"> · {{ r.fps }} {{ t.fpsUnit }}</template>
            <small>{{ machine(r) }}<template v-if="machine(r)"> · </template>{{ r.date }}</small>
            <small v-if="r.note">{{ r.note }}</small>
          </li>
        </ul>
      </details>
    </template>
  </div>
</template>

<style scoped>
.report {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: 16px;
  margin: 24px 0 40px;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

.wide { grid-column: 1 / -1; }
.report label { display: block; min-width: 0; }
.report label > span { display: block; margin-bottom: 4px; font-size: 14px; font-weight: 500; }

.report input,
.report select,
.report textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
}

.report select { appearance: auto; }
.report textarea { resize: vertical; }

.report :focus-visible,
.filter :focus-visible,
.card summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.players small { color: var(--vp-c-text-2); font-size: 13px; line-height: 1.5; }
.players small.bad { color: var(--vp-c-danger-1); }
.go { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }

.submit {
  padding: 6px 20px;
  border-radius: 20px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text) !important;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none !important;
}

.submit:disabled { opacity: 0.45; cursor: not-allowed; }
.filter { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }

.filter button {
  padding: 2px 14px;
  border: 1px solid var(--vp-c-border);
  border-radius: 16px;
  font-size: 14px;
}

.filter button[aria-pressed='true'] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.card { margin: 12px 0; border: 1px solid var(--vp-c-divider); border-radius: 12px; }
.card summary { display: flex; align-items: center; gap: 14px; margin: 0; padding: 12px 16px; cursor: pointer; }
.card img, .letter { flex: none; width: 48px; height: 48px; border-radius: 11px; }
.letter { display: grid; place-items: center; background: var(--vp-c-default-soft); font-size: 20px; }
.name small { display: block; }
.card ul { margin: 0; padding: 0 16px 8px; list-style: none; }
.card li { margin: 0; padding: 10px 0; border-top: 1px solid var(--vp-c-divider); overflow-wrap: anywhere; }
.card li small { display: block; }
.result { margin-right: 8px; padding: 1px 8px; border-radius: 10px; font-size: 13px; }
.result.good { background: var(--vp-c-success-soft); color: var(--vp-c-success-1); }
.result.issues { background: var(--vp-c-warning-soft); color: var(--vp-c-warning-1); }
.result.broken { background: var(--vp-c-danger-soft); color: var(--vp-c-danger-1); }
</style>
