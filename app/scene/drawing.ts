export type Brush = CanvasRenderingContext2D
export type Stop = [number, string]
export type Point = [number, number]

export function layer(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')!
}

export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Tileable value noise shared by the ridgelines, water and sky.
const random = randomSource(173)
const values = Float32Array.from({ length: 65536 }, () => random() * 2 - 1)
function sample(x: number, y: number) {
  return values[(x + y * 137) & 65535]!
}
function smooth(t: number) {
  return t * t * (3 - 2 * t)
}
export function noise(x: number, y = 0) {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const u = smooth(x - i)
  const v = smooth(y - j)
  return mix(mix(sample(i, j), sample(i + 1, j), u), mix(sample(i, j + 1), sample(i + 1, j + 1), u), v)
}

export function path(ctx: Brush, color: string | CanvasGradient, points: Point[]) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fill()
}

export function gradient(ctx: Brush, top: number, bottom: number, ...stops: Stop[]) {
  const color = ctx.createLinearGradient(0, top, 0, bottom)
  for (const [at, value] of stops) color.addColorStop(at, value)
  return color
}

export function glow(ctx: Brush, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(rx, ry)
  const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  fill.addColorStop(0, color)
  fill.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = fill
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}
