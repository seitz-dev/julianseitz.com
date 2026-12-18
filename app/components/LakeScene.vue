<script setup lang="ts">
import { createLandscape } from '~/scene/landscape'

const props = defineProps<{ night: boolean, contact?: boolean }>()
const motion=useSceneMotion()
const canvas = ref<HTMLCanvasElement>()
const lights = ref(props.night)

onMounted(() => {
  const element = canvas.value!
  const context = element.getContext('2d', { alpha: false })
  if (!context) return
  const ctx = context

  let draw: ReturnType<typeof createLandscape> | undefined
  let frame = 0
  let visible = false
  let last = 0
  let time = 0
  let timer: number

  function animate(now: number) {
    if (!draw || document.hidden || !visible) return
    if (now - last >= 1000 / 30 - 1 || !last) {
      if(motion.value)time += Math.min((now - last) / 1000, .1)
      draw(time, lights.value)
      last = now
    }
    if (motion.value) frame = requestAnimationFrame(animate)
  }

  function resume() {
    cancelAnimationFrame(frame)
    last = 0
    frame = requestAnimationFrame(animate)
  }

  function resolution() {
    return Math.min(window.devicePixelRatio, 2, Math.sqrt(2600000 / (element.clientWidth * element.clientHeight)))
  }

  function build() {
    if (!visible) return
    const w = element.clientWidth
    const h = element.clientHeight
    if (!w || !h) return
    const ratio = resolution()
    element.width = Math.round(w * ratio)
    element.height = Math.round(h * ratio)
    draw = createLandscape(ctx, props.night, !!props.contact)
    resume()
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (!visible) cancelAnimationFrame(frame)
    else if (!draw) build()
    else resume()
  })
  intersection.observe(element)
  const resize = new ResizeObserver(() => {
    clearTimeout(timer)
    if (!visible) draw = undefined
    else if (element.width !== Math.round(element.clientWidth * resolution()) ||
      element.height !== Math.round(element.clientHeight * resolution())) {
      timer = window.setTimeout(build, 150)
    }
  })
  resize.observe(element)
  watch(() => props.night, () => {
    lights.value = props.night
    draw = undefined
    build()
  })
  watch(lights, resume)
  document.addEventListener('visibilitychange', resume)
  watch(motion, resume)
  onBeforeUnmount(() => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    intersection.disconnect()
    resize.disconnect()
    document.removeEventListener('visibilitychange', resume)
  })
})
</script>

<template>
  <div class="scene" :class="{ contact }">
    <canvas ref="canvas" aria-hidden="true" />
    <button class="cabin" type="button" aria-label="Cabin lights" :aria-pressed="lights"
      :title="lights ? 'Turn off cabin lights' : 'Turn on cabin lights'" @click="lights = !lights" />
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  z-index: -1;
  container-type: size;
  background: var(--sky);
}
canvas { width: 100%; height: 100%; }
.scene::after {
  content: '';
  pointer-events: none;
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 47% 40% at 22% 37%, #020a20cb, transparent),
    linear-gradient(0deg, #0209138f, transparent 16%);
}
[data-theme="day"] .scene::after {
  background: radial-gradient(ellipse 54% 42% at 20% 36%, #d7f0ff96, transparent);
}
.cabin {
  --size: min(122cqw, 100cqh);
  position: absolute;
  left: 79%;
  top: calc(70.8% - var(--size) * .018);
  transform: translate(-38%, -50%);
  width: max(46px, var(--size) * .133);
  height: max(44px, var(--size) * .1);
  border-radius: 18%;
}
@container (aspect-ratio < 103/100) {
  .scene::after {
    background: radial-gradient(ellipse 90% 28% at 48% 32%, #050e27d4, transparent);
  }
  [data-theme="day"] .scene::after {
    background: radial-gradient(ellipse 90% 28% at 48% 32%, #f1faff73, transparent);
  }
  .cabin {
    left: 77.4%;
    top: calc(74.8% - var(--size) * .018);
  }
}
</style>
