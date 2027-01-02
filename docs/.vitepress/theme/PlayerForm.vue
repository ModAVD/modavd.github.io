<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { CORES, FORM_URL, formLink, GAME_GROUPS, MEMORY, parseConfig, RESULTS, UNSUPPORTED, type Config } from './players'

// 「游戏最低配置」页的上报表。填好后打开预填的飞书表单，规则在 players.ts。
const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const t = computed(() => zh.value ? {
  game: '游戏', choose: '请选择', other: '其他游戏（名单里没有）', unsupported: '目前不支持', otherName: '游戏名字', result: '玩起来怎么样',
  cores: '实例给了几核', core: (n: number) => `${n} 核`, mem: '实例给了多少内存', fps: '帧率（选填）', note: '备注（选填）',
  pc: '电脑配置（选填）', paste: '粘贴配置信息', pasteHint: '在管理器「问题反馈」里点「复制配置信息」，粘到这里会自动填好下面几项。',
  noMatch: '没认出配置，请检查是不是完整粘贴，或者在下面手填。',
  version: 'ModAVD 版本', os: '系统', cpu: '处理器', gpu: '显卡', ram: '电脑内存（GB）',
  submit: '去提交', need: '先选游戏、结果、核数和内存', range: '帧率填 1–240，电脑内存填 1–1024',
  after: '会打开飞书表单，内容已经填好，点「匿名提交」就行，不用登录。',
} : {
  game: 'Game', choose: 'Choose', other: 'Another game (not listed)', unsupported: 'Not supported yet', otherName: 'Name of the game', result: 'How does it run?',
  cores: 'Cores given to the instance', core: (n: number) => `${n} ${n === 1 ? 'core' : 'cores'}`, mem: 'Memory given to the instance',
  fps: 'Frame rate (optional)', note: 'Notes (optional)',
  pc: 'Your computer (optional)', paste: 'Paste your configuration info',
  pasteHint: 'Click Copy configuration info under Problem reports in the manager and paste it here to fill in the fields below.',
  noMatch: 'No configuration found. Check that you pasted all of it, or fill in the fields below.',
  version: 'ModAVD version', os: 'System', cpu: 'CPU', gpu: 'GPU', ram: 'Computer RAM (GB)',
  submit: 'Continue to submit', need: 'Choose the game, result, cores and memory first', range: 'Frame rate must be 1–240 and computer RAM 1–1024',
  after: 'This opens a Feishu form (in Chinese) that is already filled in. Click 匿名提交 (Submit anonymously). No sign-in needed.',
})

const OTHER = '*'
const text = ref('')
const config = ref<Config>()
const recognized = ref(true)
const form = reactive({
  game: '', otherGame: '', result: '', cores: '', mem: '', fps: '', version: '', os: '', cpu: '', gpu: '', ram: '', note: '',
})

// 粘贴的内容里有实例内存：装了这个游戏的那台，或者只有一台时，直接填上；核数里面没有，要自己选
function fillMemory() {
  const list = config.value?.instances ?? []
  const mem = (list.find(i => i.games.includes(form.game)) ?? (list.length === 1 ? list[0] : undefined))?.mem
  if (mem && MEMORY.includes(Number(mem))) form.mem = mem
}
watch(text, value => {
  const c = parseConfig(value)
  recognized.value = !value.trim() || !!(c.os || c.cpu || c.gpus.length)
  config.value = c
  if (!recognized.value || !value.trim()) return
  Object.assign(form, { version: c.version, os: c.os, cpu: c.cpu, gpu: c.gpus[0] ?? '', ram: c.ram })
  const games = [...new Set(c.instances.flatMap(i => i.games))]
  if (!form.game && games.length === 1) form.game = games[0]
  fillMemory()
})
watch(() => form.game, fillMemory)

const game = computed(() => form.game === OTHER ? form.otherGame.trim() : form.game)
const within = (v: string | number, max: number) => v === '' || (Number(v) >= 1 && Number(v) <= max)
const inRange = computed(() => within(form.fps, 240) && within(form.ram, 1024))
const filled = computed(() => !!(game.value && form.result && form.cores && form.mem))
// 数字框会把值变成 number
const href = computed(() => formLink({ ...form, game: game.value, fps: String(form.fps), ram: String(form.ram) }, FORM_URL))
</script>

<template>
  <form class="report" @submit.prevent>
    <label>
      <span>{{ t.game }}</span>
      <select v-model="form.game">
        <option value="" disabled>{{ t.choose }}</option>
        <option :value="OTHER">{{ t.other }}</option>
        <optgroup v-for="group in GAME_GROUPS" :key="group.zh" :label="zh ? group.zh : group.en">
          <option v-for="g in group.games" :key="g.zh" :value="g.zh">{{ zh ? g.zh : g.en }}</option>
        </optgroup>
        <optgroup :label="t.unsupported">
          <option v-for="g in UNSUPPORTED" :key="g.zh" disabled>{{ zh ? g.zh : g.en }}</option>
        </optgroup>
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
    <label>
      <span>{{ t.cores }}</span>
      <select v-model="form.cores">
        <option value="" disabled>{{ t.choose }}</option>
        <option v-for="n in CORES" :key="n" :value="String(n)">{{ t.core(n) }}</option>
      </select>
    </label>
    <label>
      <span>{{ t.mem }}</span>
      <select v-model="form.mem">
        <option value="" disabled>{{ t.choose }}</option>
        <option v-for="n in MEMORY" :key="n" :value="String(n)">{{ n }} GB</option>
      </select>
    </label>
    <label><span>{{ t.fps }}</span><input v-model="form.fps" type="number" min="1" max="240"></label>
    <label><span>{{ t.note }}</span><input v-model="form.note" maxlength="200"></label>

    <details class="wide">
      <summary>{{ t.pc }}</summary>
      <div class="fields">
        <label class="wide">
          <span>{{ t.paste }}</span>
          <textarea v-model="text" rows="3" :placeholder="t.pasteHint" />
          <small v-if="!recognized" class="bad" role="alert">{{ t.noMatch }}</small>
        </label>
        <label>
          <span>{{ t.gpu }}</span>
          <select v-if="config && config.gpus.length > 1" v-model="form.gpu"><option v-for="g in config.gpus" :key="g">{{ g }}</option></select>
          <input v-else v-model="form.gpu" maxlength="60" placeholder="NVIDIA GeForce RTX 4070">
        </label>
        <label><span>{{ t.cpu }}</span><input v-model="form.cpu" maxlength="60" placeholder="AMD Ryzen 7 7800X3D"></label>
        <label><span>{{ t.ram }}</span><input v-model="form.ram" type="number" min="1" max="1024"></label>
        <label><span>{{ t.os }}</span><input v-model="form.os" maxlength="60" placeholder="Windows 11 25H2"></label>
        <label><span>{{ t.version }}</span><input v-model="form.version" maxlength="20" placeholder="0.64.0"></label>
      </div>
    </details>

    <div class="wide go">
      <a v-if="filled && inRange" class="submit" :href="href" target="_blank" rel="noopener noreferrer">{{ t.submit }}</a>
      <button v-else class="submit" type="button" disabled>{{ t.submit }}</button>
      <small>{{ !inRange ? t.range : filled ? t.after : t.need }}</small>
    </div>
  </form>
</template>

<style scoped>
.report,
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: 16px;
}

.report { margin: 24px 0; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 12px; }
.fields { margin-top: 12px; }
.wide { grid-column: 1 / -1; }
.report details { margin: 0; }
.report summary { cursor: pointer; font-size: 14px; font-weight: 500; }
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
.report :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.report small { color: var(--vp-c-text-2); font-size: 13px; line-height: 1.5; }
.report small.bad { color: var(--vp-c-danger-1); }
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
</style>
