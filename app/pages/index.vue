<script setup lang="ts">
const night = useCookie<boolean>('night', {
  default: () => false,
  sameSite: 'lax',
  maxAge: 31536000,
})

useHead(() => ({
  title: "Julian Seitz - Who am I?",
  htmlAttrs: { lang: 'en', 'data-theme': night.value ? 'night' : 'day' },
  meta: [
    {
      name: "description",
      content:
        "I'm Julian Seitz, a passionate software developer. Welcome to my personal website where I share my projects, skills, and experiences.",
    },
    {
      name: "theme-color",
      content: night.value ? "#061830" : "#91c2ef",
    },
  ],
  link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
}))
</script>

<template>
  <div id="top">
    <NavigationBar :night="night" />
    <main>
      <HeroSection v-model:night="night" />
      <AboutMeSection />
      <ContactMeSection />
    </main>
  </div>
</template>
