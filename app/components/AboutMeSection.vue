<script setup lang="ts">
import PhotoMonitor from './PhotoMonitor.vue'
</script>

<template>
  <section id="about" aria-labelledby="about-title">
    <div class="site-shell">
      <div class="intro">
        <div class="bio">
          <SectionTitle id="about-title">Who am I?</SectionTitle>
          <p class="lead">
            Hi, I'm Julian, a software developer, who's been programming since eight years old.
            It's one of my all-time favorite hobbies, and something I'm super passionate about.
          </p>
          <p>
            Since forever, I've been fascinated by technology and naturally
            gravitated towards computers and programming.
          </p>
          <p>
            The reason I love software development is the logical, creative problem solving side.
            I also like designing architecture and trying out new technologies. I don't think there's ever a moment where I'm
            not learning.
          </p>
        </div>
        <PhotoMonitor />
      </div>

      <article>
        <PixelArt icon="mac" />
        <h3>Full-Stack Developer</h3>
        <p>
          I've built <strong>dozens</strong> of various web applications, mobile applications, backend services,
          APIs, game modifications, and more.
        </p>
      </article>
      <article>
        <PixelArt icon="cap" />
        <h3>Computer Programming Graduate</h3>
        <p>Studied at St. Lawrence College from 2023 - 2026 in the Computer Programming &amp; Analysis course.</p>
      </article>
      <article>
        <PixelArt icon="disk" />
        <h3>Freelancer</h3>
        <div>
          <p>
            I've done hundreds of hours of freelance work for clients around
            the world, building web applications, server software, AI solutions,
            domain-specific desktop applications, and more.
          </p>
          <p>
            I have been working for Canada's Department of National Defence since May, 2025. For those interested in
            contracting me for a project, I will likely turn it down.
          </p>
        </div>
      </article>
      <article>
        <PixelArt icon="heart" />
        <h3>Hobbies!</h3>
        <p>
          I have many hobbies, some of my favorites being: running, weightlifting, meditation, journalling, music
          production, video games, reading &amp; writing, chemistry, walking, modding, and hacking.
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
#about {
  padding-block: clamp(120px, 11vw, 200px) clamp(72px, 8vw, 140px);
  overflow: clip;
}
.site-shell { max-width: min(82%, 1320px); }
.intro {
  display: grid;
  grid-template-columns: 40% 50%;
  justify-content: space-between;
  align-items: center;
  margin-bottom: clamp(90px, 9vw, 160px);
}
.bio { grid-area: 1 / 2; }
.intro :deep(.gallery) { width: min(96%, 440px); }

p {
  color: var(--body);
  transition: color .4s;
  line-height: 1.58;
  letter-spacing: -.012em;
  font-size: clamp(17px, 1.36vw, 21px);
}
p + p { margin-top: 1em; }
.lead {
  margin-top: 1.25em;
  color: var(--ink);
  font-size: clamp(23px, 2vw, 33px);
  line-height: 1.34;
  font-weight: 475;
  letter-spacing: -.022em;
}

article {
  display: grid;
  grid-template-columns: 10% 40% 50%;
  align-items: start;
  border-top: 1px solid var(--line);
  padding-block: clamp(32px, 3.8vw, 70px);
}
article svg {
  width: min(4.7vw, 74px);
  transition: transform .5s var(--ease);
}
h3 {
  font-size: clamp(28px, 2.75vw, 48px);
  letter-spacing: -.032em;
  line-height: 1.1;
  font-weight: 555;
  text-wrap: balance;
  padding-right: 1.25em;
}
@media (hover: hover) {
  article:hover svg { transform: rotate(-9deg) translateY(-4px) scale(1.1); }
}
@supports (animation-timeline: view()) {
  .intro, article {
    animation: rise linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 34%;
  }
  @keyframes rise { from { opacity: .35; transform: translateY(34px); } }
}
@media (max-width: 1050px) {
  .site-shell { max-width: none; }
  .intro { grid-template-columns: 40% 54%; }
  article { grid-template-columns: 9% 37% 54%; }
}
@media (max-width: 800px) {
  #about { padding-block: 104px 60px; }
  .site-shell { max-width: 570px; }
  .intro { display: flex; flex-direction: column; gap: 64px; margin-bottom: 52px; }
  .intro :deep(.gallery) { width: min(90%, 350px); }
  .lead { font-size: clamp(22px, 4.6vw, 27px); margin-top: 1em; }
  article { grid-template-columns: 43px 1fr; align-items: center; gap: 18px; }
  article svg { width: 43px; }
  h3 { padding-right: 0; }
  article > :last-child { grid-column: 1 / -1; }
}
</style>
