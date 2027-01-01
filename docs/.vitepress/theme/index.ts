import { h } from 'vue'
import { inBrowser, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ArchiveNote from './ArchiveNote.vue'
import DownloadButton from './DownloadButton.vue'
import DownloadDialog from './DownloadDialog.vue'
import GameIcons from './GameIcons.vue'
import HomeActions from './HomeActions.vue'
import HomeIntro from './HomeIntro.vue'
import PlayerForm from './PlayerForm.vue'
import PlayerReports from './PlayerReports.vue'
import PlatformArch from './PlatformArch.vue'
import OverallArch from './OverallArch.vue'
import { setupPageTransitions } from './transitions'
import './home.css'

// 默认主题，加上归档页正文上方的提示（doc-before 插槽）以及首页的介绍动画和游戏图标（home-features-before 插槽）。
// GameIcons 是「支持游戏」的图标，首页和「游戏实测和兼容性报告」页共用。
// PlatformArch 是「各平台的引擎和客体」页里可以切换平台的分层图，OverallArch 是「整体架构」页开头的总图。
export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'layout-bottom': () => h(DownloadDialog),
    'doc-before': () => h(ArchiveNote),
    'home-hero-actions-after': () => h(HomeActions),
    'home-features-before': () => [h(HomeIntro), h(GameIcons, { home: true })],
  }),
  enhanceApp({ app, router }) {
    if (inBrowser) setupPageTransitions(router)

    app.component('DownloadButton', DownloadButton)
    app.component('GameIcons', GameIcons)
    app.component('PlayerForm', PlayerForm)
    app.component('PlayerReports', PlayerReports)
    app.component('PlatformArch', PlatformArch)
    app.component('OverallArch', OverallArch)
  },
} satisfies Theme
