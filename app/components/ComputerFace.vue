<script setup lang="ts">
defineProps<{ contact?: boolean }>()
const screen = ref<HTMLButtonElement>()
const happy = ref(false)
let timer: ReturnType<typeof setTimeout>

function react() {
  clearTimeout(timer)
  happy.value = true
  timer = setTimeout(() => { happy.value = false }, 1800)
}

function look(event: PointerEvent) {
  if (!screen.value || event.pointerType === 'touch') return
  const { left, top, width, height } = screen.value.getBoundingClientRect()
  const x = (event.clientX - left - width / 2) / window.innerWidth
  const y = (event.clientY - top - height / 2) / window.innerHeight
  screen.value.style.setProperty('--look-x', x * 14 + '%')
  screen.value.style.setProperty('--look-y', y * 14 + '%')
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('pointermove', look, { passive: true })
  }
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  window.removeEventListener('pointermove', look)
})
</script>

<template>
  <button type="button" class="screen" :class="{ contact }" ref="screen" aria-label="Say hi to the computer" @click="react">
    <svg viewBox="0 0 24 22" fill="currentColor" aria-hidden="true">
      <template v-if="contact ? happy : !happy">
        <g class="eyes">
          <path d="M5 2h3v7H5zm11 0h3v7h-3z" />
        </g>
        <path d="M1 12h3v3h3v2h10v-2h3v-3h3v4h-2v2h-3v2H6v-2H3v-2H1z" />
      </template>
      <path v-else class="heart"
        d="M2 4h2V2h6v2h4V2h6v2h2v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2v-2H0V6h2z" />
    </svg>
  </button>
</template>

<style scoped>
.screen {
  position: absolute;
  left: 61.9%;
  top: 28%;
  width: 15.45%;
  height: 25%;
  border-radius: 15%;
  transform: skew(-4deg, -4deg);
  display: grid;
  place-items: center;
  pointer-events: auto;
  color: #a1ffb1;
  background: radial-gradient(#80ff9430, transparent 72%);
}
.screen::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: repeating-linear-gradient(transparent 0 2px, #05120933 2px 3px);
}
@media (max-aspect-ratio: 2/3) {
  .screen:not(.contact) { left: 39%; top: 53.7%; width: 29.4%; height: 12%; }
}
svg {
  width: 49%;
  filter: drop-shadow(0 0 3px #74ff92a8) drop-shadow(0 0 11px #37ff7b55);
  transform: translate(var(--look-x, 0%), var(--look-y, 0%));
  transition: transform .55s var(--ease);
}
.eyes { transform-origin: 50% 25%; animation: blink 5.8s infinite; }
.heart { color: #ff8e92; transform-origin: center; animation: beat .8s infinite; }
.screen:has(.heart) { background: radial-gradient(#ff78742e, transparent 72%); }
.screen:has(.heart) svg { filter: drop-shadow(0 0 6px #ff6b75a8); }
@keyframes beat { 40% { transform: scale(.9); } 60% { transform: scale(1.06); } }
@keyframes blink {
  0%, 37%, 40%, 91%, 94%, 100% { transform: scaleY(1); }
  38.5%, 92.5% { transform: scaleY(.12); }
}
@media (hover: hover) {
  .screen:hover svg { transform: scale(1.12); }
}
</style>
