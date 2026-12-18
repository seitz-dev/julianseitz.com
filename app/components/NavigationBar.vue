<script setup lang="ts">
const props = defineProps<{ night: boolean }>()
const { playing, toggle } = useMeadowSound(toRef(props, 'night'))
const scrolled = ref(false)

function updateHeader() {
  scrolled.value = window.scrollY > 32
}

onMounted(() => {
  updateHeader()
  window.addEventListener('scroll', updateHeader, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', updateHeader))
</script>

<template>
  <header :class="{ scrolled }">
    <a href="#top" class="wordmark" aria-label="Julian Seitz">
      <svg viewBox="0 0 57 36" fill="currentColor" aria-hidden="true">
        <g transform="translate(6 1) skewX(-9)">
          <path d="M15 0H25V21C25 29 20 34 12 34 4 34 0 30 0 22v-3H10v3c0 3 1 4 2.5 4S15 25 15 22Z" />
          <path d="M41 11c-.2-2.3-1.3-3.6-4.1-3.6-2.2 0-3.5 1-3.5 2.4 0 1.6 1.2 2.3 6.3 3.4C47 14.8 51 17.6 51 23.5 51 30.4 45 34 37 34c-8.9 0-14-4.5-14-11.5h9.5c.3 3 2 4.2 5 4.2 2.4 0 3.9-.9 3.9-2.5s-1.1-2.5-6.5-3.8C28 19 24 16.5 24 10.7 24 4 29.4 0 37 0c8.4 0 13 4.3 13 11Z" transform="translate(1 0)" />
        </g>
      </svg>
    </a>

    <nav aria-label="Primary navigation">
      <button class="sound" type="button" aria-label="Ambient sound" :aria-pressed="playing"
        :title="playing ? 'Mute ambient sound' : 'Play ambient sound'" @click="toggle">
        <span v-for="n in 6" :key="n" />
      </button>
      <a class="bio" href="#about">Bio</a>
      <a class="pill-link" href="#contact">Contact <OutwardArrow /></a>
    </nav>
  </header>
</template>

<style scoped>
header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: clamp(20px, 3.8svh, 52px) var(--gutter);
  transition: padding .45s var(--ease), background-color .35s;
}

.scrolled {
  padding-block: 12px;
  backdrop-filter: blur(22px);
  background-color: color-mix(in srgb, var(--page) 82%, transparent);
}

.wordmark { display: flex; align-items: center; min-height: 44px; }
.wordmark svg { width: clamp(44px, 3.8vw, 68px); }
nav { display: flex; gap: clamp(22px, 2.6vw, 52px); align-items: center; font-size: clamp(16px, 1.18vw, 22px); }

.sound {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 44px;
  height: 44px;
  margin-right: -6px;
}
.sound span {
  width: 2px;
  height: .45em;
  border-radius: 4px;
  background: currentColor;
  transition: transform .35s var(--ease);
}
.sound span:nth-child(2) { height: .95em; animation-delay: -.3s; }
.sound span:nth-child(3) { height: 1.4em; animation-delay: -.6s; }
.sound span:nth-child(4) { height: .83em; animation-delay: -.4s; }
.sound span:nth-child(5) { height: 1.15em; animation-delay: -.2s; }
.sound span:nth-child(6) { animation-delay: -.5s; }
.sound[aria-pressed="true"] span {
  animation-name: play;
  animation-duration: .74s;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  color: #067443;
}
[data-theme="night"] .sound[aria-pressed="true"] span { color: #89ffab; }
@keyframes play {
  0% { transform: scaleY(.45); }
  48% { transform: scaleY(1.35); }
  100% { transform: scaleY(.65); }
}

.bio {
  display: grid;
  align-content: center;
  min-height: 44px;
  position: relative;
  letter-spacing: -.018em;
  font-weight: 550;
}
.bio::after {
  content: "";
  position: absolute;
  inset: auto 0 12% 0;
  height: 1.5px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform .35s var(--ease);
}
@media (hover: hover) {
  .sound:hover span { transform: scaleY(1.35); }
  .bio:hover::after { transform: none; }
}

@media (max-width: 700px), (max-height: 530px) {
  header { padding-block: 14px; }
  .scrolled { padding-block: 6px; }
  nav { font-size: 15px; gap: 18px; }
  .wordmark svg { width: 40px; }
  .pill-link { padding: .76em 1.15em; gap: .4em; }
  .sound { gap: 2.5px; }
}
</style>
