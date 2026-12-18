<script setup lang="ts">
defineProps<{ icon: 'mac' | 'cap' | 'disk' | 'heart' }>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="#17202b" shape-rendering="crispEdges" aria-hidden="true">
    <g v-if="icon === 'mac'">
      <path d="M5 1h14v1h1v15h-1v2h2v1h1v3H2v-3h1v-1h2v-2H4V2h1z"/>
      <path fill="#fff7df" d="M5 2h13v14H5zM4 20h16v1H4z"/>
      <path fill="#bdaf95" d="M18 2h1v14h-1zm-12 15h12v2H6zm-3 4h18v1H3z"/>
      <path d="M7 4h10v8H7zm6 10h4v1h-4z"/>
      <path fill="#88fcaf" d="M9 6h1v2H9zm5 0h1v2h-1zM9 9h1v1H9zm1 1h4v1h-4zm4-1h1v1h-1z"/>
    </g>
    <g v-else-if="icon === 'cap'">
      <path d="M10 3h4v1h3v1h2v1h2v1h2v3h-2v1h-2v6h-1v1h-2v1H8v-1H6v-1H5v-6H3v-1H1V7h2V6h2V5h2V4h3z"/>
      <path fill="#485b83" d="M10 4h4v1h3v1h2v1h2v1h1v1h-2v1h-2v1h-3v1h-2v1h-2v-1H9v-1H6v-1H4V9H2V8h1V7h2V6h2V5h3z"/>
      <path fill="#2d3a53" d="M6 12h2v1h2v1h4v-1h2v-1h2v5h-3v1H9v-1H6z"/>
      <path fill="#ffb72d" d="M11 8h3v1h3v1h3v1h2v6h1v4h-3v-4h1v-5h-2v-1h-3v-1h-5z"/>
      <path fill="#ffe1a1" d="M11 8h2v1h-2z"/>
    </g>
    <g v-else-if="icon === 'disk'">
      <path d="M3 2h16v1h1v1h1v1h1v16h-1v1H3v-1H2V3h1z"/>
      <path fill="#5987ed" d="M3 3h15v1h1v1h1v1h1v15H3z"/>
      <path fill="#27477f" d="M5 3h13v7H5zm0 10h14v8H5z"/>
      <path fill="#c5d6de" d="M8 3h9v6H8z"/>
      <path d="M13 4h2v4h-2z"/>
      <path fill="#fff8e5" d="M6 13h12v8H6z"/>
      <path fill="#ff845e" d="M6 13h12v2H6z"/>
      <path fill="#bac4d2" d="M8 16h8v1H8zm0 2h8v1H8z"/>
    </g>
    <g v-else>
      <path d="M4 3h6v2h4V3h6v2h2v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2v-2H0V7h2V5h2z"/>
      <path fill="#f55350" d="M5 4h4v2h2v1h2V6h2V4h4v2h2v2h2v4h-2v2h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3v-2H1V8h2V6h2z"/>
      <path fill="#bb2730" d="M21 8h2v4h-2v2h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2h4v-2h2v-2h2v-2h2v-2h2z"/>
      <path fill="#ffeae3" d="M5 6h3v2H5v3H3V8h2z"/>
    </g>
  </svg>
</template>
