<script setup lang="ts">
const night = defineModel<boolean>('night', { required: true })
const inspecting=ref(false)
const {motion,toggleMotion}=useMotionPreference()
const { playing, toggle, play } = useMeadowSound(night)
function escape(event:KeyboardEvent){
  if(event.key==='Escape')inspecting.value=false
}
onMounted(()=>window.addEventListener('keydown',escape))
onBeforeUnmount(()=>window.removeEventListener('keydown',escape))
</script>

<template>
  <section aria-labelledby="hero-title" class="hero">
    <MeadowScene :night="night" v-model:inspecting="inspecting" @sound="play" />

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
        <a href="mailto:me@julianseitz.com" aria-label="Email Julian">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <rect x="1.75" y="4.4" width="20.5" height="15.2" rx="3" />
            <path d="m3 6 8 6.2a1.7 1.7 0 0 0 2 0L21 6" />
          </svg>
        </a>
      </div>
    </div>

    <div class="hero-footer">
      <div class="playback">
      <button class="sound" type="button" aria-label="Ambient sound" :aria-pressed="playing"
        :title="playing ? 'Mute ambient sound' : 'Play ambient sound'" @click="toggle">
        <span class="wave"><i v-for="n in 7" :key="n" /></span>
        <span class="sound-label">Sound {{ playing ? 'on' : 'off' }}</span>
      </button>
      <button class="motion" type="button" :aria-label="motion ? 'Pause scene' : 'Play scene'"
        :title="motion ? 'Pause scene' : 'Play scene'" @click="toggleMotion">
        <svg v-if="motion" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true">
          <path d="M8 5v14M16 5v14"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 4a1.6 1.6 0 0 1 2.4-1.4l13.2 8a1.6 1.6 0 0 1 0 2.8l-13.2 8A1.6 1.6 0 0 1 5 20Z"/>
        </svg>
      </button>
      </div>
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
      <button class="theme" type="button" role="switch" aria-label="Night mode"
        :aria-checked="night" :title="night ? 'Switch to day' : 'Switch to night'" @click="night = !night">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"
          aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
          stroke-linejoin="round" aria-hidden="true">
          <path d="M21 14A9.25 9.25 0 0 1 10 3 9.25 9.25 0 1 0 21 14Z" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  height: 100svh;
  min-height: 380px;
  overflow: hidden;
  container-type: size;
}
.intro {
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
.socials a {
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

.hero-footer {
  position: absolute;
  inset: auto var(--gutter) max(4cqh, 20px, env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  color: #f5faff;
  pointer-events: none;
}
.hero-footer > * {pointer-events:auto;}
.close-view{background-color:#13253978;}
.playback{
  display:flex;
  align-items:center;
  gap:clamp(4px, .64vw, 13px);
  justify-self:start;
  filter:drop-shadow(0 1px 5px #07191399);
}
.playback::before{content:"";width:1px;height:16px;background:#ffffff66;order:1;}
.motion{order:2;display:grid;place-items:center;width:44px;height:44px;margin-inline:-5px;border-radius:50%;}
.motion svg{width:18px;}
.motion:hover{background:#edfaff28;}
.sound {
  display: flex;
  align-items: center;
  gap: 13px;
  justify-self: start;
  min-height: 44px;
  font-size: clamp(14px, 1vw, 18px);
  letter-spacing: -.01em;
  font-weight: 480;
}
.wave { display: flex; align-items: center; gap: 3px; }
.wave i {
  width: 2px;
  height: .42em;
  border-radius: 4px;
  background: currentColor;
  transition: transform .4s var(--ease), color .4s;
}
.wave i:nth-child(2) { height: .85em; animation-delay: -.3s; }
.wave i:nth-child(3) { height: 1.28em; animation-delay: -.6s; }
.wave i:nth-child(4) { height: .68em; animation-delay: -.4s; }
.wave i:nth-child(5) { height: 1.14em; animation-delay: -.2s; }
.wave i:nth-child(6) { height: .75em; animation-delay: -.5s; }
.sound[aria-pressed="true"] i {
  animation-name: play;
  animation-duration: .74s;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  color: #85f9e2;
}
@keyframes play {
  0% { transform: scaleY(.45); }
  48% { transform: scaleY(1.45); }
  100% { transform: scaleY(.65); }
}
.scroll, .theme {
  border-radius: 50px;
  border: 1px solid #d7eeff57;
  background: #ffffff09;
  backdrop-filter: blur(14px);
  transition: background-color .35s;
}
.scroll {
  display: grid;
  place-items: center;
  width: clamp(46px, 3.5vw, 62px);
  aspect-ratio: 1;
}
.scroll svg { width: 46%; transition: transform .4s var(--ease); }
.theme {
  --size: clamp(33px, 2.5vw, 44px);
  display: flex;
  position: relative;
  justify-self: end;
  padding: 4px;
}
.theme::before {
  content: "";
  position: absolute;
  left: 4px;
  width: var(--size);
  height: var(--size);
  border-radius: 100%;
  background: #f5fbff;
  transition: transform .55s var(--ease);
}
.theme[aria-checked="true"]::before { transform: translateX(100%); }
.theme svg { width: var(--size); padding: calc(var(--size) * .22); position: relative; transition: color .3s; }
.theme[aria-checked="false"] svg:first-of-type, .theme[aria-checked="true"] svg:last-of-type { color: #0a1627; }

@media (hover: hover) {
  .socials a:hover { transform: translateY(-4px); opacity: .78; }
  .sound:hover i { transform: scaleY(1.35); }
  .scroll:hover, .theme:hover { background: #ffffff22; }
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
  .sound { font-size: 13px; gap: 8px; }
  .wave { gap: 2px; }
  .theme { --size: 32px; }
  .socials { gap: 2px; }
  .scroll { width: 44px; }
}
@container (width < 458px) {
  .sound-label { display:none; }
  .playback { margin-left:-8px; }
  .sound { width:44px; justify-content:center; }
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
