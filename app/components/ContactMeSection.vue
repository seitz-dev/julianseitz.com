<script setup lang="ts">
import OrbitScene from './OrbitScene.vue'

defineProps<{ night: boolean }>()

const active = ref(-1)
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
    <OrbitScene :night="night" :active="active" />
    <div class="contact-copy">
      <SectionTitle id="contact-title">Let's connect<span>.</span></SectionTitle>
      <p class="description">
        If you have a question, want to collaborate, or just
        want to say hi, feel free to reach out. I'm always open to new
        opportunities or conversations.
      </p>
      <a class="email" href="mailto:me@julianseitz.com">
        <svg class="envelope" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">
          <rect x="1.75" y="4.4" width="20.5" height="15.2" rx="3" />
          <path d="m3 6 8 6.2a1.7 1.7 0 0 0 2 0L21 6" />
        </svg>
        Email <OutwardArrow />
      </a>
    </div>

    <div class="worlds">
      <a v-for="(link, index) in socials" :key="link.label" :href="link.url"
        target="_blank" rel="noopener noreferrer" class="world"
        @mouseenter="active = index" @mouseleave="active = -1" @focus="active = index" @blur="active = -1">
        <span class="place" data-orbit aria-hidden="true" />
        <span class="label">
          {{ link.label }} <OutwardArrow />
        </span>
      </a>
      <button type="button" class="world" @click="copyHandle"
        @mouseenter="active = 3" @mouseleave="active = -1" @focus="active = 3" @blur="active = -1">
        <span class="place" data-orbit aria-hidden="true" />
        <span class="label">
          @{{ handle }}
          <span class="sr-only" aria-live="polite">{{ copyLabel }}</span>
          <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true">
            <path v-if="copyLabel === 'Copied!'" d="m3 12 6 6 12-12" />
            <g v-else>
              <rect x="8" y="8" width="13" height="13" rx="2.5" />
              <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
            </g>
          </svg>
        </span>
        <span class="hint">{{ copyLabel === 'Copy' ? 'DM me on Discord' : copyLabel }}</span>
      </button>
    </div>

    <footer>
      <p>Julian Seitz © {{ new Date().getFullYear() }}. All rights reserved.</p>
      <a href="#top">Back to top <span>↑</span></a>
    </footer>
  </section>
</template>

<style scoped>
#contact {
  position: relative;
  isolation: isolate;
  overflow: clip;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100svh;
  padding-top: clamp(98px, 14svh, 180px);
  background: #060c18;
  color: #f6faff;
}
#contact::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -2;
  background: url('/orbit/nebula.webp') center / cover;
  filter: grayscale(.72);
  opacity: .26;
}
.contact-copy {
  text-align: center;
  margin-inline: var(--gutter);
}
#contact-title {
  font-size: clamp(3.5rem, min(6.15vw, 10.2svh), 7rem);
  letter-spacing: -.044em;
}
#contact-title span { color: #91e8d9; }
.description {
  color: #bdc9db;
  font-size: clamp(1.05rem, 1.31vw, 1.4rem);
  line-height: 1.5;
  letter-spacing: -.01em;
  max-width: 36em;
  text-wrap: balance;
  margin: 1.05em auto 0;
}
.email, .label, footer a {
  display: inline-flex;
  align-items: center;
  gap: .6em;
  letter-spacing: -.017em;
  font-weight: 500;
  transition: color .3s;
}
.email {
  margin-top: 1em;
  min-height: 44px;
  padding: 0 .2em;
  color: #aff2e8;
  font-size: clamp(1rem, 1.23vw, 1.35rem);
  border-bottom: 1px solid #aff2e875;
}
svg { width: 1em; transition: transform .35s var(--ease); }
.envelope { width: 1.21em; }
.worlds {
  --diameter: clamp(112px, min(13.5vw, 21svh), 234px);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  width: min(94%, 1660px);
  margin: auto;
  padding-block: clamp(60px, 9.5svh, 116px) clamp(62px, 10svh, 136px);
}
.world {
  --scale: .935;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 20px;
  text-align: center;
}
.world:nth-child(2) { --scale: .98; }
.world:nth-child(3) { --scale: .966; }
.world:nth-child(4) { --scale: .94; }
/* Include the aerials, satellites and skyline in each link's hit area. */
.world::before {
  content: '';
  position: absolute;
  inset: calc(var(--diameter) * -.34) 0 0;
}
.world:focus-visible { outline: none; }
.world:focus-visible .label {
  color: #aff2e8;
  outline: 2px solid currentColor;
  outline-offset: 6px;
  border-radius: 4px;
}
.place {
  position: relative;
  width: calc(var(--diameter)*var(--scale));
  aspect-ratio: 1;
  margin-block: calc(var(--diameter)*(1 - var(--scale))/2);
}
/* The transparent stills use the same 1.96-radius framing as the 3D camera. */
.place::before {
  content: '';
  position: absolute;
  inset: -48%;
  pointer-events: none;
  background: center / contain no-repeat;
}
.world:nth-child(1) .place::before { background-image: url('/orbit/linkedin.webp'); }
.world:nth-child(2) .place::before { background-image: url('/orbit/github.webp'); }
.world:nth-child(3) .place::before { background-image: url('/orbit/youtube.webp'); }
.world:nth-child(4) .place::before { background-image: url('/orbit/discord.webp'); }
.space.ready ~ .worlds .place::before { display: none; }
.label {
  font-size: clamp(1rem, 1.29vw, 1.45rem);
  margin-top: clamp(26px, 4.5svh, 60px);
}
.label svg { color: #a3b3ca; width: .89em; }
.hint {
  position: absolute;
  top: calc(100% + .45em);
  color: #a6b6cd;
  font-size: clamp(.8125rem, .93vw, 1rem);
}
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  width: var(--measure);
  margin-inline: auto;
  padding-block: 11px max(13px, 2svh, env(safe-area-inset-bottom));
  border-top: 1px solid #d4e3ff27;
  font-size: clamp(14px, 1.02vw, 18px);
  color: #9faec5;
}
footer a { min-height: 44px; white-space: nowrap; color: #e3ebfb; }
footer a span { font-size: 1.22em; transition: transform .35s var(--ease); }
@media (hover: hover) {
  .email:hover { color: white; }
  .world:hover .label, footer a:hover { color: #aff2e8; }
  .email:hover svg:last-child, a.world:hover svg { transform: translate(2px, -2px); }
  footer a:hover span { transform: translateY(-3px); }
}
@media (max-width: 820px), (max-aspect-ratio: 4/5) {
  #contact { padding-top: clamp(82px, 10svh, 134px); }
  #contact-title { font-size: clamp(2.7rem, 12.5vw, 4.5rem); }
  .description { margin-top: .85em; font-size: 1rem; max-width: 30em; }
  .email { margin-top: .5em; min-height: 40px; }
  .worlds {
    --diameter: clamp(84px, min(28.5vw, 14svh), 176px);
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: min(97%, 710px);
    row-gap: clamp(32px, 5.25svh, 68px);
    padding-block: clamp(42px, 6svh, 76px) clamp(54px, 7.4svh, 92px);
  }
  .label { font-size: clamp(.93rem, 2.5vw, 1.2rem); margin-top: clamp(17px, 2.55svh, 32px); }
  footer { font-size: .8rem; }
}
@media (max-width: 500px) {
  footer p { max-width: 12em; }
  .description { text-wrap: pretty; font-size: .975rem; }
  .hint { font-size: .76rem; }
}
</style>
