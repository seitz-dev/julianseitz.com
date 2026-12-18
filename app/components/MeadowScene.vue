<script setup lang="ts">
import type { MeadowCue } from '~/scene/controls'

const inspecting=defineModel<boolean>('inspecting',{required:true})
const emit=defineEmits<{ sound:[cue:MeadowCue] }>()
const props = defineProps<{ night: boolean }>()
const motion=useSceneMotion()
const canvas = ref<HTMLCanvasElement>()
const unavailable = ref(false)
const ready = ref(false)
let cleanup: (() => void) | undefined
let destroyed = false
onMounted(async () => {
  const { createMeadow } = await import('~/scene/meadow')
  if (destroyed) return
  const element = canvas.value!
  const scene = createMeadow(element,{
    invalidate:()=>{ if(!motion.value)resume() },
    inspect:(open)=>{ inspecting.value=open },
    sound:(cue)=>emit('sound',cue),
  })
  if (!scene) {
    unavailable.value = true
    return
  }
  const meadow = scene
  let pointerX = 0, pointerY = 0, x = 0, y = 0, time = 0, previous = 0, frame = 0
  let night = Number(props.night)
  let visible = true
  let resize = true
  let slowFrames = 0
  let quality = 1

  function point(event: PointerEvent) {
    pointerX = event.clientX / window.innerWidth * 2 - 1
    pointerY = event.clientY / window.innerHeight * 2 - 1
  }
  function update(now: number) {
    if (document.hidden || !visible) return
    if (resize || now - previous >= 1000 / 60 - 1 || !previous) {
      const step = previous ? Math.min((now - previous) / 1000, .1) : 0
      previous = now
      // On slower GPUs, trade pixel density for smooth motion after sustained frame drops.
      slowFrames = step > .039 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames >= 18 && quality > .7) {
        slowFrames = 0
        quality *= .82
        resize = true
      }
      if (resize) {
        meadow.resize(quality)
        resize = false
      }
      if (!motion.value) {
        night = Number(props.night)
        x = y = 0
      } else {
        time += step
        night = props.night ? Math.min(1, night + step * 1.4) : Math.max(0, night - step * 1.4)
        x += (pointerX - x) * (1 - Math.exp(-step * 3.5))
        y += (pointerY - y) * (1 - Math.exp(-step * 3.5))
      }
      meadow.render(time, night, x, y, !motion.value ? 0 : window.scrollY / window.innerHeight, step, !motion.value, inspecting.value)
      ready.value = true
    }
    if (motion.value) frame = requestAnimationFrame(update)
  }

  function resume() {
    cancelAnimationFrame(frame)
    previous = 0
    frame = requestAnimationFrame(update)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if(!visible)inspecting.value=false
    resume()
  })
  const sizes = new ResizeObserver(() => {
    resize = true
    resume()
  })
  observer.observe(element)
  sizes.observe(element)
  const stop = watch([() => props.night, inspecting,motion], resume)
  window.addEventListener('pointermove', point, { passive: true })
  document.addEventListener('visibilitychange', resume)

  resume()
  cleanup = () => {
    cancelAnimationFrame(frame)
    stop()
    observer.disconnect()
    sizes.disconnect()
    window.removeEventListener('pointermove', point)
    document.removeEventListener('visibilitychange', resume)
    meadow.dispose()
  }
})
onBeforeUnmount(() => {
  destroyed = true
  cleanup?.()
})
</script>

<template>
  <LakeScene v-if="unavailable" :night="night" />
  <div v-else class="meadow">
    <canvas ref="canvas" :class="{ ready }" tabindex="-1" aria-label="Interactive meadow and computer" />
    <button type="button" data-part="display" :disabled="!ready" aria-label="Say hi to the computer"
      aria-description="Type on the screen after waking it. Enter shows a heart. Escape clears the display." />
    <button type="button" data-part="case" :disabled="!ready" aria-label="Inspect the computer" aria-pressed="false"
      aria-description="Use the arrow keys to look around. Press Escape to return." />
    <button type="button" data-part="power" :disabled="!ready" aria-label="Computer power" aria-pressed="true" />
    <button type="button" data-part="drive" :disabled="!ready" aria-label="Eject floppy disk" aria-pressed="false" />
    <button type="button" data-part="keyboard" :disabled="!ready" aria-label="Type on the computer" />
    <button type="button" data-part="mouse" :disabled="!ready" aria-label="Click the computer mouse" />
  </div>
</template>

<style scoped>
.meadow { position: absolute; inset: 0; z-index: -1; background: var(--sky); touch-action: pan-y pinch-zoom; user-select:none; }
canvas { width: 100%; height: 100%; opacity: 0; transition: opacity .5s; }
.ready { opacity: 1; }
button { position: absolute; top: 0; left: 0; border-radius: 12%; cursor:inherit; }
button:focus-visible{ outline-color:#52eaca; box-shadow:0 0 16px 8px #081a2a67; }
canvas:focus { outline:none; }
[data-part="mouse"] { touch-action:none; }
.meadow::after {
  position: absolute;
  content: '';
  inset: 82% 0 0;
  background: linear-gradient(transparent, #02101677);
  pointer-events: none;
}
</style>
