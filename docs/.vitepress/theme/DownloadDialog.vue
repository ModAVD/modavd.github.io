<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useData } from 'vitepress'
import { platforms, type Platform } from './platforms'
import { detectPlatform } from './download'
import { motionEnabled } from './transitions'
import DownloadButton from './DownloadButton.vue'

const { lang, hash } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const locale = computed(() => zh.value ? 'zh' : 'en')

const dialog = ref<HTMLDialogElement>()
const active = shallowRef<Platform>()
const pickerOpen = ref(false)
const needsSwitchConfirmation = ref(false)

const switchDialog = ref<HTMLDialogElement>()
const switchClicks = ref(0)
const buttonPosition = ref<{
  left: string
  top: string
  width: string
  height: string
}>()

function platformName(platform: Platform) {
  return platform.bundle ? `${platform.os} ${platform.arch}` : platform.os
}

const platformHint = computed(() => zh.value
  ? '请选择要安装 ModAVD 的电脑平台。Windows 和 Linux 整包仅支持 x64，不支持 ARM64。'
  : 'Choose the target platform. The Windows and Linux packages require an x64 processor and do not support ARM64.'
)

const switchInfo = computed(() => {
  if (!active.value) return platformHint.value

  const name = platformName(active.value)
  return zh.value
    ? `当前选择的是 ${name}。如果你在为另一台电脑下载，或浏览器识别有误，可以继续选择其他平台。`
    : `Currently selected: ${name}. Continue if you are downloading for another computer or the browser detected the wrong platform.`
})

function togglePicker() {
  if (needsSwitchConfirmation.value) return requestSwitch()
  changePanel(() => {
    pickerOpen.value = !pickerOpen.value
  })
}

async function requestSwitch() {
  switchClicks.value = 0
  resetPosition()
  await nextTick()
  switchDialog.value?.showModal()
}

function resetPosition() {
  buttonPosition.value = undefined
}

function moveButton(button: HTMLButtonElement) {
  const panel = switchDialog.value!.getBoundingClientRect()
  const from = button.getBoundingClientRect()
  const { clientWidth: width, clientHeight: height } = document.documentElement
  const gap = 12
  const maxX = width - from.width - gap
  const maxY = height - from.height - gap

  // 弹窗居中。随机选左右或上下的空白区，落在上一次位置的对侧。
  const side = panel.left - from.width - gap
  const above = panel.top - from.height - gap
  if (side < gap && above < gap) return
  const sideways = side >= gap && (above < gap || Math.random() < 0.5)
  const x = Math.random() * ((sideways ? side : maxX * 0.4) - gap)
  const y = Math.random() * ((sideways ? maxY * 0.4 : above) - gap)
  const left = from.left + from.width / 2 < width / 2 ? maxX - x : gap + x
  const top = from.top + from.height / 2 < height / 2 ? maxY - y : gap + y
  buttonPosition.value = {
    left: `${left}px`,
    top: `${top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  }

  if (motionEnabled()) {
    button.animate(
      [
        { transform: `translate(${from.left - left}px, ${from.top - top}px)` },
        { transform: 'none' },
      ],
      { duration: 300, easing: 'ease-in-out' },
    )
  }
}

function continueSwitch(event: MouseEvent) {
  const button = event.currentTarget as HTMLButtonElement
  if (button.getAnimations().length) return

  if (++switchClicks.value < 3) {
    moveButton(button)
    return
  }

  needsSwitchConfirmation.value = false
  changePanel(() => {
    pickerOpen.value = true
    switchDialog.value?.close()
    const panel = dialog.value
    if (panel && !panel.open) {
      panel.classList.add('from-switch')
      panel.showModal()
    }
  })
}

function choose(platform?: Platform) {
  active.value = platform
  pickerOpen.value = false
}

function selectPlatform(platform: Platform) {
  changePanel(() => choose(platform))
}

let resizeAnimation: Animation | undefined

// 从当前显示的尺寸过渡到新内容的自然尺寸，避免缩放文字和图标。
async function changePanel(update: () => void) {
  const current = switchDialog.value?.open ? switchDialog.value : dialog.value
  const from = motionEnabled() ? current?.getBoundingClientRect() : undefined
  resizeAnimation?.cancel()
  update()
  if (!from) return

  await nextTick()
  const panel = dialog.value
  if (!panel?.open) return
  const to = panel.getBoundingClientRect()
  resizeAnimation = panel.animate(
    [from, to].map(rect => ({
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      overflow: 'clip',
    })),
    { duration: 280, easing: 'cubic-bezier(0.2, 0.85, 0.25, 1)' },
  )
}

async function dismiss(panel?: HTMLDialogElement) {
  if (!panel?.open || panel.classList.contains('leaving')) return
  if (motionEnabled()) {
    const previousHash = hash.value
    panel.classList.add('leaving')
    const fade = panel.getAnimations().filter(animation => animation instanceof CSSAnimation)
    await Promise.allSettled(fade.map(animation => animation.finished))
    panel.classList.remove('leaving')
    if (hash.value !== previousHash && isDownloadHash(hash.value)) return
  }
  panel.close()
}

// 首页切换入口直接打开防误触确认。#download 保留原来的手动下载流程。
function isDownloadHash(value: string) {
  return value === '#download' || value === '#switch-platform'
}

let openedHere = false

onMounted(() => {
  window.addEventListener('resize', resetPosition)

  watch(hash, async (value, previous) => {
    if (!isDownloadHash(value)) {
      dismiss(switchDialog.value)
      dismiss(dialog.value)
      return
    }

    openedHere = previous !== undefined
    const detected = await detectPlatform()
    if (hash.value !== value) return

    choose(detected)
    // 未识别到平台时直接让用户选，同一弹窗内不重复确认。
    needsSwitchConfirmation.value = !!detected

    if (value === '#switch-platform') return requestSwitch()
    pickerOpen.value = !detected
    dialog.value?.showModal()
  }, { immediate: true })
})

onUnmounted(() => window.removeEventListener('resize', resetPosition))

function onClose() {
  // 两个弹窗交接时保留当前步骤，最后一个弹窗关闭时才清理网址。
  if (dialog.value?.open || switchDialog.value?.open) return
  resizeAnimation?.cancel()
  dialog.value?.classList.remove('from-switch')
  choose()
  if (!isDownloadHash(hash.value)) return
  if (openedHere) return history.back()

  // 直接打开带锚点的网址时，关闭弹窗不能离开本站。
  const oldURL = location.href
  history.replaceState(history.state, '', location.pathname + location.search)
  window.dispatchEvent(new HashChangeEvent('hashchange', {
    oldURL,
    newURL: location.href,
  }))
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="download-title"
    @cancel.prevent="dismiss(dialog)"
    @close="onClose"
  >
    <header>
      <h2 id="download-title">{{ zh ? '下载前确认' : 'Before you download' }}</h2>
      <button
        :aria-label="zh ? '关闭' : 'Close'"
        @click="dismiss(dialog)"
      >
        ×
      </button>
    </header>

    <details :open="pickerOpen">
      <summary @click.prevent="togglePicker">
        <template v-if="active">
          <strong>{{ platformName(active) }}</strong>
          <span>{{ zh ? '其他平台' : 'Other platforms' }}</span>
        </template>
        <strong v-else>{{ zh ? '选择安装平台' : 'Choose a platform' }}</strong>
        <span
          class="vpi-chevron-down"
          aria-hidden="true"
        />
      </summary>

      <div
        class="platforms"
        role="group"
        :aria-label="zh ? '安装平台' : 'Target platform'"
      >
        <button
          v-for="platform in platforms"
          :key="platform.os + platform.arch"
          :aria-pressed="active === platform"
          @click="selectPlatform(platform)"
        >
          {{ platformName(platform) }}
        </button>
      </div>
    </details>

    <p v-if="!active || pickerOpen">{{ platformHint }}</p>
    <div
      v-else
      class="platform-info"
    >
      <p>{{ active.note[locale] }}</p>

      <template v-if="active.bundle">
        <p
          class="package-hint"
          role="status"
        >
          {{ zh ? '标准包后缀' : 'Standard package ending' }}
          <code>{{ active.bundle.suffix }}</code>
        </p>
        <DownloadButton
          class="next"
          :suffix="active.bundle.suffix"
          :text="zh ? '下载 ModAVD' : 'Download ModAVD'"
        />
      </template>

      <a
        v-else
        class="guide"
        :href="(zh ? '' : '/en') + active.guide"
      >
        {{ zh ? '查看平台进度' : 'View platform status' }} →
      </a>
    </div>
  </dialog>

  <dialog
    ref="switchDialog"
    class="switch-confirm"
    aria-labelledby="switch-title"
    aria-describedby="switch-info"
    @cancel.prevent="dismiss(switchDialog)"
    @close="onClose"
  >
    <h2 id="switch-title">{{ zh ? '要选择其他平台吗？' : 'Choose another platform?' }}</h2>
    <p id="switch-info">{{ switchInfo }}</p>

    <p
      id="switch-progress"
      role="status"
    >
      {{ zh ? '为防误触，请跟随按钮点击三次' : 'Click the moving button three times to continue' }}
      <span>{{ switchClicks }} / 3</span>
    </p>

    <div class="switch-actions">
      <button
        class="alternative"
        :class="{ floating: buttonPosition }"
        :style="buttonPosition"
        aria-describedby="switch-progress"
        @keydown.enter="$event.repeat && $event.preventDefault()"
        @click="continueSwitch"
      >
        {{ zh ? '选择其他平台' : 'Other platforms' }}
      </button>

      <button
        class="next"
        autofocus
        @click="dismiss(switchDialog)"
      >
        {{ zh ? '返回' : 'Back' }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(480px, 94vw);
  max-width: calc(100% - 24px);
  padding: clamp(16px, 5vw, 28px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  text-align: left;
  box-shadow: var(--vp-shadow-5);
  overscroll-behavior: contain;
}

dialog::backdrop {
  background: rgb(22 18 24 / 50%);
  backdrop-filter: blur(4px);
}

/* 切换平台前的三次确认 */
.switch-confirm {
  width: min(420px, 94vw);
}

.switch-confirm::backdrop {
  background: rgb(22 18 24 / 40%);
  backdrop-filter: blur(2px);
}

.switch-confirm h2 {
  margin-bottom: 16px;
}

.switch-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}

.switch-actions button {
  padding: 10px 4px;
  border-radius: 12px;
  font-size: clamp(12px, 4vw, 14px);
  line-height: 24px;
}

.switch-actions .next {
  grid-column: 2;
  margin-top: 0;
}

#switch-progress {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 16px;
  font-size: 13px;
}

#switch-progress span {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.alternative {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.alternative.floating {
  position: fixed;
  z-index: 1;
  background: var(--vp-c-bg-soft);
  box-shadow: 0 0 0 1px var(--vp-c-divider), var(--vp-shadow-3);
}

.alternative:hover {
  background: var(--vp-c-default-2);
}

/* 平台选择与下载 */
header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  justify-content: space-between;
  font-weight: 600;
}

header button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 22px;
  color: var(--vp-c-text-2);
}

header button:hover {
  background: var(--vp-c-default-soft);
}

details {
  margin: 12px 0;
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

summary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  font-size: 14px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary strong {
  margin-right: auto;
  color: var(--vp-c-text-1);
}

details[open] .vpi-chevron-down {
  transform: rotate(-90deg);
}

.platforms {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0 4px 4px;
}

.platforms button {
  flex: auto;
  padding: 6px 4px;
  font-size: 14px;
  border-radius: 9px;
}

.platforms button:hover {
  color: var(--vp-c-brand-1);
}

.platforms [aria-pressed="true"] {
  background: var(--vp-c-bg);
  color: var(--vp-button-brand-bg);
  box-shadow: var(--vp-shadow-2);
  font-weight: 600;
}

h2 {
  font-size: 21px;
  font-weight: 650;
}

p {
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.guide {
  color: var(--vp-button-brand-bg);
  display: inline-block;
  margin-top: 8px;
  font-size: 14px;
  font-weight: 600;
}

.package-hint {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin-top: 16px;
}

.package-hint code {
  color: var(--vp-c-text-1);
  font-weight: 600;
  overflow-wrap: anywhere;
}

/* 下载和返回按钮共用的样式 */
.next {
  display: block;
  width: 100%;
  margin-top: 16px;
  padding: 10px;
  border-radius: 12px;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.next:not(:disabled) {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.next:not(:disabled):hover {
  background: var(--vp-button-brand-hover-bg);
}

.next:disabled {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
}

@media (max-width: 420px) {
  .platforms button,
  .next {
    font-size: 13px;
  }
}

@media (prefers-reduced-motion: no-preference) {
  dialog[open],
  dialog[open]::backdrop {
    animation: fade-in 180ms ease-out;
  }

  /* 三次确认后沿用原来的弹窗和遮罩，避免中间闪出首页。 */
  .from-switch[open] {
    animation: none;
  }

  .from-switch[open]::backdrop {
    animation: deepen 280ms ease-out;
  }

  dialog[open].leaving,
  dialog[open].leaving::backdrop {
    animation: fade-out 140ms ease-in both;
    pointer-events: none;
  }

  .vpi-chevron-down {
    transition: transform 180ms ease-out;
  }

  dialog[open] header,
  .switch-confirm[open] h2,
  .switch-confirm[open] #switch-info,
  .from-switch[open] > p,
  .from-switch[open] details,
  details[open] .platforms,
  .platform-info {
    animation: reveal 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
}

@keyframes deepen {
  from {
    background: rgb(22 18 24 / 40%);
    backdrop-filter: blur(2px);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

@keyframes reveal {
  from {
    opacity: 0;
    translate: 0 6px;
  }
}
</style>
