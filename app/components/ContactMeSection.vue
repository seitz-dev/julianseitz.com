<script setup lang="ts">
defineProps<{ night: boolean }>()

const socials = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/julianseitz/' },
  { label: 'GitHub', url: 'https://github.com/julianseitz' },
  { label: 'YouTube', url: 'https://www.youtube.com/@average-dev' },
]

const handle = 'rageave'
const copyLabel = ref('Copy')
let resetTimer: ReturnType<typeof setTimeout>

async function copyHandle() {
  clearTimeout(resetTimer)
  try {
    await navigator.clipboard.writeText(handle)
    copyLabel.value = 'Copied!'
  } catch {
    copyLabel.value = 'Try again'
  }
  resetTimer = setTimeout(() => { copyLabel.value = 'Copy' }, 1800)
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <section id="contact" aria-labelledby="contact-title">
    <LakeScene :night="night" contact />
    <div class="contact-copy">
      <SectionTitle id="contact-title">Let's connect.</SectionTitle>
      <p class="description">
        If you have a question, want to collaborate, or just
        want to say hi, feel free to reach out. I'm always open to new
        opportunities or conversations.
      </p>

      <div class="links">
        <a class="pill-link" href="mailto:me@julianseitz.com">Email <OutwardArrow /></a>
        <a v-for="link in socials" :key="link.label" class="social" :href="link.url"
          target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
      </div>

      <button class="discord" type="button" @click="copyHandle">
        <img loading="lazy" alt="" src="~/assets/icons/discord.svg" width="48" height="48" />
        <span><strong>@{{ handle }}</strong>DM me on Discord</span>
        <span class="copy" aria-live="polite">
          {{ copyLabel }}
          <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true">
            <path v-if="copyLabel === 'Copied!'" d="m3 12 6 6 12-12" />
            <g v-else>
              <rect x="8" y="8" width="13" height="13" rx="2.5" />
              <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
            </g>
          </svg>
        </span>
      </button>
    </div>

    <footer>
      <p>Julian Seitz © {{ new Date().getFullYear() }}. All rights reserved.</p>
      <a href="#top">Back to top ↑</a>
    </footer>
  </section>
</template>

<style scoped>
#contact {
  isolation: isolate;
  position: relative;
  overflow: hidden;
  background-color: var(--page);
  transition: background-color .55s;
  min-height: max(100svh, 760px);
  display: grid;
  align-items: center;
  padding: 106px var(--gutter) max(28svh, 216px) 9%;
}
.contact-copy { max-width: min(45vw, 730px); }
#contact :deep(.scene) {
  mask-image: linear-gradient(to bottom, transparent, black 44%);
}
#contact :deep(.scene.contact::after) {
  background: radial-gradient(ellipse 55% 60% at 14% 42%, var(--page) 14%, transparent 94%),
    linear-gradient(transparent 80%, #030c1a9c);
}
.description {
  font-size: clamp(19px, 1.6vw, 28px);
  max-width: 24em;
  margin-top: 1.2em;
  line-height: 1.45;
  letter-spacing: -.008em;
}
.links {
  display: flex;
  align-items: center;
  gap: clamp(20px, 2vw, 38px);
  flex-wrap: wrap;
  font-size: clamp(16px, 1.25vw, 22px);
  margin-block: clamp(24px, 2.6vw, 52px);
}
.social, footer a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  letter-spacing: -.018em;
  font-weight: 530;
}
.social:hover, footer a:hover { text-decoration: underline; text-underline-offset: .3em; }
.discord {
  display: flex;
  text-align: left;
  align-items: center;
  gap: 1em;
  padding: 14px 16px;
  background-color: color-mix(in srgb, var(--page) 62%, transparent);
  backdrop-filter: blur(16px);
  border-radius: 14px;
  width: min(100%, 24em);
  border: 1px solid var(--line);
  font-size: clamp(14px, 1.03vw, 19px);
  letter-spacing: -.01em;
}
.discord img { width: 2.4em; height: auto; transition: transform .4s var(--ease); }
[data-theme="day"] .discord img { filter: brightness(.23); }
.discord strong { font-weight: 610; display: block; font-size: 1.22em; }
.copy { margin-left: auto; display: flex; gap: .55em; align-items: center; font-weight: 520; }
.copy svg { width: 1.3em; }
@media (hover: hover) {
  .discord:hover img { transform: rotate(-9deg) scale(1.1); }
}
footer {
  position: absolute;
  inset: auto var(--gutter) max(3svh, 12px, env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: white;
  font-size: clamp(14px, 1.05vw, 19px);
  font-weight: 480;
  text-shadow: 0 1px 6px #10190b80;
}
footer a { white-space: nowrap; }
@media (max-width: 940px), (max-aspect-ratio: 11/10) {
  #contact {
    min-height: 100svh;
    align-items: start;
    padding: max(100px, 12svh) var(--gutter) max(73vw, 36svh);
  }
  .contact-copy { width: 100%; max-width: 570px; margin-inline: auto; }
  #contact :deep(.scene) { top: auto; height: max(109vw, 62svh); }
  #contact :deep(.scene.contact::after) {
    background: linear-gradient(var(--page), transparent 53%, transparent 80%, #030c1aac);
  }
}
@media (max-width: 600px) {
  .links { gap: 4.4vw; font-size: 15px; }
  .links .pill-link { padding: .9em 1.2em; gap: .4em; }
  footer { font-size: 13px; }
  footer p { max-width: 11em; }
  .description { font-size: 18px; }
  #contact-title { font-size: 13.8vw; }
  .discord { padding-inline: 12px; gap: .8em; }
}
@media (max-width: 400px) {
  .links { gap: 3.25vw; font-size: 14px; }
  .links .pill-link { padding-inline: .95em; }
}
</style>
