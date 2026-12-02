import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import VersionNote from './VersionNote.vue'
import './home.css'

// 默认主题，加上每个文档页正文上方的版本说明（doc-before 插槽，首页没有）。
export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(VersionNote) }),
} satisfies Theme
