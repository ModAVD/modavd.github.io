import { nextTick } from 'vue'
import type { Router } from 'vitepress'
import './transitions.css'

export function motionEnabled() {
  return !document.hidden && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
}

export function setupPageTransitions(router: Router) {
  // 等新页面加载完再截取旧画面，首屏和同页锚点不做转场。
  router.onAfterPageLoad = (to) => {
    if (!router.route.component || !motionEnabled()) return
    if (new URL(to, location.href).pathname === router.route.path) return

    if (!document.startViewTransition) {
      requestAnimationFrame(() => {
        document.querySelector('#VPContent')?.animate(
          [{ opacity: 0.5 }, { opacity: 1 }],
          { duration: 180, easing: 'ease-out' },
        )
      })
      return
    }

    return new Promise<void>(showPage => {
      document.startViewTransition(async () => {
        showPage()
        // 先让 VitePress 写入新路由，再等 Vue 更新正文和滚动位置。
        await Promise.resolve()
        await nextTick()
      })
    })
  }
}
