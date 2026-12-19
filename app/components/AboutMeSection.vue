<script setup lang="ts">
import AboutIcon from './AboutIcon.vue'
import PhotoGallery from './PhotoGallery.vue'
</script>

<template>
  <section id="about" aria-labelledby="about-title">
    <div class="site-shell">
      <div class="intro">
        <SectionTitle id="about-title">Who am I<span>?</span></SectionTitle>
        <div class="bio">
          <p class="lead">Hi, I'm Julian, a software developer.</p>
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
        <PhotoGallery />
      </div>

      <div class="details">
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
  padding-block: clamp(116px, 9.4vw, 164px) clamp(36px, 4vw, 68px);
  overflow: clip;
}
.site-shell { max-width: 84%; }
.intro {
  display: grid;
  grid-template-columns: 43% 51%;
  grid-template-rows: auto auto;
  justify-content: space-between;
  align-items: center;
  row-gap: clamp(24px, 2.4vw, 40px);
  margin-bottom: clamp(56px, 5.6vw, 92px);
}
#about-title {
  align-self: end;
  font-size: clamp(3.5rem, 7.15vw, 7.25rem);
  letter-spacing: -.045em;
  word-spacing: .025em;
  font-weight: 550;
}
#about-title span { color: var(--accent); }
.bio { align-self: start; }
.gallery { grid-area: 1 / 2 / 3; }

p {
  color: var(--body);
  line-height: 1.55;
  font-size: clamp(17px, 1.33vw, 21px);
  letter-spacing: -.01em;
  transition: color .4s;
}
p + p { margin-top: 1em; }
.lead {
  color: var(--ink);
  font-size: clamp(22px, 1.95vw, 32px);
  line-height: 1.27;
  font-weight: 490;
  letter-spacing: -.032em;
  text-wrap: balance;
}
.details {
  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(44px, 5.4vw, 90px);
}
article {
  display: grid;
  grid-template-columns: clamp(72px, 6.65vw, 108px) 1fr;
  gap: clamp(18px, 1.8vw, 28px);
  align-items: start;
  padding-block: clamp(26px, 2.5vw, 42px);
  border-top: 1px solid var(--line);
  scroll-margin-top: 84px;
}
article :deep(button) { scroll-margin-top: 84px; }
article p {
  font-size: clamp(1rem, 1.14vw, 1.125rem);
  line-height: 1.5;
}
article p + p { margin-top: .65em; }
article p span { white-space: nowrap; }
h3 {
  font-size: clamp(1.3rem, 1.66vw, 1.68rem);
  letter-spacing: -.035em;
  line-height: 1.15;
  font-weight: 560;
  text-wrap: balance;
  margin-bottom: .42em;
}
@media (max-width: 1150px) {
  .site-shell { max-width: none; }
  .intro { grid-template-columns: 45% 50%; }
  .details { column-gap: 40px; }
}
@media (max-width: 880px) {
  #about { padding-block: 96px 42px; }
  .site-shell { max-width: 580px; }
  .intro { grid-template-columns: 100%; row-gap: 26px; margin-bottom: 38px; }
  #about-title { font-size: clamp(3.5rem, 14.2vw, 5.5rem); }
  .gallery { grid-area: 2 / 1; }
  .lead { font-size: clamp(21px, 5.35vw, 28px); }
  .details { grid-template-columns: 1fr; }
  article { padding-block: 21px; }
}
@container (width < 480px), (620px < width < 960px) {
  article { grid-template-columns: 54px 1fr; gap: 11px 14px; padding-block: 19px; }
  article div { display: contents; }
  h3 { align-self: center; margin: 0; font-size: 1.25rem; }
  article p { grid-column: 1 / -1; }
  article p + p { margin: 0; }
}
</style>
