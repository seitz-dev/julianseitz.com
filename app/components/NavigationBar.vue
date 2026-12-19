<script setup lang="ts">
const scrolled = ref(false)
const inSpace = ref(false)
let contact: HTMLElement | null

function updateHeader() {
  scrolled.value = window.scrollY > 32
  inSpace.value = !!contact && contact.getBoundingClientRect().top <= 38
}

onMounted(() => {
  contact = document.getElementById('contact')
  updateHeader()
  window.addEventListener('scroll', updateHeader, { passive: true })
  window.addEventListener('resize', updateHeader)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateHeader)
  window.removeEventListener('resize', updateHeader)
})
</script>

<template>
  <header :class="{ scrolled, 'in-space': inSpace }">
    <a href="#top" class="wordmark" aria-label="Julian Seitz">
      <svg viewBox="0 0 57 36" fill="currentColor" aria-hidden="true">
        <g transform="translate(6 1) skewX(-9)">
          <path d="M15 0H25V21C25 29 20 34 12 34 4 34 0 30 0 22v-3H10v3c0 3 1 4 2.5 4S15 25 15 22Z" />
          <path d="M41 11c-.2-2.3-1.3-3.6-4.1-3.6-2.2 0-3.5 1-3.5 2.4 0 1.6 1.2 2.3 6.3 3.4C47 14.8 51 17.6 51 23.5 51 30.4 45 34 37 34c-8.9 0-14-4.5-14-11.5h9.5c.3 3 2 4.2 5 4.2 2.4 0 3.9-.9 3.9-2.5s-1.1-2.5-6.5-3.8C28 19 24 16.5 24 10.7 24 4 29.4 0 37 0c8.4 0 13 4.3 13 11Z" transform="translate(1 0)" />
        </g>
      </svg>
    </a>

    <nav aria-label="Primary navigation">
      <a class="bio" href="#about">About</a>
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
.in-space {
  --ink: #f6faff;
  color: var(--ink);
  background-color: #03061654;
  backdrop-filter: blur(10px);
}

.wordmark { display: flex; align-items: center; min-height: 44px; }
.wordmark svg { width: clamp(40px, 3.3vw, 62px); }
nav { display: flex; gap: clamp(22px, 2.6vw, 52px); align-items: center; font-size: clamp(16px, 1.18vw, 22px); }

.pill-link {
  color: var(--ink);
  background: #ffffff09;
  border: 1px solid color-mix(in srgb, currentColor 48%, transparent);
  font-weight: 500;
  padding: .74em 1.4em;
}
.pill-link:hover { background: #ffffff22; }

.bio {
  display: grid;
  align-content: center;
  min-height: 44px;
  position: relative;
  letter-spacing: -.018em;
  font-weight: 480;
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
  .bio:hover::after { transform: none; }
}

@media (max-width: 700px), (max-height: 530px) {
  header { padding-block: 14px; }
  .scrolled { padding-block: 6px; }
  nav { font-size: 15px; gap: 18px; }
  .wordmark svg { width: 40px; }
  .pill-link { padding: .76em 1.15em; gap: .4em; }
}
</style>
