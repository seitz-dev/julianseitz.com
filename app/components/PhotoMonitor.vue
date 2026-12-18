<script setup lang="ts">
const photos = [
  { file: 'julian', alt: 'Julian smiling in a white shirt' },
  { file: 'trail', alt: 'Julian on a sunny trail' },
  { file: 'canada', alt: 'Julian in front of Canadian flags' },
]

const index = ref(0)
let startX = 0

function tilt(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const monitor = event.currentTarget as HTMLElement
  const rect = monitor.getBoundingClientRect()
  const pitch = (0.5 - (event.clientY - rect.top) / rect.height) * 12
  const yaw = ((event.clientX - rect.left) / rect.width - 0.5) * 16
  monitor.style.transform = `perspective(900px) rotateX(${pitch}deg) rotateY(${yaw}deg)`
}

function advance(direction: number) {
  index.value = (index.value + direction + photos.length) % photos.length
}

function pickUp(event: PointerEvent) {
  if (event.button !== 0 || !event.isPrimary) return
  const screen = event.currentTarget as HTMLElement
  screen.setPointerCapture(event.pointerId)
  startX = event.clientX
}

function release(event: PointerEvent) {
  const screen = event.currentTarget as HTMLElement
  if (screen.hasPointerCapture(event.pointerId)) advance(event.clientX - startX > 35 ? -1 : 1)
}
</script>

<template>
  <div role="group" aria-label="Photos of Julian" class="gallery"
    @keydown.left.prevent="advance(-1)" @keydown.right.prevent="advance(1)">
    <div class="monitor" @pointermove="tilt" @pointerleave="($event.currentTarget as HTMLElement).style.transform = ''">
      <button type="button" class="screen" aria-label="Next photo"
        @pointerdown="pickUp" @pointerup="release" @click="!$event.detail && advance(1)">
        <img v-for="(photo, i) in photos" :key="photo.file" v-show="i === index"
          :src="`/images/${photo.file}.webp`" loading="lazy" draggable="false" :alt="photo.alt" />
      </button>
      <div class="panel" aria-hidden="true">
        <span class="led" />
        <span class="drive" />
      </div>
    </div>
    <div class="controls">
      <button type="button" @click="advance(-1)" aria-label="Previous photo">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
      </button>
      <span aria-live="polite" class="sr-only">{{ photos[index]?.alt }}, {{ index + 1 }} of {{ photos.length }}</span>
      <span v-for="i in photos.length" :key="i" aria-hidden="true" class="dot" :class="{ on: index + 1 === i }" />
      <button type="button" @click="advance(1)" aria-label="Next photo">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.gallery { width: min(100%, 440px); justify-self: center; position: relative; isolation: isolate; }
.gallery::before {
  content: '';
  position: absolute;
  inset: -30%;
  background: radial-gradient(ellipse, color-mix(in srgb, var(--accent) 20%, transparent), transparent 68%);
  z-index: -1;
  pointer-events: none;
}
[data-theme="night"] .monitor {
  background: linear-gradient(140deg, #adc5dd, #5d7287 68%, #4c647b);
  box-shadow: inset 2px 3px 4px #e5f3ff, inset -3px -4px 6px #132c4270,
    0 5px 0 #314359, 0 7px 0 #1d3147, 0 24px 30px -10px #03071f61;
}
[data-theme="night"] .screen::before {
  background: linear-gradient(145deg, #31495d, #6d85a0 40%, #c2d4e4 78%);
  box-shadow: 1px 2px 2px #c2d4e4, -1px -2px 2px #27425a6b;
}
@media (prefers-reduced-motion: reduce) {
  .monitor { transform: none !important; }
}
.monitor {
  transition: transform .55s var(--ease);
  position: relative;
  padding: 8% 8% 0;
  border-radius: 7% / 6%;
  background: linear-gradient(140deg, #f7f2de, #ded7c2 68%, #cfc5ab);
  box-shadow: inset 2px 3px 4px #fffdf5, inset -3px -4px 6px #897e6b70,
    0 5px 0 #aba28c, 0 7px 0 #918975, 0 24px 30px -10px #2e281b45;
}
.screen {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1.1;
  border-radius: 11% / 12%;
  background: #151918;
  touch-action: pan-y pinch-zoom;
  cursor: pointer;
  isolation: isolate;
}
.screen::before {
  content: "";
  position: absolute;
  inset: -4%;
  z-index: -1;
  border-radius: 7%;
  background: linear-gradient(145deg, #736852, #bbb199 40%, #faf6e8 78%);
  box-shadow: 1px 2px 2px #fffbe8, -1px -2px 2px #958a746b;
}
.screen img, .screen::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}
.screen img { object-fit: cover; animation: tune-in .38s var(--ease); }
.screen img:last-child { object-position: 50% 35%; }
.screen::after {
  content: "";
  background:
    radial-gradient(ellipse 28% 18% at 11% 10%, #fffa, transparent),
    linear-gradient(150deg, #d9fcff22, transparent 42%),
    repeating-linear-gradient(transparent 0 2px, #040b1e1a 2px 3px);
  box-shadow: inset 0 0 17px 6px #09100fa6, inset 0 0 1px 4px #080e12;
}
@keyframes tune-in {
  from { opacity: .3; filter: brightness(1.6); }
}
.panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11% 1% 9%;
}
.led {
  width: 2.4%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #87f390;
  box-shadow: 0 0 0 2px #888271, inset 1px 1px 1px #316234, 0 0 6px #85fc6977;
}
.drive {
  width: 41%;
  aspect-ratio: 16;
  border-radius: 2px;
  background: #302f27;
  box-shadow: inset 0 3px 3px #10100f, 0 2px 1px #fffbed, 0 -2px 1px #958b73;
}
.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}
.controls button { margin-inline: 4px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; }
.controls button:hover { background: var(--line); }
.controls svg { width: 22px; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; fill: none; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--line); transition: background .3s, width .3s; }
.on { width: 18px; border-radius: 6px; background: var(--accent); }
</style>
