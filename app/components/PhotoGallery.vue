<script setup lang="ts">
const photos = [
  { file: 'cafe', alt: 'Julian in a blue shirt at a café', ratio: 591 / 1048 },
  { file: 'canada', alt: 'Julian in front of Canadian flags', ratio: 961 / 1280 },
  { file: 'trail', alt: 'Julian on a sunny trail', ratio: 2048 / 1536 },
]

const index = ref(0)
const current = computed(() => photos[index.value]!)
const strip = ref<HTMLElement>()
const viewer = ref<HTMLDialogElement>()
let touchStart: Touch | undefined

function advance(direction: number) {
  index.value = (index.value + direction + photos.length) % photos.length
  if (strip.value?.contains(document.activeElement)) focusPhoto()
}

function focusPhoto() {
  strip.value?.querySelectorAll('button')[index.value]?.focus({ preventScroll: true })
}

function select(i: number) {
  if (i === index.value) viewer.value?.showModal()
  else index.value = i
}

function swipe(event: TouchEvent) {
  const end = event.changedTouches[0]
  if (!end || !touchStart || event.touches.length) return
  const dx = end.clientX - touchStart.clientX
  const dy = end.clientY - touchStart.clientY
  if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) {
    if (event.cancelable) event.preventDefault()
    advance(dx > 0 ? -1 : 1)
  }
}
</script>

<template>
  <div class="gallery" role="group" aria-label="Photos of Julian"
    @keydown.left.prevent="advance(-1)" @keydown.right.prevent="advance(1)"
    @touchstart.passive="touchStart = $event.touches.length === 1 ? $event.touches[0] : undefined"
    @touchend="swipe">
    <div ref="strip" class="strip">
      <button v-for="(photo, i) in photos" :key="photo.file" type="button"
        class="panel" :class="[photo.file, { active: index === i }]"
        :aria-label="(index === i ? 'Enlarge photo' : 'Show photo') + ' of ' + photo.alt"
        :aria-current="index === i" :aria-haspopup="index === i ? 'dialog' : undefined"
        @click="select(i)">
        <img :src="`/images/${photo.file}.webp`" :alt="photo.alt" loading="lazy" draggable="false">
        <span aria-hidden="true">0{{ i + 1 }}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M14 4h6v6m0-6-6.5 6.5M10 20H4v-6m0 6 6.5-6.5" />
        </svg>
      </button>
    </div>

    <dialog ref="viewer" aria-label="Photo viewer" @close="focusPhoto">
      <button type="button" class="close" aria-label="Close photo viewer" autofocus @click="viewer?.close()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
      </button>
      <div class="stage" @click.self="viewer?.close()">
        <button type="button" class="full" aria-label="Close enlarged photo"
          :style="{ '--ratio': current.ratio }" @click="viewer?.close()">
          <img :key="current.file" :src="`/images/${current.file}.webp`" :alt="current.alt"
            loading="lazy" draggable="false">
        </button>
      </div>
      <div class="controls">
        <button type="button" aria-label="Previous photo" @click="advance(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
        </button>
        <span aria-live="polite"><span class="sr-only">{{ current.alt }}. </span>0{{ index + 1 }} / 0{{ photos.length }}</span>
        <button type="button" aria-label="Next photo" @click="advance(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
        </button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.gallery {
  container-type: inline-size;
  min-width: 0;
  touch-action: pan-y pinch-zoom;
}
.strip {
  display: flex;
  gap: clamp(7px, 1.8cqw, 14px);
  aspect-ratio: 1.14;
  scroll-margin-top: 85px;
}
.panel {
  flex: 1 1 0;
  scroll-margin-top: 85px;
  min-width: 0;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: clamp(10px, 2.5cqw, 18px);
  color: white;
  background-color: var(--line);
  transition: flex-grow .7s cubic-bezier(.65, 0, .2, 1);
}
.active { flex-grow: 4.6; cursor: zoom-in; }
.panel:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
img { width: 100%; height: 100%; object-fit: cover; }
.panel img {
  position: absolute;
  top: 0;
  object-position: var(--focus) center;
  transition: object-position .72s ease, filter .6s, scale .75s var(--ease);
}
/* The café original includes black bands above and below the exposure. */
.cafe img { height: 122.2%; top: -11.1%; }
.cafe { --focus: 54%; --edge: 100%; }
.canada { --focus: 45%; --edge: 77%; }
.trail { --focus: 42%; --edge: 95%; }
.panel:not(.active) img {
  object-position: var(--edge) center;
  filter: brightness(.78) saturate(.86);
}
.panel::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 76%, #080f1c8f);
}
.panel span, .panel svg {
  position: absolute;
  z-index: 1;
  bottom: clamp(14px, 3.6cqw, 28px);
}
.panel span {
  left: clamp(10px, 3.6cqw, 28px);
  font-size: clamp(13px, 2.3cqw, 17px);
  line-height: 1;
  font-weight: 540;
  font-variant-numeric: tabular-nums;
}
svg { width: 22px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linejoin: round; stroke-linecap: round; }
.panel svg { right: 3.6cqw; opacity: 0; transition: opacity .18s, scale .35s var(--ease); }
.active svg { opacity: 1; transition-delay: .42s, 0s; }
@media (max-width: 350px) {
  .panel { min-width: 44px; }
}
@media (hover: hover) {
  .panel:hover img { filter: none; scale: 1.035; }
  .active:hover svg { scale: 1.2; }
}

:global(html:has(#about dialog[open])) { overflow: hidden; }
dialog {
  --space: max(14px, 3.5vw);
  max-width: none;
  max-height: none;
  width: 100%;
  height: 100dvh;
  border: 0;
  overflow: hidden;
  background: transparent;
  color: white;
  touch-action: pan-y pinch-zoom;
}
dialog[open] { display: grid; grid-template-rows: 74px 1fr 74px; }
dialog::backdrop { background: #040811f2; backdrop-filter: blur(16px); }
.stage { display: grid; place-items: center; min-height: 0; padding-inline: var(--space); }
.full {
  position: relative;
  width: min(100%, (100dvh - 148px) * var(--ratio));
  aspect-ratio: var(--ratio);
  border-radius: 8px;
  overflow: hidden;
  cursor: zoom-out;
}
.full img { position: absolute; inset: 0; animation: reveal .24s var(--ease); }
@keyframes reveal { from { opacity: .5; scale: .99; } }
.close { align-self: center; justify-self: end; margin-right: var(--space); }
.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  font-variant-numeric: tabular-nums;
  font-size: 14px;
}
.close, .controls button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 44px;
  border-radius: 24px;
  transition: background-color .2s;
}
.close:hover, .controls button:hover { background: #fff2; }
</style>
