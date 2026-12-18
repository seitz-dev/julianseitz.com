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
            Hi, I'm Julian, a software developer. I've been programming since I was eight,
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
        <PhotoMonitor />
      </div>

      <article>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="2" y="5" width="28" height="20" rx="3" />
          <path d="m11 11-4 4 4 4m10-8 4 4-4 4M12 29h8m-4-4v4m2-19-4 10" />
        </svg>
        <h3>Full-Stack Developer</h3>
        <p>
          I've built dozens of web and mobile applications, backend services,
          APIs, game modifications, and more.
        </p>
      </article>
      <article>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M1 11 16 4l15 7-15 7zM7 14v9q9 8 18 0v-9M2 12v10" />
        </svg>
        <h3>Computer Programming Graduate</h3>
        <p>I studied Computer Programming &amp; Analysis at St. Lawrence College from 2023 to 2026.</p>
      </article>
      <article>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="2" y="9" width="28" height="18" rx="3" />
          <path d="M11 9V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3M2 15q14 7 28 0M16 17v3" />
        </svg>
        <h3>Freelancer</h3>
        <div>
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
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 28C8 22 2 17 2 11a7.5 7.5 0 0 1 14-3 7.5 7.5 0 0 1 14 3c0 6-6 11-14 17Z" />
        </svg>
        <h3>Hobbies!</h3>
        <p>
          Some of my favorite hobbies are running, weightlifting, meditation, journalling, music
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
  letter-spacing: -.004em;
  font-size: clamp(17px, 1.36vw, 21px);
}
p + p { margin-top: 1em; }
.lead {
  margin-top: 1.25em;
  color: var(--ink);
  font-size: clamp(22px, 1.96vw, 31px);
  line-height: 1.34;
  font-weight: 475;
  letter-spacing: -.016em;
}

article {
  display: grid;
  grid-template-columns: 7% 43% 50%;
  align-items: start;
  border-top: 1px solid var(--line);
  padding-block: clamp(32px, 3.8vw, 70px);
}
article svg {
  width: clamp(30px, 2.7vw, 42px);
  fill: none;
  stroke: var(--accent);
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform .5s var(--ease);
}
h3 {
  font-size: clamp(25px, 2.35vw, 39px);
  letter-spacing: -.022em;
  line-height: 1.1;
  font-weight: 510;
  text-wrap: balance;
  padding-right: 1.25em;
}
@media (hover: hover) {
  article:hover svg { transform: rotate(-9deg) translateY(-4px) scale(1.1); }
}
@media (max-width: 1050px) {
  .site-shell { max-width: none; }
  .intro { grid-template-columns: 40% 54%; }
  article { grid-template-columns: 9% 37% 54%; }
}
@media (max-width: 800px) {
  #about { padding-block: 104px 60px; }
  .site-shell { max-width: 570px; }
  .intro { display: flex; flex-direction: column; gap: 48px; margin-bottom: 52px; }
  .intro :deep(.gallery) { width: min(90%, 350px); }
  .lead { font-size: clamp(22px, 4.6vw, 27px); margin-top: 1em; }
  article { grid-template-columns: 32px 1fr; align-items: center; gap: 18px; }
  article svg { width: 32px; }
  h3 { padding-right: 0; }
  article > :last-child { grid-column: 1 / -1; }
}
</style>
