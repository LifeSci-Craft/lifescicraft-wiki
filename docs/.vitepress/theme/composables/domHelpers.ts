/**
 * 始终指向唯一真实正文容器 #VPContent，避免查询命中活塞切页转场浮层中的旧页面克隆。
 */
export function getDocRoot(): ParentNode {
  if (typeof document === 'undefined') {
    throw new Error('getDocRoot called during SSR')
  }
  return document.getElementById('VPContent') || document
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
