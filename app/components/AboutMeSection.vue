<template>
  <section id="about" aria-labelledby="about-title" class="about-section site-shell">
    <div class="about-intro">
      <SectionTitle id="about-title">Who am I?</SectionTitle>

      <div class="bio-copy">
        <p class="bio-lead">
          Hi, I'm Julian, a software developer, who's been programming since eight years old.
          It's one of my all-time favorite hobbies, and something I'm super passionate about.
        </p>
        <p>
          Since forever, I've been fascinated by technology and naturally
          gravitated towards <span class="text-blue-300">computers</span> and <span
            class="text-blue-300">programming</span>.
        </p>
        <p>
          The reason I love software development is the logical, creative problem solving side.
          I also like designing architecture and trying out new technologies. I don't think there's ever a moment where I'm
          not learning.
        </p>
      </div>
    </div>

    <div class="experience-layout">
      <article class="experience-feature">
        <Icon class="text-blue-300" name="material-symbols:code" size="36" />
        <h3>Full-Stack<br />Developer</h3>
        <p>
          I've built <strong>dozens</strong> of various web applications, mobile applications, backend services,
          APIs, game modifications, and more.
        </p>
      </article>

      <div class="experience-details">
        <article>
          <h3>Computer Programming Graduate</h3>
          <p>Studied at St. Lawrence College from 2023 - 2026 in the Computer Programming &amp; Analysis course.</p>
        </article>
        <article>
          <h3>Freelancer</h3>
          <p>
            I've done hundreds of hours of freelance work for clients around
            the world, building web applications, server software, AI solutions,
            domain-specific desktop applications, and more.
          </p>
        </article>
      </div>
    </div>

    <div class="personal-layout">
      <aside class="work-note">
        <p>
          I have been working for Canada's Department of National Defence since May, 2025. For those interested in
          contracting me for a project, I will likely turn it down.
        </p>
      </aside>
      <article class="hobbies">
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
.about-section { padding-bottom: 120px; }

.about-intro,
.experience-layout,
.personal-layout {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: 24px;
}

.about-intro > h2 { grid-column: 1 / 6; }
.bio-copy { grid-column: 6 / -1; }
.bio-copy p + p { margin-top: 24px; }

p { color: #b5bac4; font-size: 1rem; line-height: 1.75; text-wrap: pretty; }
.bio-copy .bio-lead { color: #dde3ec; font-size: clamp(1.2rem, 2vw, 1.5rem); line-height: 1.6; }

.experience-layout { margin-top: 80px; align-items: start; }
.experience-feature {
  grid-column: 2 / 7;
  padding: clamp(28px, 4vw, 48px);
  background: #1c2633;
  border-top: 2px solid #93c5fd;
}

h3 { color: #e4ecf5; font-weight: 600; letter-spacing: -0.035em; }
.experience-feature h3 { font-size: clamp(2rem, 3.5vw, 3rem); line-height: 1.1; margin-block: 32px 24px; }
.experience-feature p { color: #bdc8d6; }
.experience-details { grid-column: 8 / -1; padding-top: 56px; }
.experience-details article { border-top: 1px solid #ffffff26; padding-top: 24px; }
.experience-details article + article { margin-top: 40px; }
.experience-details h3 { font-size: 1.2rem; line-height: 1.4; margin-bottom: 12px; text-wrap: balance; }

.personal-layout { margin-top: 72px; align-items: start; }
.work-note { grid-column: 2 / 6; border-left: 1px solid #93c5fd66; padding-left: 24px; }
.work-note p { font-size: 0.9375rem; color: #a9b2c0; }
.hobbies { grid-column: 7 / -1; padding-top: 40px; }
.hobbies h3 { font-size: 2rem; margin-bottom: 16px; }

@media (max-width: 1023px) {
  .about-section { padding-bottom: 88px; }
  .about-intro > h2 { grid-column: 1 / -1; margin-bottom: 32px; }
  .bio-copy { grid-column: 3 / -1; }
  .experience-feature { grid-column: 1 / 7; padding: 32px; }
  .experience-details { grid-column: 7 / -1; padding-top: 32px; }
  .work-note { grid-column: 1 / 6; }
}

@media (max-width: 767px) {
  .about-section { padding-bottom: 72px; }
  .about-intro, .experience-layout, .personal-layout { display: flex; flex-direction: column; }
  .about-intro > h2 { margin-bottom: 28px; }
  .bio-copy .bio-lead { font-size: 1.125rem; line-height: 1.7; }
  .bio-copy p + p { margin-top: 20px; }
  .experience-layout { margin-top: 40px; gap: 36px; }
  .experience-feature { width: 100%; padding: 28px; }
  .experience-feature h3 { font-size: 2rem; margin-block: 20px; }
  .experience-details { width: 100%; padding-top: 0; }
  .experience-details article { padding-top: 20px; }
  .experience-details article + article { margin-top: 28px; }
  .personal-layout { margin-top: 40px; gap: 32px; }
  .work-note { padding-left: 20px; }
  .hobbies { padding-top: 0; }
  .hobbies h3 { font-size: 1.75rem; margin-bottom: 12px; }
}
</style>
