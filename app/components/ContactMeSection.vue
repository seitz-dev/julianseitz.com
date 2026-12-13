<template>
  <section id="contact" aria-labelledby="contact-title" class="contact-section">
    <div class="site-shell contact-layout">
      <div class="contact-copy">
        <SectionTitle id="contact-title">Let's connect.</SectionTitle>
        <p class="contact-description">
          If you have a question, want to collaborate, or just
          want to say hi, feel free to reach out. I'm always open to new
          opportunities or conversations.
        </p>
        <NuxtLink to="mailto:me@julianseitz.com" class="email-link">
          Email <Icon name="material-symbols:arrow-outward" size="32" />
        </NuxtLink>

        <div class="social-links">
          <NuxtLink to="https://www.linkedin.com/in/julianseitz/" target="_blank">LinkedIn</NuxtLink>
          <NuxtLink to="https://github.com/julianseitz" target="_blank">GitHub</NuxtLink>
          <NuxtLink to="https://www.youtube.com/@average-dev" target="_blank">YouTube</NuxtLink>
        </div>
      </div>

      <div class="contact-personal">
        <NuxtImg loading="lazy" alt="Discord Avatar" class="contact-avatar" width="512"
          height="512" src="/transparent.webp" />
        <button class="discord-link" type="button" @click="copyHandle">
          <Icon name="custom:discord" size="24" />
          <span><strong>{{ handle }}</strong><span class="discord-caption">DM me on Discord</span></span>
          <span class="copy-label" aria-live="polite">{{ copied ? 'Copied!' : copyFailed ? 'Try again' : 'Copy' }}</span>
        </button>
      </div>

      <footer class="contact-footer">
        <p>Julian Seitz © {{ new Date().getFullYear() }}. All rights reserved.</p>
        <a href="#">Back to top ↑</a>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'

const handle = '@rageave'
const copied = ref(false)
const copyFailed = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function copyHandle() {
  clearTimeout(resetTimer)
  copied.value = false
  copyFailed.value = false
  try {
    await navigator.clipboard.writeText(handle.replace('@', ''))
    copied.value = true
  } catch {
    copyFailed.value = true
  }
  resetTimer = setTimeout(() => {
    copied.value = false
    copyFailed.value = false
  }, 1600)
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<style scoped>
.contact-section {
  display: grid;
  min-height: 100svh;
  background: #10141b;
  border-top: 1px solid #ffffff18;
}
.contact-layout {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-rows: 1fr auto;
  column-gap: 24px;
  align-items: center;
}
.contact-copy { grid-column: 1 / 8; }
.contact-description { max-width: 470px; margin-top: 28px; color: #b5bac4; line-height: 1.75; text-wrap: pretty; }
.email-link {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 80px;
  color: #93c5fd;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: -0.04em;
  border-bottom: 1px solid #93c5fd66;
  padding-block: 12px;
  margin-top: 28px;
}
.email-link :deep(svg) { transition: transform 180ms ease; }
.email-link:hover :deep(svg) { transform: translate(3px, -3px); }
.social-links { display: flex; flex-wrap: wrap; column-gap: 28px; row-gap: 8px; margin-top: 24px; font-size: 0.9rem; color: #b8c1ce; }
.social-links a { display: inline-flex; align-items: center; min-height: 44px; }
.social-links a:hover, .contact-footer a:hover { color: #93c5fd; text-decoration: underline; text-underline-offset: 6px; }
.contact-personal { grid-column: 9 / -1; padding-top: 64px; }
.contact-avatar { width: 180px; height: auto; margin: 0 auto 32px; transform: rotate(-8deg); }
.discord-link {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding-block: 20px;
  border-top: 1px solid #ffffff26;
  color: #c8d3e1;
  text-align: left;
  cursor: pointer;
}
.discord-link:hover { color: #93c5fd; }
.discord-link strong { font-size: 0.95rem; font-weight: 500; }
.discord-caption { display: block; color: #a9b2c0; font-size: 0.8125rem; margin-top: 3px; }
.copy-label { margin-left: auto; font-size: 0.8125rem; white-space: nowrap; }
.contact-footer {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: clamp(36px, 6svh, 72px);
  padding-block: 24px;
  border-top: 1px solid #ffffff18;
  color: #a9b2c0;
  font-size: 0.8125rem;
}
@media (max-width: 1023px) {
  .contact-copy { grid-column: 1 / 8; }
  .contact-personal { grid-column: 8 / -1; }
}
@media (max-width: 767px) {
  .contact-layout { display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; }
  .contact-description { margin-top: 24px; }
  .email-link { width: 100%; margin-top: 20px; }
  .contact-personal {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 40px;
    padding-top: 28px;
    border-top: 1px solid #ffffff26;
  }
  .contact-avatar { width: 64px; flex-shrink: 0; margin: 0; }
  .discord-link { min-width: 0; gap: 10px; border-top: 0; padding-block: 12px; }
  .discord-link > :first-child { display: none; }
  .contact-footer { margin-top: 40px; gap: 8px; }
  .contact-footer a { display: inline-flex; align-items: center; min-height: 44px; }
}

@media (max-width: 359px) {
  .contact-personal { gap: 12px; }
  .contact-avatar { width: 48px; }
}
</style>
