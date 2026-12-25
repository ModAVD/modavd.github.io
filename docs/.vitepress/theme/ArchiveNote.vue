<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// 归档页正文上方的提示。其他页面不显示。
const { lang, page } = useData()

const archived = computed(() => /^(en\/)?archive\//.test(page.value.relativePath))
const zh = computed(() => lang.value.startsWith('zh'))
</script>

<template>
  <p v-if="archived" class="archive-note" role="note">
    <template v-if="zh">归档内容，不再更新。现在的用法见<a href="/guide/">使用</a>，开发见<a href="/develop/">参与开发</a>。</template>
    <template v-else>Archived and no longer updated. For current use, see the <a href="/en/guide/">guide</a>; for development, see <a href="/en/develop/">Contributing</a>.</template>
  </p>
</template>

<style scoped>
.archive-note {
  margin: 0 0 24px;
  padding: 6px 12px;
  border-radius: 6px;
  background-color: var(--vp-c-warning-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
  line-height: 22px;
}

.archive-note a {
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
</style>
