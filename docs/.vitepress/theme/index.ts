import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import McExpandAll from './McExpandAll.vue'
import { triggerPistonTransition } from './pistonTransition'
import './styles/tokens-and-shell.css'
import './styles/doc-content.css'
import './styles/piston-and-rank.css'
import './styles/navbar-controls.css'
import './styles/responsive-and-motion.css'

export default {
  extends: DefaultTheme,
  Layout,

  enhanceApp({ app, router }) {
    app.component('McExpandAll', McExpandAll)

    if (typeof window === 'undefined') return

    const root = document.documentElement

    /*
     * 平滑滚动：默认开启，作用于「本页目录」与锚点跳转。
     * 导航期间临时关闭，避免切页回到顶部时出现内容向上滑动。
     */
    root.classList.add('mc-smooth')

    let restoreTimer: ReturnType<typeof setTimeout> | undefined
    let afterTimer: ReturnType<typeof setTimeout> | undefined
    let afterRaf = 0

    const cancelPendingRestore = () => {
      if (restoreTimer !== undefined) {
        clearTimeout(restoreTimer)
        restoreTimer = undefined
      }
      if (afterTimer !== undefined) {
        clearTimeout(afterTimer)
        afterTimer = undefined
      }
      if (afterRaf) {
        cancelAnimationFrame(afterRaf)
        afterRaf = 0
      }
    }

    const prevBefore = router.onBeforeRouteChange
    router.onBeforeRouteChange = async (href) => {
      triggerPistonTransition(href)
      cancelPendingRestore()
      root.classList.remove('mc-smooth')
      // 兜底：若导航被中断或出错，1.5 秒后强制恢复
      restoreTimer = setTimeout(() => {
        restoreTimer = undefined
        root.classList.add('mc-smooth')
      }, 1500)
      return prevBefore?.(href)
    }

    const prevAfter = router.onAfterRouteChange
    router.onAfterRouteChange = async (href) => {
      const result = await prevAfter?.(href)
      /*
       * VitePress 的「回到顶部」在 nextTick 回调里执行，
       * 可能晚于本钩子，故取消旧任务后等待一帧 + 一个宏任务再恢复。
       */
      cancelPendingRestore()
      afterRaf = requestAnimationFrame(() => {
        afterRaf = 0
        afterTimer = setTimeout(() => {
          afterTimer = undefined
          root.classList.add('mc-smooth')
        }, 0)
      })
      return result
    }
  },
} satisfies Theme
