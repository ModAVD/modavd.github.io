<script setup lang="ts">
import { computed, inject, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'
import { VPButton } from 'vitepress/theme'
import { detectPlatform } from './download'
import { latestAsset, releasesPage } from './releases'

const props = defineProps<{ text: string; hero?: boolean; screenMenu?: boolean; suffix?: string }>()
const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const closeMenu = inject<() => void>('close-screen', () => {})
const busy = ref(false)
const failed = ref(false)
const label = computed(() => busy.value ? (zh.value ? '准备下载…' : 'Preparing…') : props.text)
const navClass = computed(() => {
  if (props.hero || props.suffix) return
  return props.screenMenu ? 'mobile' : 'nav'
})
const fallbackText = computed(() => zh.value ? '直连失败，查看 GitHub 发行页' : 'Direct download unavailable. View releases')
let request: AbortController | undefined

async function download() {
  if (busy.value) return
  busy.value = true
  const controller = new AbortController()
  request = controller
  const timeout = window.setTimeout(() => controller.abort(), 8000)
  try {
    // 手动选过平台就沿用其后缀，普通点击只识别当前设备。
    const suffix = props.suffix ?? (await detectPlatform())?.bundle?.suffix
    if (request !== controller) return
    if (!suffix) {
      closeMenu()
      location.hash = 'download'
      return
    }
    const url = await latestAsset(suffix, controller.signal)
    if (request !== controller) return
    if (url) {
      closeMenu()
      location.assign(url)
    } else {
      failed.value = true
    }
  } catch {
    if (request === controller) failed.value = true
  } finally {
    window.clearTimeout(timeout)
    busy.value = false
  }
}

onUnmounted(() => {
  request?.abort()
  request = undefined
})
</script>

<template>
  <a
    v-if="failed"
    class="fallback"
    :class="navClass"
    :href="releasesPage"
    target="_blank"
    rel="noreferrer"
    :title="fallbackText"
    :aria-label="fallbackText"
    @click="closeMenu"
  >
    {{ navClass === 'nav' ? 'GitHub' : fallbackText }} ↗
  </a>

  <VPButton
    v-else-if="hero"
    theme="alt"
    :text="label"
    :disabled="busy"
    @click="download"
  />

  <button
    v-else
    type="button"
    :class="navClass"
    :disabled="busy"
    @click="download"
  >
    {{ label }}
  </button>
</template>

<style scoped>
.nav {
  padding: 0 12px;
  font-size: 14px;
  font-weight: 500;
}

.nav:hover,
.mobile:hover,
.fallback {
  color: var(--vp-c-brand-1);
}

.mobile {
  width: 100%;
  padding: 12px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
  font-weight: 500;
}

.fallback {
  display: flex;
  align-items: center;
  font-size: 14px;
}

button:disabled {
  cursor: progress;
}
</style>
