import type { ComputedRef } from 'vue'
import { fetchServerStatus, SERVER_STATUS_CONFIG, type ServerStatusResult } from '../serverStatus'
import { getDocRoot } from './domHelpers'

const STALE_ON_VISIBLE_MS = 120_000

/**
 * 首页服务器状态灯实时轮询（含后台标签页暂停节流 + AbortController 防切页/切语竞态）
 */
export function useServerStatus(isEn: ComputedRef<boolean>) {
  let statusTimer: number | null = null
  let inFlightController: AbortController | null = null
  let lastFetchAt = 0

  const applyServerStatus = (result: ServerStatusResult) => {
    if (typeof document === 'undefined') return
    const pill = getDocRoot().querySelector('.vp-doc .mc-hero-pill')
    if (!(pill instanceof HTMLElement)) return
    pill.dataset.status = result.state
    pill.setAttribute('title', result.tooltip)
    pill.setAttribute(
      'aria-label',
      isEn.value
        ? `Server status: ${result.label}. ${result.tooltip}`
        : `服务器状态：${result.label}。${result.tooltip}`,
    )
  }

  const abortInFlight = () => {
    if (inFlightController) {
      inFlightController.abort()
      inFlightController = null
    }
  }

  const refreshServerStatus = async () => {
    if (typeof document === 'undefined') return
    const pill = getDocRoot().querySelector('.vp-doc .mc-hero-pill')
    if (!(pill instanceof HTMLElement)) return

    abortInFlight()
    const controller = new AbortController()
    inFlightController = controller

    if (SERVER_STATUS_CONFIG.endpoint) {
      pill.dataset.status = 'checking'
    }

    const result = await fetchServerStatus(isEn.value, controller.signal)
    if (controller.signal.aborted || inFlightController !== controller) return
    inFlightController = null
    lastFetchAt = Date.now()
    applyServerStatus(result)
  }

  const stopStatusPolling = () => {
    abortInFlight()
    if (statusTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(statusTimer)
      statusTimer = null
    }
  }

  const setupStatusPolling = () => {
    stopStatusPolling()
    if (typeof document === 'undefined') return
    if (!getDocRoot().querySelector('.vp-doc .mc-hero-pill')) return

    void refreshServerStatus()
    if (SERVER_STATUS_CONFIG.endpoint) {
      statusTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void refreshServerStatus()
        }
      }, SERVER_STATUS_CONFIG.refreshMs)
    }
  }

  const onVisibilityChange = () => {
    if (typeof document === 'undefined' || document.visibilityState !== 'visible') return
    if (!getDocRoot().querySelector('.vp-doc .mc-hero-pill')) return
    if (Date.now() - lastFetchAt > STALE_ON_VISIBLE_MS) {
      void refreshServerStatus()
    }
  }

  return {
    setupStatusPolling,
    stopStatusPolling,
    onVisibilityChange,
  }
}
