<script setup lang="ts">
import AboutIcon from './AboutIcon.vue'
import PhotoGallery from './PhotoGallery.vue'

const pages = ref<HTMLElement>()
const active = ref(0)
const motion = useSceneMotion()
const labels = ['Profile', 'Experience & hobbies']

function syncPage() {
  const el = pages.value!
  active.value = Number(el.scrollLeft >= el.clientWidth / 2)
}

function select(index: number, focus = false) {
  const el = pages.value!
  el.scrollTo({ left: index * el.clientWidth, behavior: motion.value ? 'smooth' : 'instant' })
  if (focus) document.getElementById('about-tab-' + index)?.focus({ preventScroll: true })
}

function navigate(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || (event.target as Element).closest('.gallery')) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  select(Number(event.key === 'ArrowRight'), true)
}

// Touch and trackpad gestures use scroll snap. Give a mouse drag the same two stops.
let drag: { x: number, start: number } | undefined
function startDrag(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button !== 0 || (event.target as Element).closest('button, a, .gallery')) return
  const el = pages.value!
  event.preventDefault()
  drag = { x: event.clientX, start: active.value }
  el.setPointerCapture(event.pointerId)
}
function moveDrag(event: PointerEvent) {
  if (!drag || event.pointerType !== 'mouse') return
  const el = pages.value!
  const delta = drag.x - event.clientX
  if (Math.abs(delta) < 5 && !el.classList.contains('dragging')) return
  el.classList.add('dragging')
  el.scrollLeft = drag.start * el.clientWidth + delta
}
function endDrag(event: PointerEvent) {
  if (!drag || event.pointerType !== 'mouse') return
  const el = pages.value!
  const delta = drag.x - event.clientX
  const change = Math.abs(delta) > Math.min(65, el.clientWidth * .15) ? Math.sign(delta) : 0
  el.classList.remove('dragging')
  select(Math.max(0, Math.min(1, drag.start + change)))
  drag = undefined
}
</script>

<template>
  <section id="about" :class="{ more: active === 1 }" aria-label="About Julian" @keydown="navigate">
    <div class="tabs" role="tablist" aria-label="About pages">
      <button v-for="(label, index) in labels" :id="'about-tab-' + index" :key="label" role="tab" type="button"
        :aria-controls="'about-page-' + index" :aria-selected="active === index"
        :tabindex="active === index ? 0 : -1" @click="select(index)">
        <svg v-if="index === 0" viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m6-6-6 6 6 6" /></svg>
        {{ label }}
        <svg v-if="index === 1" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6" /></svg>
      </button>
    </div>
    <div ref="pages" class="pages" @scroll.passive="syncPage"
      @pointerdown="startDrag" @pointermove="moveDrag" @lostpointercapture="endDrag">
      <div id="about-page-0" class="site-shell intro" role="tabpanel" aria-labelledby="about-tab-0" :inert="active !== 0">
        <SectionTitle id="about-title">Who am I<span>?</span></SectionTitle>
        <div class="bio">
          <p class="lead">Hi, I'm <span>Julian<svg aria-hidden="true" viewBox="0 0 120 14"><path d="M3 12Q36 0 116 5Q82 3 37 12"/></svg></span>, a software developer.</p>
          <p>
            I've been programming since I was eight,
            and it's still one of my all-time favorite hobbies.
          </p>
          <p>
            I've always been fascinated by technology, so I naturally gravitated toward computers and programming.
          </p>
          <p>
            I love the mix of logic and creativity it takes to solve problems with software.
            I also like designing architecture and trying out new technologies.
            I don't think there's ever a moment when I'm not learning.
          </p>
        </div>
        <div class="still-life">
          <PhotoGallery />
        </div>
      </div>
      <div id="about-page-1" class="site-shell details" role="tabpanel" aria-labelledby="about-tab-1" :inert="active !== 1">
        <article>
          <AboutIcon icon="computer" />
          <div>
            <h3>Full-Stack Developer</h3>
            <p>
              I've built dozens of web and mobile applications, backend services,
              APIs, game modifications, and more.
            </p>
          </div>
        </article>
        <article>
          <AboutIcon icon="cap" />
          <div>
            <h3>Computer Programming Graduate</h3>
            <p>I studied Computer Programming &amp; Analysis at <span>St. Lawrence College</span> from 2023 to 2026.</p>
          </div>
        </article>
        <article>
          <AboutIcon icon="briefcase" />
          <div>
            <h3>Freelancer</h3>
            <p>
              I've done hundreds of hours of freelance work for clients around
              the world, building web applications, server software, AI solutions,
              domain-specific desktop applications, and more.
            </p>
            <p>
              I've been working for Canada's Department of National Defence since May 2025,
              so I'll likely turn down new freelance projects.
            </p>
          </div>
        </article>
        <article>
          <AboutIcon icon="controller" />
          <div>
            <h3>Hobbies!</h3>
            <p>
              Some of my favorite hobbies are running, weightlifting, meditation, journalling, music
              production, video games, reading &amp; writing, chemistry, walking, modding, and hacking.
            </p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
#about {
  --ink: #f8fbff;
  --body: #f0f6ff;
  --accent: #8df7dc;
  color: var(--ink);
  isolation: isolate;
  position: relative;
  --shade-height: clamp(56px, 11svh, 140px);
  min-height: calc(100svh - 69px);
  padding-block: clamp(84px, 10svh, 136px) clamp(24px, 4svh, 70px);
  display: grid;
  align-content: center;
  gap: clamp(10px, 2.2svh, 36px);
  grid-template-columns: minmax(0, 1fr);
}
#about::before, #about::after {
  content: '';
  position: absolute;
  pointer-events: none;
  z-index: -1;
}
#about::before {
  inset: calc(-1 * var(--shade-height)) 0 0;
  background: linear-gradient(94deg, #04131ee6 4%, #061822c9 43%, #03131b12 63%, transparent 78%),
    linear-gradient(#04131ea8, transparent 38%);
  mask-image: linear-gradient(transparent, black calc(var(--shade-height) + 80px));
}
#about::after {
  inset: 0;
  background: linear-gradient(transparent calc(100% - clamp(88px, 16svh, 190px)), #040816);
  transition: background-color .35s ease;
  mask-image: linear-gradient(transparent, black 20%);
}
#about.more::after { background-color: #04111fbc; }
.tabs {
  position: relative;
  justify-self: center;
  display: flex;
  padding: 4px;
  border: 1px solid #d3fdeb30;
  border-radius: 60px;
  background: #041526d9;
  box-shadow: 0 6px 24px #04132325;
  font-size: clamp(.9rem, 1.1vw, 1.08rem);
  font-weight: 540;
}
.tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 0 clamp(14px, 1.4vw, 26px);
  min-height: 42px;
  border-radius: inherit;
  letter-spacing: -.018em;
  transition: background-color .3s, color .3s;
}
.tabs [aria-selected="false"]:hover { color: var(--accent); }
.tabs [aria-selected="true"] { background: var(--accent); color: #05232c; }
.tabs svg { width: 18px; stroke: currentColor; fill: none; stroke-width: 1.65; stroke-linejoin: round; stroke-linecap: round; }
.tabs [aria-selected="true"] svg { display: none; }
.pages {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 100%;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-block: 18px;
  cursor: grab;
}
.pages::-webkit-scrollbar { display: none; }
.pages.dragging { scroll-snap-type: none; user-select: none; cursor: grabbing; }
.pages > div { scroll-snap-align: center; scroll-snap-stop: always; }
.site-shell { max-width: 84%; }
.intro {
  display: grid;
  grid-template-columns: 48% 45%;
  grid-template-rows: max-content 1fr;
  justify-content: space-between;
  align-items: center;
  row-gap: clamp(24px, 2.2vw, 38px);
}
#about-title {
  grid-column: 1;
  align-self: start;
  font-size: clamp(3.5rem, 7.75vw, 7.85rem);
  letter-spacing: -.048em;
  font-weight: 540;
}
#about-title span { color: var(--accent); }
.bio { grid-column: 1; align-self: start; }
.still-life {
  grid-area: 1 / 2 / 3 / 3;
  width: min(76%, 43svh);
  align-self: center;
  justify-self: center;
  position: relative;
  isolation: isolate;
}
p {
  color: var(--body);
  line-height: 1.55;
  font-size: clamp(17px, 1.34vw, 21px);
  letter-spacing: -.012em;
}
p + p { margin-top: .82em; }
.lead {
  color: var(--ink);
  font-size: clamp(22px, 2.02vw, 33px);
  line-height: 1.32;
  font-weight: 500;
  letter-spacing: -.032em;
  text-wrap: balance;
  margin-bottom: 1em;
}
.lead span { position: relative; }
.lead svg {
  position: absolute;
  width: 116%;
  left: -8%;
  bottom: -.23em;
  fill: none;
  stroke: var(--accent);
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.details {
  --ink: #f4f8ff;
  --body: #e3eef8;
  --accent: #7ff7da;
  color: var(--ink);
  position: relative;

  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(42px, 6vw, 105px);
  row-gap: clamp(32px, 5svh, 70px);
}
article {
  display: grid;
  grid-template-columns: clamp(90px, 8.5vw, 136px) 1fr;
  gap: clamp(18px, 1.9vw, 34px);
  align-items: start;
  scroll-margin-top: 84px;
}
article button { scroll-margin-top: 84px; }
article p {
  font-size: clamp(1rem, 1.16vw, 1.1875rem);
  line-height: 1.53;
}
article p + p { margin-top: .65em; }
article p span { white-space: nowrap; }
h3 {
  font-size: clamp(1.35rem, 1.93vw, 2rem);
  letter-spacing: -.04em;
  line-height: 1.12;
  font-weight: 550;
  text-wrap: balance;
  margin-bottom: .48em;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .lead path {
      stroke-dasharray: 205;
      animation: sign linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 43%;
    }
  }
}
@keyframes sign { from { stroke-dashoffset: 205; } to { stroke-dashoffset: 0; } }
@media (max-width: 1130px) {
  .site-shell { max-width: 88%; }
  .intro { grid-template-columns: 49% 46%; }
  .still-life { width: min(85%, 43svh); }
  .details { column-gap: 36px; }
}
@media (min-width: 891px) and (max-height: 760px) {
  #about { gap: 4px; padding-block: 80px 20px; }
  #about-title { font-size: min(7.75vw, 11svh); }
  .intro { row-gap: 18px; }
  .bio p { font-size: 16px; line-height: 1.48; }
  .bio p.lead { font-size: 22px; }
  .still-life { width: min(80%, max(240px, 42svh)); }
  .pages { padding-block: 12px; }
}
@media (max-width: 890px) {
  #about { padding-block: 74px 12px; gap: 6px; }
  .site-shell { max-width: 600px; }
  #about::before {
    background: radial-gradient(ellipse 32% 24% at 76% calc(var(--print-center, 400px) + var(--shade-height)), transparent 42%, #031120bd 100%);
  }
  .intro {
    grid-template-columns: 52% 44%;
    gap: 0 4%;
    grid-template-rows: auto auto auto;
  }
  #about-title { grid-column: 1 / -1; text-align: center; font-size: clamp(45px, 12vw, 76px); margin-bottom: 28px; }
  .still-life { grid-area: 2 / 2 / 4 / 3; width: 100%; }
  .bio { display: contents; }
  .bio p { grid-column: 1 / -1; font-size: clamp(16px, 2.5vw, 19px); line-height: 1.46; }
  .bio p:nth-child(-n+2) { grid-column: 1; }
  .bio p:nth-child(2) { margin: .85em 0 0; align-self: start; }
  .bio .lead { font-size: clamp(21px, 4.5vw, 28px); line-height: 1.22; align-self: end; margin: 0; }
  .details { grid-template-columns: 1fr; row-gap: 16px; }
  .tabs { font-size: clamp(13px, 3.65vw, 16px); }
  .tabs button { gap: 6px; padding-inline: 3.5vw; }
  .pages { padding-block: 10px; }
  .intro { align-self: start; margin-top: clamp(9px, 2.8svh, 28px); }
  .still-life :deep(.track) { width: 38px; }
  .still-life :deep(.gallery > .controls) { gap: 0; margin-top: 14px; }
}
@media (max-width: 500px) {
  #about { min-height: calc(100svh - 61px); }
}
@container (width < 480px), (620px < width < 950px) {
  article { grid-template-columns: 44px 1fr; gap: 5px 12px; }
  article div { display: contents; }
  h3 { align-self: center; margin: 0; font-size: 1.2rem; }
  article p { grid-column: 1 / -1; font-size: .96rem; line-height: 1.4; }
  article p + p { margin: 0; }
}
</style>
