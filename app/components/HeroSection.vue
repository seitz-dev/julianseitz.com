<template>
  <section aria-labelledby="hero-title" class="hero relative isolate overflow-hidden bg-neutral-900">
    <div id="main-section" class="hero-bg-filter absolute inset-0 pointer-events-none" aria-hidden="true" />
    
    <div class="site-shell hero-composition relative z-10">
      <h1 id="hero-title" class="hero-name">
        <span>Julian</span>
        <span class="hero-surname">Seitz<span class="hero-period">.</span></span>
      </h1>
      <p class="hero-description">Software Developer,<br />Computer Enthusiast</p>
    </div>
    <div class="site-shell hero-footer relative z-10">
      <div class="hero-socials">
        <NuxtLink to="https://github.com/renderbr" target="_blank" aria-label="GitHub" class="hero-icon-link">
          <Icon name="custom:github" size="28" />
        </NuxtLink>

        <NuxtLink to="https://www.linkedin.com/in/julianseitz/" target="_blank" aria-label="LinkedIn" class="hero-icon-link">
          <Icon name="custom:linkedin" size="28" />
        </NuxtLink>
      </div>

      <a href="#about" class="hero-icon-link hero-scroll" aria-label="Read my bio">
        <Icon name="material-symbols:arrow-downward" size="28" />
      </a>

      <NuxtLink
        class="hero-icon-link hero-email"
        to="mailto:me@julianseitz.com" target="_blank" aria-label="Email Julian">
        <Icon name="material-symbols:mail" size="28" />
      </NuxtLink>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { tsParticles } from "@tsparticles/engine";
import { loadSlim } from '@tsparticles/slim';

let particles: Awaited<ReturnType<typeof tsParticles.load>>;
let disposed = false;

onMounted(async () => {
  await loadSlim(tsParticles);
  if (disposed) return;

  particles = await tsParticles.load({
    id: 'main-section',
    options: {
      fullScreen: {
        enable: false,
      },
      background: {
        color: { value: "transparent" }
      },
      fpsLimit: 60,
      particles: {
        number: {
          value: 45,
          density: { enable: true, width: 1920, height: 1080 },
        },
        color: {
          value: ["#8ec5ff", "#c084fc", "#e879f9"]
        },
        shape: {
          type: 'circle',
        },
        opacity: {
          value: { min: 0.1, max: 0.8 },
          animation: {
            enable: true,
            speed: 1.5,
            minimumValue: 0.1,
            sync: false,
          }
        },
        size: {
          value: { min: 1, max: 4 },
          animation: {
            enable: true,
            speed: 2,
            minimumValue: 0.5,
            sync: false
          }
        },
        links: {
          enable: true,
          distance: 140,
          color: {
            value: ["#8ec5ff"]
          },
          opacity: 0.2,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.8,
          direction: 'none',
          random: true,
          straight: false,
          outModes: 'out',
        },
        shadow: {
          enable: true,
          color: '#8ec5ff',
          blur: 5,
        }
      },
      interactivity: {
        events: {
          onHover: {
            enable: true,
            mode: ["grab", "bubble"]
          },
          onClick: {
            enable: true,
            mode: 'push',
          },
        },
        modes: {
          grab: {
            distance: 200,
            links: {
              opacity: 0.8,
            }
          },
          bubble: {
            distance: 250,
            size: 6,
            duration: 2,
            opacity: 1
          },
          push: {
            quantity: 4,
          },
        },
      },
      detectRetina: true,
    }
  });
  if (disposed) particles?.destroy();
});

onBeforeUnmount(() => {
  disposed = true;
  particles?.destroy();
});

</script>

<style scoped>
.hero {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  padding-top: 120px;
}

.hero-composition {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  align-content: center;
  padding-block: 48px 88px;
}

.hero-name {
  grid-column: 1 / 11;
  font-size: clamp(5.5rem, 13.5vw, 12rem);
  font-weight: 800;
  letter-spacing: -0.085em;
  line-height: 0.88;
  color: #e4ecf5;
}

.hero-name > span { display: block; }
.hero-surname { margin-left: 16%; color: #93c5fd; }
.hero-period { color: #e4ecf5; }

.hero-description {
  grid-column: 9 / -1;
  margin-top: -1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid #93c5fd66;
  color: #b7c1d0;
  font-size: clamp(0.9rem, 1.5vw, 1.15rem);
  line-height: 1.7;
}

.hero-footer {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 72px;
  margin-bottom: max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid #ffffff18;
}

.hero-socials { display: flex; gap: 8px; }
.hero-icon-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: #b7c1d0;
  transition: color 180ms ease, background-color 180ms ease;
}
.hero-icon-link:hover { color: #93c5fd; background: #ffffff0a; }
.hero-email { justify-self: end; }

@media (max-width: 767px) {
  .hero { padding-top: 100px; }
  .hero-composition { display: flex; flex-direction: column; justify-content: center; padding-block: 48px; }
  .hero-name { font-size: clamp(5rem, 22vw, 9rem); letter-spacing: -0.07em; line-height: 0.94; }
  .hero-surname { margin-left: 12%; }
  .hero-description { align-self: flex-start; margin: 32px 0 0 12%; padding-top: 20px; font-size: 1rem; }
  .hero-footer { min-height: 64px; }
}

@media (max-height: 500px) and (min-width: 600px) {
  .hero { padding-top: 96px; }
  .hero-composition { display: grid; padding-block: 24px; }
  .hero-name { grid-column: 1 / 7; grid-row: 1; font-size: clamp(4rem, 12vh, 6rem); }
  .hero-description { grid-column: 8 / -1; grid-row: 1; align-self: end; margin: 0; }
}

.hero-bg-filter {
  overflow: hidden;
  background:
    radial-gradient(ellipse 70% 55% at 50% 42%,
      rgba(54, 109, 255, 0.14),
      transparent 68%),
    radial-gradient(ellipse 45% 40% at 15% 15%,
      rgba(86, 57, 180, 0.11),
      transparent 72%),
    radial-gradient(ellipse 45% 45% at 88% 78%,
      rgba(19, 126, 164, 0.1),
      transparent 72%),
    linear-gradient(145deg,
      #07080d 0%,
      #0a0d16 45%,
      #080a11 100%);
}

.hero-bg-filter::before {
  content: "";
  position: absolute;
  inset: -35%;
  background:
    radial-gradient(circle at 34% 45%,
      rgba(96, 165, 250, 0.16),
      transparent 25%),
    radial-gradient(circle at 68% 52%,
      rgba(167, 139, 250, 0.12),
      transparent 24%);
  filter: blur(90px);
  opacity: 0.8;
  animation: ambient-drift 18s ease-in-out infinite alternate;
}

.hero-bg-filter::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.035) 1px, transparent 1px),
    radial-gradient(ellipse at center,
      transparent 25%,
      rgba(7, 8, 13, 0.3) 70%,
      rgba(7, 8, 13, 0.9) 100%);
  background-size:
    72px 72px,
    72px 72px,
    100% 100%;
  mask-image: linear-gradient(to bottom,
      transparent,
      black 15%,
      black 80%,
      transparent);
  opacity: 0.65;
}

@keyframes ambient-drift {
  from {
    transform: translate3d(-2%, -1%, 0) rotate(-3deg) scale(1);
  }

  to {
    transform: translate3d(3%, 2%, 0) rotate(3deg) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-bg-filter::before {
    animation: none;
  }
}
</style>
