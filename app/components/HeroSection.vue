<script setup lang="ts">
const props = defineProps<{ night: boolean }>()
const inspecting = ref(false)
const { enabled, toggle, play } = useMeadowSound(toRef(props, 'night'))
const soundAction = computed(() => enabled.value ? 'Mute sound' : 'Unmute sound')

const discord = 'rageave'
const copyStatus = ref('')
let resetCopy: ReturnType<typeof setTimeout>

async function copyDiscord() {
  clearTimeout(resetCopy)
  try {
    await navigator.clipboard.writeText(discord)
    copyStatus.value = 'Copied!'
  } catch {
    copyStatus.value = 'Discord'
  }
  resetCopy = setTimeout(() => { copyStatus.value = '' }, 2600)
}
onBeforeUnmount(() => clearTimeout(resetCopy))

function escape(event: KeyboardEvent) {
  if (event.key === 'Escape') inspecting.value = false
}
onMounted(() => window.addEventListener('keydown', escape))
onBeforeUnmount(() => window.removeEventListener('keydown', escape))
</script>

<template>
  <MeadowScene :night="night" v-model:inspecting="inspecting" @sound="play" />
  <section aria-labelledby="hero-title" class="hero">

    <div class="intro" :inert="inspecting">
      <h1 id="hero-title">Julian Seitz<span>.</span></h1>
      <p>Software Developer &amp; Computer Enthusiast</p>
      <div class="socials">
        <a href="https://github.com/renderbr" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <img src="~/assets/icons/github.svg" alt="" />
        </a>
        <a href="https://www.linkedin.com/in/julianseitz/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <img src="~/assets/icons/linkedin.svg" alt="" />
        </a>
        <a href="https://www.youtube.com/@average-dev" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M23.5 6.2a3 3 0 0 0-2.12-2.13C19.51 3.56 12 3.56 12 3.56s-7.51 0-9.38.51A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12c0 1.94.17 3.88.5 5.8a3 3 0 0 0 2.12 2.13c1.87.51 9.38.51 9.38.51s7.51 0 9.38-.51a3 3 0 0 0 2.12-2.13 33.9 33.9 0 0 0 0-11.6ZM9.6 15.6V8.4l6.26 3.6Z" />
          </svg>
        </a>
        <div class="discord">
          <button type="button" :aria-label="'Copy Discord username @' + discord" @click="copyDiscord">
            <img src="~/assets/icons/discord.svg" alt="" />
          </button>
          <span class="handle" role="status" :class="{ visible: copyStatus }">
            {{ copyStatus || 'Copy' }} @{{ discord }}
          </span>
        </div>
        <a href="mailto:me@julianseitz.com" aria-label="Email Julian">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <rect x="1.75" y="4.4" width="20.5" height="15.2" rx="3" />
            <path d="m3 6 8 6.2a1.7 1.7 0 0 0 2 0L21 6" />
          </svg>
        </a>
      </div>
    </div>

    <div class="hero-footer">
      <button class="sound" type="button" :aria-label="soundAction" :title="soundAction"
        @keydown.space.enter.stop @click.stop="toggle">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          <path v-if="enabled" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
          <path v-else d="m16.5 9.5 5 5m0-5-5 5" />
        </svg>
      </button>
      <button v-if="inspecting" class="scroll close-view" type="button" aria-label="Close computer view" @click="inspecting=false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <a v-else href="#about" class="scroll" aria-label="Read my bio">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3v17m-7-7 7 7 7-7" />
        </svg>
      </a>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  z-index: 1;
  height: var(--opening);
  pointer-events: none;
  overflow: hidden;
  container-type: size;
}
.intro {
  pointer-events: auto;
  position: absolute;
  left: 8.2%;
  top: 38%;
  transform: translateY(-50%);
  transition: opacity .45s ease .28s;
}
.intro[inert]{ opacity:0; pointer-events:none; transition:opacity .18s; }
h1 {
  font-size: min(9.15cqw, 15cqh);
  font-weight: 540;
  letter-spacing: -.033em;
  line-height: 1;
  margin-left: -.036em;
  animation: arrive .85s var(--ease) backwards;
}
h1 span { color: var(--accent); }
p {
  margin-top: clamp(15px, 2.5cqh, 38px);
  font-size: clamp(18px, min(1.78cqw, 3.2cqh), 38px);
  line-height: 1.35;
  letter-spacing: -.006em;
  font-weight: 410;
  color: var(--subtitle);
  animation: arrive .85s .08s var(--ease) backwards;
}
@keyframes arrive {
  from { opacity: 0; transform: translateY(15px); }
}
.socials {
  display: flex;
  gap: clamp(6px, .86vw, 18px);
  align-items: center;
  margin: clamp(18px, 3.35cqh, 48px) 0 0 -.34em;
  font-size: clamp(24px, 1.84vw, 38px);
  animation: arrive .85s .16s var(--ease) backwards;
}
.socials a, .discord button {
  width: max(1.68em, 44px);
  height: max(1.68em, 44px);
  display: grid;
  place-items: center;
  transition: transform .4s var(--ease), opacity .4s;
}
.socials svg, .socials img { width: 1em; height: 1em; }
.socials a:nth-child(2) img { width: .84em; height: .84em; }
.socials svg { width: 1.1em; height: 1.1em; }
[data-theme="day"] .socials img { filter: brightness(0) saturate(100%) invert(9%) sepia(35%) saturate(1004%) hue-rotate(170deg); }

.discord { position: relative; }
.discord img { width: 1.13em; height: 1.13em; }
.handle {
  position: absolute;
  top: calc(100% + 4px);
  left: 50%;
  width: max-content;
  translate: -50% -4px;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: .875rem;
  font-weight: 500;
  color: var(--page);
  background: var(--ink);
  opacity: 0;
  pointer-events: none;
  transition: opacity .18s, translate .28s var(--ease);
}
.handle.visible, .discord button:focus-visible + .handle { opacity: 1; translate: -50% 0; }
.handle.visible { pointer-events: auto; user-select: text; }
@media (hover: hover) {
  .discord:hover .handle { opacity: 1; translate: -50% 0; }
}

.hero-footer {
  position: absolute;
  inset: auto var(--gutter) max(4cqh, 20px, env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  color: #f5faff;
  pointer-events: none;
}
.hero-footer > * {
  pointer-events: auto;
  display: grid;
  place-items: center;
  width: clamp(44px, 3.5vw, 62px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid #d7eeff57;
  background: #13253959;
  backdrop-filter: blur(14px);
  transition: background-color .35s;
}
.hero-footer svg { width: 46%; transition: transform .4s var(--ease); }

@media (hover: hover) {
  .socials a:hover, .discord button:hover { transform: translateY(-4px); opacity: .78; }
  .hero-footer > :hover { background: #13253992; }
  .scroll:hover svg { transform: translateY(3px); }
}
@container (aspect-ratio < 3/2) {
  h1 { font-size: 8.85cqw; }
  .intro { left: 7%; top: 37%; }
  p { font-size: 1.99cqw; }
}
@container (aspect-ratio < 103/100) {
  .intro { left: 0; right: 0; text-align: center; top: 31%; }
  h1 { font-size: 14.4cqw; }
  p { font-size: max(16px, 3.55cqw); margin-top: 2cqh; }
  .socials { justify-content: center; margin: 2.3cqh auto 0; }
}
@container (width < 620px) {
  .socials { gap: 2px; }
}
@container (width < 540px) and (aspect-ratio < 103/100) {
  h1 { font-size: 16.2cqw; }
  p { max-width: 17em; margin-inline: auto; font-size: clamp(17px, 4.8cqw, 21px); }
}
@container (aspect-ratio < 103/100) and (height < 680px) {
  h1 { font-size: min(15.5cqw,10.8cqh); }
  .intro { top: 32%; }
  p { font-size: 16px; margin-top: 10px; }
  .socials { margin-top: 6px; font-size: 20px; }
}
@container (height < 500px) and (aspect-ratio < 103/100) {
  .intro { top: 33%; }
  h1 { font-size: 9.6cqh; }
  p { max-width: none; font-size: 14px; margin-top: 6px; }
  .socials { margin-top: 0; font-size: 18px; }
  .hero-footer { bottom: 6px; }
}
@container (height < 560px) and (aspect-ratio >= 103/100) {
  .intro { top: 40%; }
  h1 { font-size: min(8.8cqw, 14cqh); }
  p { font-size: clamp(14px, 2.15cqw, 18px); max-width: 43cqw; margin-top: 10px; }
  .socials { margin-top: 9px; font-size: 20px; gap: 0; }
  .hero-footer { bottom: 10px; }
}
</style>
