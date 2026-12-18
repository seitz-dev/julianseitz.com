<script setup lang="ts">
const night = defineModel<boolean>('night', { required: true })
</script>

<template>
  <section aria-labelledby="hero-title" class="hero">
    <MeadowScene>
      <ComputerFace />
    </MeadowScene>

    <div class="intro">
      <h1 id="hero-title">
        <span>Julian</span>
        <span>Seitz.</span>
      </h1>
      <p>Software Developer,<br />Computer Enthusiast</p>
    </div>

    <div class="hero-footer">
      <div class="socials">
        <a href="https://github.com/renderbr" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <img src="~/assets/icons/github.svg" alt="" />
        </a>
        <a href="https://www.linkedin.com/in/julianseitz/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <img src="~/assets/icons/linkedin.svg" alt="" />
        </a>
        <a href="mailto:me@julianseitz.com" aria-label="Email Julian">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
            <rect x="2.25" y="4.4" width="19.5" height="15.2" rx="2.5" />
            <path d="m3 6 8 6.2a1.7 1.7 0 0 0 2 0L21 6" />
          </svg>
        </a>
      </div>

      <a href="#about" class="scroll" aria-label="Read my bio">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3v17m-7-7 7 7 7-7" />
        </svg>
      </a>

      <button class="theme" type="button" role="switch" aria-label="Night mode"
        :aria-checked="night" :title="night ? 'Switch to day' : 'Switch to night'" @click="night = !night">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"
          aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"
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
  height: 100vh;
  height: 100svh;
  min-height: 360px;
  overflow: hidden;
  container-type: size;
}
.intro {
  position: absolute;
  left: 9%;
  top: 40%;
  transform: translateY(-50%);
}
h1 {
  font-size: min(13.6cqw, 20.4cqh);
  font-weight: 645;
  letter-spacing: -.032em;
  line-height: .86;
  margin-left: -.042em;
}
h1 span { display: block; animation: arrive .8s var(--ease) backwards; }
h1 span + span { animation-delay: .07s; }
p {
  margin-top: clamp(20px, 3.6cqh, 52px);
  font-size: clamp(20px, min(2.1cqw, 3.25cqh), 42px);
  line-height: 1.22;
  letter-spacing: -.018em;
  font-weight: 490;
  animation: arrive .8s .14s var(--ease) backwards;
}
@keyframes arrive {
  from { opacity: 0; transform: translateY(22px); }
}

.hero-footer {
  position: absolute;
  inset: auto var(--gutter) max(4cqh, 20px, env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  color: white;
}
.socials {
  display: flex;
  gap: clamp(6px, 1vw, 22px);
  align-items: center;
  margin-left: -8px;
  font-size: clamp(27px, 2vw, 40px);
}
.socials a {
  width: max(1.5em, 44px);
  height: max(1.5em, 44px);
  display: grid;
  place-items: center;
  filter: drop-shadow(0 1px 4px #19290055);
  transition: transform .4s var(--ease);
}
.socials svg, .socials img { width: 1em; height: 1em; }
.socials a:nth-child(2) img { width: .8em; height: .8em; }

.scroll, .theme {
  border-radius: 50px;
  border: 1px solid #ffffff8c;
  background: #141a1826;
  backdrop-filter: blur(14px);
  transition: background-color .35s;
}
.scroll {
  display: grid;
  place-items: center;
  width: clamp(48px, 3.8vw, 68px);
  aspect-ratio: 1;
}
.scroll svg { width: 50%; transition: transform .4s var(--ease); }
.theme {
  --size: clamp(34px, 2.65vw, 48px);
  display: flex;
  position: relative;
  justify-self: end;
  padding: 4px;
  background: #10151557;
  border-color: #ffffff59;
}
.theme::before {
  content: "";
  position: absolute;
  left: 4px;
  width: var(--size);
  height: var(--size);
  border-radius: 100%;
  background: #fff;
  transition: transform .55s var(--ease);
}
.theme[aria-checked="true"]::before { transform: translateX(100%); }
.theme svg { width: var(--size); padding: calc(var(--size) * .22); position: relative; transition: color .3s; }
.theme[aria-checked="false"] svg:first-of-type, .theme[aria-checked="true"] svg:last-of-type { color: #141818; }

@media (hover: hover) {
  .socials a:hover { transform: translateY(-4px); }
  .scroll:hover, .theme:hover { background: #10151590; }
  .scroll:hover svg { transform: translateY(3px); }
}

@supports (animation-timeline: view()) {
  .hero { view-timeline-name: --hero; }
  .hero :deep(.scene) {
    animation: depth linear both;
    animation-timeline: --hero;
    animation-range: exit;
  }
  @keyframes depth { to { transform: translateY(12%) scale(1.06); } }
}

@container (aspect-ratio < 7/5) {
  .intro { top: 40%; left: 8%; }
  h1 { font-size: 14.3cqw; }
  p { font-size: 2.5cqw; }
}
@container (aspect-ratio < 11/10) {
  .intro { top: 32%; }
  h1 { font-size: min(19cqw, 16cqh); }
  p { font-size: clamp(18px, 3cqw, 32px); margin-top: 2.5cqh; }
}
@container (aspect-ratio < 3/4) {
  .intro { top: 30.5%; }
  h1 { font-size: min(26cqw, 13.6cqh); }
  p { font-size: clamp(17px, 4.8cqw, 26px); margin-top: 2.6cqh; }
}
@container (width < 620px) {
  .socials { gap: 0; font-size: 23px; margin-left: -10px; }
  .socials a { width: 40px; }
  .scroll { width: 42px; }
  .theme { --size: 32px; }
}
@container (height < 600px) and (aspect-ratio > 11/10) {
  .intro { top: 43%; }
  h1 { font-size: 17cqh; }
  p { font-size: 18px; margin-top: 14px; }
}
@container (height < 460px) {
  .hero-footer { bottom: 9px; }
  .intro { top: 41%; }
  .scroll { width: 40px; }
  .socials { font-size: 22px; gap: 0; }
  .theme { --size: 30px; }
  p { font-size: 16px; }
}
</style>
