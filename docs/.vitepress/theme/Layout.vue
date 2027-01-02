<script setup lang="ts">
import { useData, useRouter } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { installMcClickSound } from './mcSound'
import { useDocEnhancements } from './composables/useDocEnhancements'
import { useHeroAndAmbient } from './composables/useHeroAndAmbient'
import { useParticlesAndTotem } from './composables/useParticlesAndTotem'
import { useServerStatus } from './composables/useServerStatus'
import JukeboxChestModal from './JukeboxChestModal.vue'
import NavLangSwitch from './NavLangSwitch.vue'
import NavMusicPlayer from './NavMusicPlayer.vue'
import NavMuteSwitch from './NavMuteSwitch.vue'
import RankAsideCard from './RankAsideCard.vue'

const { Layout } = DefaultTheme
const { route } = useRouter()
const { isDark, frontmatter, lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

// 窄屏（<1280px）首页底部内联展示在线动态卡片，避免与右侧栏双挂载重复请求
const isNarrow = ref(false)
let narrowMql: MediaQueryList | null = null
const syncNarrow = () => {
  if (narrowMql) isNarrow.value = narrowMql.matches
}

const {
  fxCanvas,
  xpFull,
  ensureSpriteAssets,
  clearAllFx,
  wrapInventoryIcons,
  triggerTotemPop,
  onPointerOver,
  updateXpBar,
  requestXpUpdate,
  onWindowResize,
  resetXpOnNavigate,
  cancelPendingXpRaf,
} = useParticlesAndTotem()

const {
  playPageEnter,
  cancelPageEnter,
  syncAmbient,
  startTypewriter,
  stopTypewriter,
} = useHeroAndAmbient()

const { setupStatusPolling, stopStatusPolling, onVisibilityChange } = useServerStatus(isEn)

const {
  lightbox,
  closeLightbox,
  onKeydown,
  syncCardPresence,
  onPointerMove,
  openDetailsForHash,
  onToggle,
  onDocClick,
  cancelPendingScrollRaf,
} = useDocEnhancements({
  isDark,
  isEn,
  requestXpUpdate,
  triggerTotemPop,
})

const openSearch = () => {
  const btn = document.querySelector('#local-search button, .VPNavBarSearch button')
  if (btn instanceof HTMLElement) btn.click()
}

watch(
  () => route.path,
  (nextPath) => {
    closeLightbox()
    resetXpOnNavigate()
    nextTick(() => {
      playPageEnter()
      openDetailsForHash()
      syncAmbient(nextPath)
      wrapInventoryIcons()
      syncCardPresence()
      startTypewriter()
      setupStatusPolling()
      updateXpBar()
    })
  },
)

let cleanupClickSound: (() => void) | null = null

onMounted(() => {
  cleanupClickSound = installMcClickSound()
  narrowMql = window.matchMedia('(max-width: 1279px)')
  syncNarrow()
  narrowMql.addEventListener?.('change', syncNarrow)
  ensureSpriteAssets()
  syncAmbient(route.path)
  openDetailsForHash()
  wrapInventoryIcons()
  syncCardPresence()
  startTypewriter()
  setupStatusPolling()
  updateXpBar()

  window.addEventListener('hashchange', openDetailsForHash)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', requestXpUpdate, { passive: true })
  window.addEventListener('resize', onWindowResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('toggle', onToggle, true)
  document.addEventListener('click', onDocClick)
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerover', onPointerOver, { passive: true })
})

onUnmounted(() => {
  cleanupClickSound?.()
  cleanupClickSound = null
  narrowMql?.removeEventListener?.('change', syncNarrow)
  narrowMql = null
  cancelPageEnter()
  closeLightbox()
  stopTypewriter(true)
  clearAllFx()
  stopStatusPolling()
  cancelPendingScrollRaf()
  cancelPendingXpRaf()

  window.removeEventListener('hashchange', openDetailsForHash)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', requestXpUpdate)
  window.removeEventListener('resize', onWindowResize)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  document.removeEventListener('toggle', onToggle, true)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerover', onPointerOver)
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <div class="mc-xp-track" :class="{ 'is-full': xpFull }" aria-hidden="true">
        <div class="mc-xp-fill"></div>
      </div>
    </template>
    <template #nav-bar-content-after>
      <NavMusicPlayer variant="nav" />
      <NavMuteSwitch variant="nav" />
      <NavLangSwitch variant="nav" />
    </template>
    <template #nav-screen-content-after>
      <div class="mc-screen-audio-group">
        <NavMusicPlayer variant="screen" />
        <NavMuteSwitch variant="screen" />
        <NavLangSwitch variant="screen" />
      </div>
    </template>
    <template #aside-outline-after>
      <RankAsideCard v-if="!isNarrow" />
    </template>
    <template #doc-footer-before>
      <div
        v-if="isNarrow && frontmatter.pageClass === 'mc-home'"
        class="mc-rank-inline-slot"
      >
        <RankAsideCard />
      </div>
    </template>
    <template #not-found>
      <div class="mc-404">
        <div class="mc-404-card">
          <div class="mc-404-slot">
            <img
              src="/icons/item__recovery_compass_00.png"
              class="mc-icon"
              :alt="isEn ? 'Recovery Compass' : '追溯指针'"
              width="48"
              height="48"
            />
          </div>
          <div class="mc-404-code">404</div>
          <h1 class="mc-404-title">{{ isEn ? 'You seem lost' : '你好像迷路了' }}</h1>
          <p class="mc-404-desc">
            {{
              isEn
                ? 'No chunks are loaded at these coordinates. Return home or search the docs.'
                : '这个坐标没有加载任何区块。可以回到主页，或直接搜索你要查找的文档。'
            }}
          </p>
          <div class="mc-404-actions">
            <a :href="isEn ? '/en/' : '/'" class="mc-404-btn primary">
              {{ isEn ? 'Back to Wiki Home' : '返回 Wiki 主页' }}
            </a>
            <button type="button" class="mc-404-btn" @click="openSearch">
              {{ isEn ? 'Search Docs' : '搜索文档' }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </Layout>
  <JukeboxChestModal />
  <Teleport to="body">
    <canvas ref="fxCanvas" width="0" height="0" class="mc-fx-canvas" aria-hidden="true"></canvas>
    <div
      v-if="lightbox"
      class="mc-lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="lightbox.alt"
      @click.self="closeLightbox"
    >
      <button
        type="button"
        class="mc-lightbox-close"
        :aria-label="isEn ? 'Close image preview' : '关闭大图预览'"
        @click="closeLightbox"
      >
        ×
      </button>
      <div class="mc-lightbox-frame">
        <img :src="lightbox.src" :alt="lightbox.alt" class="mc-lightbox-img" />
        <p v-if="lightbox.caption" class="mc-lightbox-caption">{{ lightbox.caption }}</p>
      </div>
    </div>
  </Teleport>
</template>
