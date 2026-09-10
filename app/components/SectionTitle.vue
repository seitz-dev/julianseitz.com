<template>
  <h2 class="section-title"><slot /></h2>
</template>

<style scoped>
.section-title {
  color: #e4ecf5;
  font-size: clamp(2.75rem, 5.5vw, 5.25rem);
  font-weight: 700;
  letter-spacing: -0.065em;
  line-height: 1.05;
  text-wrap: balance;
}

@media (max-width: 767px) {
  .section-title { font-size: clamp(2.25rem, 9vw, 3.5rem); letter-spacing: -0.05em; line-height: 1.12; }
}
</style>
