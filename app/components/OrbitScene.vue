<script setup lang="ts">
import type { createOrbit } from '~/scene/orbit'

const props = defineProps<{ night: boolean, active: number }>()
const motion = useSceneMotion()
const canvas = ref<HTMLCanvasElement>()
let anchors: HTMLElement[]
const ready = ref(false)
let orbit: Awaited<ReturnType<typeof createOrbit>>
let intersection: IntersectionObserver
let sizes: ResizeObserver
let frame = 0, last = 0, time = 0
let x = 0, y = 0, targetX = 0, targetY = 0
let quality = 1, slow = 0
let visible = false, started = false, destroyed = false

function resize() {
  orbit?.resize(anchors, quality)
  resume()
}
function draw(now: number) {
  if (!visible || document.hidden || !orbit) return
  if (motion.value) frame = requestAnimationFrame(draw)
  if (last && now-last < 1000/30-1) return
  const dt = last ? Math.min(.12, (now-last)/1000) : 0
  last = now
  if (motion.value) {
    time += dt
    const ease = 1 - Math.exp(-dt*3)
    x += (targetX-x)*ease
    y += (targetY-y)*ease
    slow = dt > .06 ? slow+1 : Math.max(0, slow-1)
    if (slow >= 12 && quality > .63) {
      quality *= .78
      slow = 0
      orbit.resize(anchors, quality)
    }
  } else {
    x = y = 0
  }
  ready.value = orbit.draw(time, props.night, x, y, motion.value ? props.active : -1, motion.value ? dt : 1)
}
function resume() {
  cancelAnimationFrame(frame)
  last = 0
  if (visible && orbit && !document.hidden) frame = requestAnimationFrame(draw)
}
function point(event: PointerEvent) {
  if (!motion.value || !visible || event.pointerType !== 'mouse') return
  targetX = event.clientX / window.innerWidth * 2 - 1
  targetY = 1 - event.clientY / window.innerHeight * 2
}
onMounted(() => {
  const element = canvas.value!
  intersection = new IntersectionObserver(async ([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible && !started) {
      started = true
      try {
        const { createOrbit } = await import('~/scene/orbit')
        if (destroyed) return
        orbit = await createOrbit(element)
        if (destroyed) return orbit?.dispose()
        resize()
      } catch {
        // Keep the pre-rendered planet if textures or WebGL could not load.
      }
    } else resume()
  }, { rootMargin: '150px' })
  sizes = new ResizeObserver(resize)
  sizes.observe(element)
  const section = element.closest('section')!
  anchors = Array.from(section.querySelectorAll<HTMLElement>('[data-orbit]'))
  for (const anchor of anchors) sizes.observe(anchor)
  sizes.observe(section.querySelector('.contact-copy')!)
  intersection.observe(element)
  window.addEventListener('pointermove', point, { passive: true })
  document.addEventListener('visibilitychange', resume)
})
watch([motion, () => props.night], resume)
onBeforeUnmount(() => {
  destroyed = true
  cancelAnimationFrame(frame)
  intersection.disconnect()
  sizes.disconnect()
  window.removeEventListener('pointermove', point)
  document.removeEventListener('visibilitychange', resume)
  orbit?.dispose()
})
</script>

<template>
  <canvas ref="canvas" class="space" :class="{ ready }" aria-hidden="true"
    @webglcontextlost="ready = false" @webglcontextrestored="resume" />
</template>

<style scoped>
.space {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  opacity: 0;
}
.ready { opacity: 1; }
</style>
