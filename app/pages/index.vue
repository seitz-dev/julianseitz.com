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
      <ContactMeSection :night="night" />
    </main>
  </div>
</template>
