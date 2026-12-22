<script setup lang="ts">
const photos = [
  { file: 'cafe', alt: 'Julian in a blue shirt at a café', ratio: 591 / 1048 },
  { file: 'canada', alt: 'Julian in front of Canadian flags', ratio: 961 / 1280 },
  { file: 'trail', alt: 'Julian on a sunny trail', ratio: 2048 / 1536 },
]

const index = ref(0)
const current = computed(() => photos[index.value]!)
const direction = ref(1)
const viewer = ref<HTMLDialogElement>()
let touchStart: Touch | undefined

function advance(step: number) {
  direction.value = step
  index.value = (index.value + step + photos.length) % photos.length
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
    <div class="portrait">
      <div class="print">
        <button type="button" class="enlarge" :aria-label="'Enlarge photo of ' + current.alt"
          aria-haspopup="dialog" @click="viewer?.showModal()">
          <Transition :name="direction > 0 ? 'forward' : 'reverse'">
            <span :key="current.file" class="face">
              <img :src="`/images/${current.file}.webp`" :alt="current.alt" draggable="false">
            </span>
          </Transition>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M14 4h6v6m0-6-6.5 6.5M10 20H4v-6m0 6 6.5-6.5" />
          </svg>
        </button>
      </div>
    </div>
    <div class="controls">
      <button type="button" aria-label="Previous photo" @click="advance(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
      </button>
      <span aria-live="polite" class="sr-only">{{ current.alt }}, {{ index+1 }} of {{ photos.length }}</span>
      <div class="track" aria-hidden="true"><i :style="{ translate: index*100+'% 0' }" /></div>
      <button type="button" aria-label="Next photo" @click="advance(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
      </button>
    </div>
    <dialog ref="viewer" aria-label="Photo viewer">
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
.portrait { position: relative; aspect-ratio: 4 / 5; }
/* Let the browser scroll the print, hit target and controls together.
   Only changing photos animates the two faces. */
.print {
  position: absolute;
  inset: 0;
  rotate: 4deg;
}
.enlarge {
  position: absolute;
  inset: 0;
  width: 100%;
  color: white;
  cursor: zoom-in;
  perspective: 230cqw;
}
.face {
  position: absolute;
  inset: 0;
  padding: 5.5% 4% 11%;
  backface-visibility: hidden;
  border-radius: .6cqw;
  background: linear-gradient(155deg, #fffbef, #e7dfcf 82%, #c6bdae);
  box-shadow: inset 0 1px #ffffff87, 0 .34cqw .15cqw #807767,
    .6cqw 1.3cqw 1.7cqw #0b140993, 2.5cqw 2.8cqw 5cqw #0811087a;
}
[data-theme="night"] .face {
  background: linear-gradient(155deg, #dce7ff, #b4c6e4 75%, #8394ad);
  box-shadow: inset 0 1px #ffffff87, 0 .34cqw .15cqw #556579,
    .6cqw 1.3cqw 1.7cqw #0208169c, 2.5cqw 2.8cqw 5cqw #01061193;
}
.face img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 41% 39%;
}
.face::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, #fff1, transparent 48%, #57311708);
}
[data-theme="night"] .face::after {
  background: linear-gradient(115deg, #9dc1ff1a, #143a7921 70%, #0a234b35);
}
.enlarge:focus-visible { outline-offset: -5px; }
svg { fill: none; stroke: currentColor; stroke-width: 1.85; stroke-linejoin: round; stroke-linecap: round; width: 23px; }
.enlarge svg { position: absolute; right: 8%; top: 7%; filter: drop-shadow(0 1px 4px #000); }
.track { width: 96px; height: 3px; background: var(--line); }
.track i { height: 100%; display: block; width: calc(100%/3); background: currentColor; transition: translate .6s var(--ease); }
.gallery > .controls {
  margin: max(7cqw, 20px) auto 0;
  width: fit-content;
  background: #061729e6;
  box-shadow: inset 0 1px #ffffff30, 0 4px 15px #020e2329;
  color: white;
  --line: #ffffff45;
  border-radius: 30px;
  gap: 9px;
}
.gallery > .controls button:hover { background: var(--line); }
.forward-enter-active, .reverse-enter-active, .forward-leave-active, .reverse-leave-active {
  transition: transform .58s cubic-bezier(.42, 0, .25, 1);
}
.forward-enter-from, .reverse-leave-to { transform: rotateY(180deg); }
.reverse-enter-from, .forward-leave-to { transform: rotateY(-180deg); }
.enlarge:has(.forward-enter-active, .reverse-enter-active) svg { visibility: hidden; }
.full img { width: 100%; height: 100%; object-fit: cover; }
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
