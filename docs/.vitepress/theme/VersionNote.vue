<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// 每个文档页正文上方的一句话：文档跟着最新版本写，和装的版本可能不同。首页是 home 布局，不显示。
const { lang } = useData()

const text = computed(() =>
  lang.value.startsWith('zh')
    ? '文档跟着最新版本更新，和你安装的版本可能有出入，以实际界面为准。'
    : 'This documentation follows the latest version and may differ from the version you have installed. When they differ, go by what you see in the app.',
)
</script>

<template>
  <p class="version-note" role="note">{{ text }}</p>
</template>

<style scoped>
.version-note {
  margin: 0 0 24px;
  padding: 6px 12px;
  border-radius: 6px;
  background-color: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 22px;
}
</style>
