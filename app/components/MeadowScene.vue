<script setup lang="ts">
defineProps<{ wide?: boolean }>()
</script>

<template>
  <div class="scene" :class="{ meadow: !wide }">
    <div class="panorama">
      <div class="landscape">
        <picture v-for="mode in ['day', 'night']" :key="mode" :class="mode"
          :style="{ '--landscape': `url(/images/meadow-${mode}.webp)` }">
          <source v-if="!wide" media="(max-aspect-ratio: 2/3)"
            :srcset="`/images/portrait-${mode}.webp`" width="852" height="1846" />
          <img alt="" :src="`/images/meadow-${mode}.webp`" width="1672" height="941"
            :loading="!wide ? 'eager' : 'lazy'"
            :fetchpriority="!wide && mode === 'day' ? 'high' : 'low'" />
        </picture>
      </div>
      <span v-for="i in 16" :key="i" class="mote" aria-hidden="true"
        :style="{ left: (i * 37 % 100) + '%', bottom: (i * 11 % 34) + '%',
          animationDelay: -i * 2.73 + 's', animationDuration: 7 + (i % 5) + 's' }" />
      <slot />
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  container-type: size;
  background: var(--sky);
  transition: background-color .55s;
  pointer-events: none;
}
.panorama {
  /* Keep the artwork and its interactive layer in a single coordinate system. */
  --width: clamp(100cqw, 169cqh, 128cqw);
  position: absolute;
  width: var(--width);
  aspect-ratio: 1672/941;
  right: calc((100cqw - var(--width)) * .25);
  bottom: min(0px, 50cqh - var(--width) * .2814);
}
.landscape, picture, img { position: absolute; inset: 0; width: 100%; height: 100%; }
.night { opacity: 0; transition: opacity .7s ease; }
[data-theme="night"] .night { opacity: 1; }
.scene::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 18%;
  background: linear-gradient(transparent, rgba(10, 20, 7, .42));
}

.mote {
  position: absolute;
  background: #fffadd;
  width: 3px;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0 5px #fff3ab;
  opacity: 0;
  animation: drift linear infinite;
}
.mote:nth-of-type(3n) { width: 5px; filter: blur(1.2px); }
.mote:nth-of-type(2n) { width: 2px; }
[data-theme="night"] .mote { background: #fff298; box-shadow: 0 0 5px 2px #ffd130, 0 0 16px 5px #ffda4080; }
@keyframes drift {
  0% { transform: translate(-2cqw, 3cqh); opacity: 0; }
  25% { opacity: .85; }
  55% { transform: translate(3cqw, -5cqh); opacity: .26; }
  70% { opacity: .72; }
  100% { transform: translate(7cqw, -13cqh); opacity: 0; }
}

/* Blend a sky extension above the landscape on tall screens. */
@container (aspect-ratio < 16/9) {
  .landscape { mask-image: linear-gradient(transparent, #000 17%); }
}
@container (aspect-ratio < 11/10) {
  .panorama { --width: clamp(128cqw, 116cqh, 210cqw); right: -6cqw; }
}
@container (aspect-ratio < 3/4) {
  .panorama { right: -10cqw; }
}
@media (max-aspect-ratio: 2/3) {
  .meadow .panorama {
    width: max(100cqw, 46.2cqh);
    height: clamp(100cqh, 216.67cqw, 110cqh);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  .meadow .landscape { mask-image: none; }
}
@container (aspect-ratio > 19/10) {
  .panorama { --width: 190cqh; bottom: -3.5cqh; right: 0; }
  /* On ultra-wide displays extend just the distant hills, leaving the subject undistorted. */
  picture::before {
    content: "";
    position: absolute;
    right: 60%;
    height: 100%;
    width: calc(100cqw - 60% + 1px);
    background: var(--landscape) left / 250% 100%;
  }
  picture img { clip-path: inset(0 0 0 calc(40% - 1px)); }
}
</style>
