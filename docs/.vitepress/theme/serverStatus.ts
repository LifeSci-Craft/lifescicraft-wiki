/**
 * 首页顶部状态灯（online 绿灯 / offline 红灯 / checking 琥珀灯 / unconfigured 灰灯）配置。
 *
 * 通过 mcsrvstat.us v3 API（自带 CORS，约 5 分钟缓存）检测 mc.pau1am.xyz（Velocity 群组端）
 * 的真实在线状态与当前在线人数，无需在服务端额外配置健康接口。
 *
 * 本地预览可通过 URL 参数模拟各状态灯效：
 *   ?status=online  /  ?status=offline  /  ?status=checking
 */
export const SERVER_STATUS_CONFIG = {
  endpoint: 'https://api.mcsrvstat.us/3/mc.pau1am.xyz',
  refreshMs: 300_000,
  timeoutMs: 5_000,
}

export type ServerStatusState = 'online' | 'offline' | 'checking' | 'unconfigured'

export interface ServerStatusResult {
  state: ServerStatusState
  players?: number
  label: string
  tooltip: string
}

export async function fetchServerStatus(
  isEn = false,
  externalSignal?: AbortSignal,
): Promise<ServerStatusResult> {
  if (typeof window !== 'undefined') {
    const preview = new URLSearchParams(window.location.search).get('status')
    if (preview === 'online') {
      return {
        state: 'online',
        players: 4,
        label: isEn ? 'Online' : '在线',
        tooltip: isEn
          ? 'Preview mode: simulated online (4 players)'
          : '预览模式：模拟服务器在线（4 人在线）',
      }
    }
    if (preview === 'offline') {
      return {
        state: 'offline',
        label: isEn ? 'Offline' : '离线',
        tooltip: isEn ? 'Preview mode: simulated offline' : '预览模式：模拟服务器离线',
      }
    }
    if (preview === 'checking') {
      return {
        state: 'checking',
        label: isEn ? 'Checking' : '检测中',
        tooltip: isEn ? 'Preview mode: simulated checking' : '预览模式：模拟状态检测中',
      }
    }
  }

  const { endpoint, timeoutMs } = SERVER_STATUS_CONFIG
  if (!endpoint) {
    return {
      state: 'unconfigured',
      label: isEn ? 'Not configured' : '待配置',
      tooltip: isEn ? 'Server status endpoint is not configured.' : '尚未配置服务器状态检测接口。',
    }
  }

  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(endpoint, {
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as {
      online?: boolean
      players?: { online?: number }
    }
    if (data.online) {
      const count = data.players?.online
      return {
        state: 'online',
        players: typeof count === 'number' ? count : undefined,
        label: isEn ? 'Online' : '在线',
        tooltip:
          typeof count === 'number'
            ? isEn
              ? `Server online (${count} player${count === 1 ? '' : 's'} online · ~5 min cache)`
              : `服务器运行中（当前 ${count} 人在线 · 约 5 分钟缓存）`
            : isEn
              ? 'Server online (~5 min cache)'
              : '服务器运行中（约 5 分钟缓存）',
      }
    }
    return {
      state: 'offline',
      label: isEn ? 'Offline' : '离线',
      tooltip: isEn
        ? 'Server is currently offline or under maintenance (~5 min cache)'
        : '服务器当前未开启或正在维护（约 5 分钟缓存）',
    }
  } catch {
    return {
      state: 'offline',
      label: isEn ? 'Unreachable' : '无法连接',
      tooltip: isEn ? 'Failed to fetch status, please try again later' : '状态接口请求失败，请稍后重试',
    }
  } finally {
    window.clearTimeout(timer)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}
