import { glow, layer, noise, randomSource, type Brush } from './drawing'
import { createSky } from './sky'
import { terrain } from './terrain'
import { lake, shore } from './shore'

function reflect(ctx: Brush, source: HTMLCanvasElement, time: number, scale: number) {
  const { width: w, height: h } = ctx.canvas
  const line = source.height
  const step = Math.max(1, Math.round(scale / 900))
  for (let y = 0; y < h - line; y += step) {
    const t = y / (h - line)
    const wave = noise((y / step) * 0.23 - time, time * 0.46) + noise((y / step) * 0.67, time * 0.74)
    const dx = wave * (0.002 + 0.014 * t) * scale
    const dy = noise((y / step) * 0.56 - time * 1.3, time * 0.45) * (0.004 + 0.065 * t) * scale
    const sy = Math.max(0, line - Math.abs(y * 1.2 + dy) - step)
    ctx.drawImage(source, 0, sy, w, step, dx - Math.abs(dx), line + y, w + Math.abs(dx) * 2, step)
  }
}

export function createLandscape(ctx: Brush, night: boolean, contact: boolean) {
  const { width: w, height: h } = ctx.canvas
  const tall = w < h * 1.03
  const horizon = Math.round(h * (tall ? 0.748 : 0.708))
  const scale = Math.min(w * 1.22, h)
  const houseX = w * (tall ? 0.774 : 0.79)
  const sky = createSky(w, horizon, night)
  const distance = layer(w, horizon)
  terrain(distance, night, tall)
  const view = layer(w, horizon)
  const bank = layer(w, Math.round(horizon + 0.054 * scale))
  const water = layer(w, h - horizon)
  lake(water, night, scale)
  const rand = randomSource(10)
  const flecks = Array.from({ length: 144 }, () => [rand() - 0.5, rand(), rand()] as const)
  let lights: boolean | undefined

  return (time: number, lit: boolean) => {
    if (lights !== lit) {
      lights = lit
      bank.clearRect(0, 0, w, bank.canvas.height)
      shore(bank, night, lit, scale, houseX)
    }
    sky(view, time + (contact ? 32 : 0))
    view.drawImage(distance.canvas, 0, 0)
    ctx.drawImage(view.canvas, 0, 0)
    reflect(ctx, view.canvas, time, scale)
    ctx.drawImage(water.canvas, 0, horizon)
    glow(ctx, 0.48 * w, horizon + scale * 0.005, w * 0.4, scale * 0.036, night ? '#a9e8ff43' : '#ffdaad79')
    ctx.drawImage(bank.canvas, 0, 0)
    reflect(ctx, bank.canvas, time, scale)

    if (lit) {
      const y = bank.canvas.height
      glow(ctx, houseX, y + 0.055 * scale, 0.041 * scale, 0.092 * scale, '#ff922531')
      ctx.fillStyle = '#ffad48'
      for (const [u, v, speed] of flecks) {
        const k = Math.sin(time * speed * 5 + v * 480)
        ctx.globalAlpha = (0.5 + 0.5 * k) * 0.85 * (1 - v)
        ctx.fillRect(
          houseX + u * (0.07 + 0.08 * v) * scale,
          y + v * scale * 0.134,
          scale * (0.003 + speed * 0.014),
          Math.max(1, scale * 0.0017),
        )
      }
      ctx.globalAlpha = 1
    }
  }
}
