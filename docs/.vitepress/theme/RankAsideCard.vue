<script setup>
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref } from 'vue'

/**
 * 右侧栏常驻「在线动态与时长榜」卡片
 * - 数据源：https://mcrank.pau1am.xyz/api/rankings?metric=playtime&period=all
 * - 刷新间隔 60s；页面切至后台时暂停轮询，切回前台且距上次更新 >30s 时立即补拉
 */
const RANK_API_URL =
  'https://mcrank.pau1am.xyz/api/rankings?metric=playtime&period=all'
const REFRESH_MS = 60_000
const STALE_ON_VISIBLE_MS = 30_000
const TIMEOUT_MS = 6_000

const { lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const state = ref('loading') // 'loading' | 'ready' | 'offline'
const players = ref([])
const formattedTotal = ref('')
const expanded = ref(false)
const avatarStage = ref({})

let timer = null
let lastFetchAt = 0
let inFlightController = null

const onlinePlayers = computed(() => players.value.filter((p) => p.online))

const visibleRankings = computed(() =>
  expanded.value ? players.value.slice(0, 10) : players.value.slice(0, 5),
)

const hasMore = computed(() => players.value.length > 5)

const statusBadgeText = computed(() => {
  if (state.value === 'loading') return isEn.value ? 'Syncing' : '同步中'
  if (state.value === 'offline') return isEn.value ? 'Offline' : '暂不可达'
  return isEn.value ? `${onlinePlayers.value.length} online` : `${onlinePlayers.value.length} 人在线`
})

const totalMetaText = computed(() => {
  if (!formattedTotal.value) return ''
  // 紧凑显示（如 "425h 35m" -> "总计 425h" / "Total 425h"），避免在窄右侧栏折行
  const hourMatch = formattedTotal.value.match(/^\d+h/)
  const val = hourMatch ? hourMatch[0] : formattedTotal.value
  return isEn.value ? `Total ${val}` : `总计 ${val}`
})

const avatarUrl = (player) => {
  const stage = avatarStage.value[player.uuid] || 0
  const plainUuid = String(player.uuid || '').replaceAll('-', '')
  if (stage === 0 && plainUuid) return `https://crafthead.net/avatar/${plainUuid}/32`
  if (stage === 1 && player.name) {
    return `https://minotar.net/avatar/${encodeURIComponent(player.name)}/32`
  }
  if (stage === 2 && player.uuid) {
    return `https://mcrank.pau1am.xyz/avatar/${player.uuid}`
  }
  return ''
}

const onAvatarError = (uuid) => {
  const cur = avatarStage.value[uuid] || 0
  avatarStage.value = { ...avatarStage.value, [uuid]: cur + 1 }
}

const loadRankings = async () => {
  if (typeof window === 'undefined') return
  if (inFlightController) inFlightController.abort()

  const controller = new AbortController()
  inFlightController = controller
  const timeoutId = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const resp = await fetch(RANK_API_URL, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json()
    if (!data || !Array.isArray(data.players)) {
      throw new Error('Invalid rankings payload')
    }

    players.value = data.players
      .filter((p) => p && typeof p.name === 'string' && p.uuid)
      .map((p) => ({
        rank: Number(p.rank) || 0,
        uuid: String(p.uuid),
        name: p.name,
        formatted: String(p.formatted || '0m'),
        online: Boolean(p.online),
      }))
    formattedTotal.value = typeof data.formattedTotal === 'string' ? data.formattedTotal : ''
    state.value = 'ready'
    lastFetchAt = Date.now()
  } catch (err) {
    if (err && err.name === 'AbortError' && inFlightController !== controller) return
    state.value = 'offline'
  } finally {
    window.clearTimeout(timeoutId)
    if (inFlightController === controller) inFlightController = null
  }
}

const startPolling = () => {
  if (timer !== null) return
  timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      loadRankings()
    }
  }, REFRESH_MS)
}

const stopPolling = () => {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

const onVisibilityChange = () => {
  if (document.visibilityState !== 'visible') return
  if (Date.now() - lastFetchAt > STALE_ON_VISIBLE_MS) {
    loadRankings()
  }
}

onMounted(() => {
  loadRankings()
  startPolling()
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  stopPolling()
  if (inFlightController) {
    inFlightController.abort()
    inFlightController = null
  }
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <aside
    class="mc-rank-card"
    :data-state="state"
    :aria-label="isEn ? 'Online activity and playtime leaderboard' : '服务器在线动态与时长榜'"
  >
    <div class="mc-rank-head">
      <div class="mc-rank-title-wrap">
        <span class="mc-rank-dot" aria-hidden="true"></span>
        <span class="mc-rank-title">{{ isEn ? 'Online' : '在线动态' }}</span>
        <span class="mc-rank-count">{{ statusBadgeText }}</span>
      </div>
      <a
        href="https://mcrank.pau1am.xyz/"
        target="_blank"
        rel="noopener noreferrer"
        class="mc-rank-more"
        :title="isEn ? 'Open full web leaderboard' : '打开完整排行榜网页'"
      >
        {{ isEn ? 'Full ↗' : '完整榜 ↗' }}
      </a>
    </div>

    <!-- 当前在线玩家 -->
    <div class="mc-rank-section">
      <div class="mc-rank-sec-head">
        <span>{{ isEn ? 'Currently Online' : '当前在线' }}</span>
        <span v-if="state === 'ready'" class="mc-rank-sec-meta">{{ isEn ? 'Survival' : '生存服' }}</span>
      </div>

      <div v-if="state === 'loading'" class="mc-rank-empty">
        {{ isEn ? 'Syncing online status…' : '正在同步在线状态…' }}
      </div>
      <div v-else-if="state === 'offline'" class="mc-rank-empty is-offline">
        {{ isEn ? 'Leaderboard unreachable' : '排行榜服务暂不可达' }}
      </div>
      <div v-else-if="onlinePlayers.length === 0" class="mc-rank-empty">
        {{ isEn ? 'No players online' : '当前暂无玩家在线' }}
      </div>
      <ul v-else class="mc-rank-online-list">
        <li
          v-for="p in onlinePlayers"
          :key="`on-${p.uuid}`"
          class="mc-rank-chip"
          :title="isEn ? `${p.name} (Total ${p.formatted})` : `${p.name}（累计 ${p.formatted}）`"
        >
          <span class="mc-rank-avatar-wrap is-sm">
            <img
              v-if="avatarUrl(p)"
              :src="avatarUrl(p)"
              :alt="p.name"
              class="mc-rank-avatar"
              width="16"
              height="16"
              decoding="async"
              @error="onAvatarError(p.uuid)"
            />
            <span v-else class="mc-rank-avatar-fallback">{{ p.name.slice(0, 1).toUpperCase() }}</span>
          </span>
          <span class="mc-rank-chip-name">{{ p.name }}</span>
        </li>
      </ul>
    </div>

    <div class="mc-rank-divider" aria-hidden="true"></div>

    <!-- 在线时间榜单 -->
    <div class="mc-rank-section">
      <div class="mc-rank-sec-head">
        <span>{{ isEn ? 'Playtime Rank' : '在线时长榜' }}</span>
        <span v-if="totalMetaText" class="mc-rank-sec-meta">{{ totalMetaText }}</span>
      </div>

      <div v-if="players.length === 0 && state === 'loading'" class="mc-rank-empty">
        {{ isEn ? 'Loading rankings…' : '正在加载榜单…' }}
      </div>
      <div v-else-if="players.length === 0" class="mc-rank-empty">
        {{ isEn ? 'No ranking data' : '暂无榜单数据' }}
      </div>
      <table v-else class="mc-rank-table" :aria-label="isEn ? 'Playtime leaderboard' : '在线时间排行榜'">
        <tbody>
          <tr
            v-for="p in visibleRankings"
            :key="p.uuid"
            class="mc-rank-row"
            :class="{ 'is-online': p.online }"
          >
            <td class="mc-rank-col-no" :data-rank="p.rank">{{ p.rank }}</td>
            <td class="mc-rank-col-player" :title="`${p.name} · ${p.formatted}`">
              <span class="mc-rank-avatar-wrap">
                <img
                  v-if="avatarUrl(p)"
                  :src="avatarUrl(p)"
                  :alt="p.name"
                  class="mc-rank-avatar"
                  width="20"
                  height="20"
                  decoding="async"
                  @error="onAvatarError(p.uuid)"
                />
                <span v-else class="mc-rank-avatar-fallback">{{ p.name.slice(0, 1).toUpperCase() }}</span>
                <span
                  v-if="p.online"
                  class="mc-rank-avatar-dot"
                  :title="isEn ? 'Online now' : '当前在线'"
                ></span>
              </span>
              <span class="mc-rank-name">{{ p.name }}</span>
            </td>
            <td class="mc-rank-col-time">{{ p.formatted }}</td>
          </tr>
        </tbody>
      </table>

      <button
        v-if="hasMore"
        type="button"
        class="mc-rank-toggle"
        @click="expanded = !expanded"
      >
        {{
          expanded
            ? isEn
              ? 'Collapse to Top 5'
              : '收起至前 5 名'
            : isEn
              ? `Show more (${Math.min(players.length, 10)})`
              : `展开查看更多（${Math.min(players.length, 10)}）`
        }}
      </button>
    </div>
  </aside>
</template>
