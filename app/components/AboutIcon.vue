<script setup lang="ts">
import computer from '~/assets/about/computer.webp'
import cap from '~/assets/about/cap.webp'
import briefcase from '~/assets/about/briefcase.webp'
import controller from '~/assets/about/controller.webp'

const icons = {
  computer: {
    image: computer, label: 'Computer power', initiallyOn: true,
    activate: 'Turn on the computer', deactivate: 'Turn off the computer',
  },
  cap: {
    image: cap, label: 'Graduation cap raised', initiallyOn: false,
    activate: 'Lift the graduation cap', deactivate: 'Lower the graduation cap',
  },
  briefcase: {
    image: briefcase, label: 'Briefcase open', initiallyOn: false,
    activate: 'Open the briefcase', deactivate: 'Close the briefcase',
  },
  controller: {
    image: controller, label: 'Controller arcade mode', initiallyOn: false,
    activate: 'Turn on arcade mode', deactivate: 'Turn off arcade mode',
  },
}

const props = defineProps<{ icon: keyof typeof icons }>()
const art = computed(() => icons[props.icon])
const flipped = ref(false)
const pressed = computed(() => art.value.initiallyOn !== flipped.value)
</script>

<template>
  <button
    type="button" :class="[icon, { flipped }]"
    :aria-label="art.label" :aria-pressed="pressed"
    :title="pressed ? art.deactivate : art.activate"
    @click="flipped = !flipped"
  >
    <span>
      <img :src="art.image" width="4096" height="320" alt="" loading="lazy" draggable="false" />
    </span>
  </button>
</template>

<style scoped>
/* Round to a whole pose even when a second click reverses the transition. */
@property --about-frame {
  syntax: '<integer>';
  inherits: false;
  initial-value: 0;
}

button {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 14px;
  touch-action: manipulation;
  filter: drop-shadow(0 7px 7px #00133626);
}
button:focus-visible { outline-color: var(--accent); }

/* Each of the 16 frames has extra headroom for the open lid and raised cap. */
span {
  position: absolute;
  inset: -28% -6% -12%;
  overflow: hidden;
  transition: transform .35s var(--ease);
}
img {
  width: 1600%;
  max-width: none;
  height: 100%;
  transform: translateX(calc(-6.25% * var(--about-frame, 0)));
  transition: --about-frame .52s linear;
}
.computer img { transition-duration: .34s; }
.flipped img { --about-frame: 15; }

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  button:hover span { transform: translateY(-3%) rotate(-4deg); }
}
@media (prefers-reduced-motion: no-preference) {
  button:active span { transform: scale(.94); transition-duration: .1s; }
}
</style>
