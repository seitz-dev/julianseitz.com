export const useSceneMotion = () => useState<boolean>('scene-motion', () => true)

// Both landscapes start live. Only an explicit choice on this site pauses them.
export function useMotionPreference() {
  const motion = useSceneMotion()
  const saved = useCookie<boolean>('scene-motion', {
    default: () => true,
    sameSite: 'lax',
    maxAge: 31536000,
  })
  motion.value = saved.value
  function toggleMotion() {
    motion.value = !motion.value
    saved.value = motion.value
  }
  return { motion, toggleMotion }
}
