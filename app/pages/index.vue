<script setup lang="ts">
const dayStart = 6
const nightStart = 18
const night = ref(false)

let clock: number

// Set the palette before the first paint, without using the server's timezone.
if (import.meta.server) {
  useHead({
    script: [{
      innerHTML: `{const h = new Date().getHours(); if (h < ${dayStart} || h >= ${nightStart}) document.documentElement.dataset.theme = 'night'}`,
    }],
  })
}

function updateTime() {
  window.clearTimeout(clock)
  const now = new Date()
  const hour = now.getHours()
  night.value = hour < dayStart || hour >= nightStart
  // Check on minute boundaries so timezone changes take effect in an open tab.
  if (!document.hidden) clock = window.setTimeout(updateTime, 60000 - now.getTime() % 60000)
}

onMounted(() => {
  updateTime()
  document.addEventListener('visibilitychange', updateTime)
})

onBeforeUnmount(() => {
  window.clearTimeout(clock)
  document.removeEventListener('visibilitychange', updateTime)
})

useHead(() => ({
  title: "Julian Seitz",
  htmlAttrs: { lang: 'en', 'data-theme': night.value ? 'night' : 'day' },
  meta: [
    {
      name: "description",
      content:
        "I'm Julian Seitz, a passionate software developer. Welcome to my personal website where I share my projects, skills, and experiences.",
    },
    {
      name: "theme-color",
      content: night.value ? "#03091b" : "#78b5d8",
    },
  ],
  link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
}))
</script>

<template>
  <div id="top">
    <NavigationBar />
    <main>
      <HeroSection :night="night" />
      <AboutMeSection />
    </main>
    <footer>
      <div class="site-shell">
        <p>Julian Seitz © {{ new Date().getFullYear() }}. All rights reserved.</p>
        <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </div>
</template>

<style scoped>
main {
  --opening: max(380px, 100svh);
  position: relative;
  isolation: isolate;
  overflow: clip;
  background: #071b22;
}
footer {
  background: #040816;
  color: #becde0;
  font-size: clamp(.8125rem, 1.05vw, 1.1rem);
}
footer div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #a4c6ec35;
  gap: 20px;
  padding-block: 12px max(12px, env(safe-area-inset-bottom));
}
footer a {
  display: inline-flex;
  align-items: center;
  gap: .55em;
  min-height: 44px;
  color: #f6faff;
  white-space: nowrap;
  font-weight: 520;
}
footer span { font-size: 1.26em; transition: transform .3s var(--ease); }
footer a:hover span { transform: translateY(-3px); }
@media (max-width: 500px) {
  footer div { padding-block: 8px max(8px, env(safe-area-inset-bottom)); }
  footer p { max-width: 12em; }
}
</style>
