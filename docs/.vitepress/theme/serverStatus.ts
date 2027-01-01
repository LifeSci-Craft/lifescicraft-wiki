/**
 * 首页顶部状态灯（online 绿灯 / offline 红灯 / checking 琥珀灯 / unconfigured 灰灯）配置。
 *
 * 采用「无敏感状态接口」方案，不向前端源码写入邀请制服务器的直连地址或 IP。
 * 请求目标需返回以下 JSON，并携带 CORS 头：
 *   Access-Control-Allow-Origin: https://wiki.pau1am.xyz
 *   Body: { "online": true, "players": 3 }   （players 字段可选）
 *
 * 本地预览可通过 URL 参数模拟各状态灯效：
 *   ?status=online  /  ?status=offline  /  ?status=checking
 */
export const SERVER_STATUS_CONFIG = {
  endpoint: 'https://mcrank.pau1am.xyz/status.json',
  refreshMs: 60_000,
  timeoutMs: 5_000,
}

export type ServerStatusState = 'online' | 'offline' | 'checking' | 'unconfigured'

export interface ServerStatusResult {
  state: ServerStatusState
  players?: number
  label: string
  tooltip: string
}

export async function fetchServerStatus(): Promise<ServerStatusResult> {
  if (typeof window !== 'undefined') {
    const preview = new URLSearchParams(window.location.search).get('status')
    if (preview === 'online') {
      return {
        state: 'online',
        players: 4,
        label: '在线',
        tooltip: '预览模式：模拟服务器在线（4 人在线）',
      }
    }
    if (preview === 'offline') {
      return {
        state: 'offline',
        label: '离线',
        tooltip: '预览模式：模拟服务器离线',
      }
    }
    if (preview === 'checking') {
      return {
        state: 'checking',
        label: '检测中',
        tooltip: '预览模式：模拟状态检测中',
      }
    }
  }

  const { endpoint, timeoutMs } = SERVER_STATUS_CONFIG
  if (!endpoint) {
    return {
      state: 'unconfigured',
      label: '待配置',
      tooltip:
        '尚未接入实时状态接口：在 serverStatus.ts 填入只返回在线状态的 endpoint 后自动启用（不暴露服务器直连地址）。',
    }
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(endpoint, {
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { online?: boolean; players?: number }
    if (data.online) {
      return {
        state: 'online',
        players: typeof data.players === 'number' ? data.players : undefined,
        label: '在线',
        tooltip:
          typeof data.players === 'number'
            ? `服务器运行中（当前 ${data.players} 人在线）`
            : '服务器运行中',
      }
    }
    return {
      state: 'offline',
      label: '离线',
      tooltip: '服务器当前未开启或正在维护',
    }
  } catch {
    return {
      state: 'offline',
      label: '离线',
      tooltip: '无法连接到服务器状态接口（当前可能未开启或正在维护）',
    }
  } finally {
    window.clearTimeout(timer)
  }
}
