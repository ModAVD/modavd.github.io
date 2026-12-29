<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { VPButton } from 'vitepress/theme'
import DownloadButton from './DownloadButton.vue'
import { detectGuide } from './download'

const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const guide = ref('/guide/#quick-start')

onMounted(() => {
  guide.value = detectGuide() ?? guide.value
})

const quickStart = computed(() => (zh.value ? '' : '/en') + guide.value)
</script>

<template>
  <div class="actions">
    <VPButton
      :text="zh ? '快速上手' : 'Quick start'"
      :href="quickStart"
    />

    <DownloadButton
      hero
      :text="zh ? '下载 ModAVD' : 'Download ModAVD'"
    />

    <a
      class="switch-platform"
      href="#switch-platform"
      aria-haspopup="dialog"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 8h17l-4-4M21 16H4l4 4" />
      </svg>
      {{ zh ? '其他平台' : 'Other platforms' }}
    </a>

    <VPButton
      theme="alt"
      :text="zh ? 'B 站官号' : 'Bilibili'"
      :aria-label="zh ? 'B 站官号' : 'Official Bilibili channel'"
      href="https://space.bilibili.com/3747596036213428"
    />
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  margin-top: 32px;
}

.switch-platform {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 16px;
  border-radius: 20px;
  background: var(--vp-button-alt-bg);
  color: var(--vp-button-alt-text);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.switch-platform:hover {
  background: var(--vp-button-alt-hover-bg);
}

@media (prefers-reduced-motion: no-preference) {
  .switch-platform svg {
    transition: transform .3s ease;
  }

  .switch-platform:is(:hover, :focus-visible) svg {
    transform: rotate(180deg);
  }
}

@media (max-width: 699px) {
  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 400px;
    margin-inline: auto;
  }

  .actions :deep(.VPButton.medium),
  .switch-platform {
    padding-inline: 4px;
  }

  .actions > :last-child {
    grid-area: 1 / 2;
  }
}

@media (max-width: 359px) {
  .actions :deep(.VPButton.medium),
  .switch-platform {
    font-size: 12px;
  }
}

@media (min-width: 960px) {
  .actions {
    justify-content: flex-start;
  }
}
</style>
