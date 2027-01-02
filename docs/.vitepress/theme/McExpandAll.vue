<script setup lang="ts">
import { useData, useRoute } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const { lang } = useData()
const route = useRoute()
const total = ref(0)
const openCount = ref(0)

const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const getDetails = (): HTMLDetailsElement[] => {
  if (typeof document === 'undefined') return []
  // 严格限定在唯一主内容区 #VPContent 内，避免统计到活塞切页转场克隆的旧页面 <details>
  const vpContent = document.getElementById('VPContent')
  if (!vpContent) return []
  return Array.from(vpContent.querySelectorAll<HTMLDetailsElement>('.vp-doc details'))
}

const syncCounts = () => {
  const list = getDetails()
  total.value = list.length
  openCount.value = list.filter((el) => el.open).length
}

const toggleAll = () => {
  const list = getDetails()
  if (list.length === 0) return
  const shouldOpen = openCount.value < total.value
  list.forEach((el) => {
    el.open = shouldOpen
  })
  syncCounts()
}

watch(
  () => route.path,
  () => {
    nextTick(syncCounts)
  },
)

onMounted(() => {
  syncCounts()
  document.addEventListener('toggle', syncCounts, true)
})

onUnmounted(() => {
  document.removeEventListener('toggle', syncCounts, true)
})
</script>

<template>
  <div v-if="total > 1" class="mc-expand-bar">
    <span class="mc-expand-count">
      {{ isEn ? `Expanded ${openCount} / ${total}` : `已展开 ${openCount} / ${total} 项` }}
    </span>
    <button type="button" class="mc-expand-btn" @click="toggleAll">
      {{
        openCount < total
          ? isEn
            ? 'Expand all'
            : '展开全部'
          : isEn
            ? 'Collapse all'
            : '收起全部'
      }}
    </button>
  </div>
</template>
