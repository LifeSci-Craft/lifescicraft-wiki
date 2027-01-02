<script setup lang="ts">
import { useData, useRoute, useRouter } from 'vitepress'
import { computed } from 'vue'

defineProps<{
  variant?: 'nav' | 'screen'
}>()

const { lang } = useData()
const route = useRoute()
const router = useRouter()

const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

function resolveTargetHref(toEn: boolean): string {
  const rawPath = route.path || '/'
  const hash = typeof window !== 'undefined' ? window.location.hash || '' : ''
  // 去掉可能存在的 .html 后缀并规范化路径
  const clean = rawPath.replace(/\.html$/, '') || '/'

  if (toEn) {
    if (clean === '/en' || clean.startsWith('/en/')) return `${clean}${hash}`
    if (clean === '/') return `/en/${hash}`
    return `/en${clean.startsWith('/') ? clean : `/${clean}`}${hash}`
  }

  // 切回默认简体中文（root）
  if (clean === '/en' || clean === '/en/') return `/${hash}`
  if (clean.startsWith('/en/')) {
    const stripped = clean.slice(3) || '/'
    return `${stripped}${hash}`
  }
  return `${clean}${hash}`
}

const switchLanguage = (targetEn: boolean) => {
  if (targetEn === isEn.value) return
  try {
    window.localStorage.setItem('mc-wiki-lang', targetEn ? 'en' : 'zh')
  } catch {
    // 隐私模式忽略
  }
  const dest = resolveTargetHref(targetEn)
  void router.go(dest)
}

const onToggleClick = () => {
  switchLanguage(!isEn.value)
}

const btnTitle = computed(() =>
  isEn.value ? '切换网页语言为简体中文（当前：English）' : 'Switch language to English (Current: 简体中文)',
)
</script>

<template>
  <!-- 顶栏音符盒右侧：中 / EN 快捷语言切换按钮 -->
  <div v-if="variant !== 'screen'" class="mc-lang-btn-wrap is-nav">
    <button
      type="button"
      class="mc-lang-btn is-nav"
      :class="{ 'is-en': isEn }"
      :title="btnTitle"
      :aria-label="btnTitle"
      @click="onToggleClick"
    >
      <span class="mc-lang-pill-zh" :class="{ 'is-active': !isEn }">中</span>
      <span class="mc-lang-sep" aria-hidden="true">/</span>
      <span class="mc-lang-pill-en" :class="{ 'is-active': isEn }">EN</span>
    </button>
  </div>

  <!-- 移动端抽屉内：语言切换行 -->
  <div v-else class="mc-screen-lang-row">
    <span class="mc-screen-lang-label">{{ isEn ? 'Language' : '网页语言' }}</span>
    <div class="mc-screen-lang-btns">
      <button
        type="button"
        class="mc-screen-lang-opt"
        :class="{ 'is-active': !isEn }"
        @click="switchLanguage(false)"
      >
        简体中文
      </button>
      <button
        type="button"
        class="mc-screen-lang-opt"
        :class="{ 'is-active': isEn }"
        @click="switchLanguage(true)"
      >
        English
      </button>
    </div>
  </div>
</template>
