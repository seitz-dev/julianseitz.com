<template>
  <h2 class="section-title"><slot /></h2>
</template>

<style scoped>
.section-title {
  font-size: clamp(3.5rem, 6.1vw, 7.6rem);
  line-height: 1;
  font-weight: 525;
  letter-spacing: -.028em;
  margin-left: -.042em;
  text-wrap: balance;
}
</style>
