export function useSceneMotion() {
  const motion = ref(true)
  let preference: MediaQueryList

  function update() {
    motion.value = !preference.matches
  }

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    update()
    preference.addEventListener('change', update)
  })
  onBeforeUnmount(() => preference.removeEventListener('change', update))
  return motion
}
