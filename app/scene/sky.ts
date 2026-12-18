import { clamp, glow, gradient, layer, noise, randomSource, type Brush } from './drawing'

function star(ctx: Brush, x: number, y: number, r: number) {
  glow(ctx, x, y, r * 5, r * 5, '#a1dcff30')
  ctx.fillStyle = '#eeffff'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function sky(ctx: Brush, night: boolean) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = night
    ? gradient(
        ctx,
        0,
        h,
        [0, '#03091b'],
        [0.35, '#0b2043'],
        [0.65, '#194e78'],
        [0.88, '#62b8c9'],
        [1, '#b3e0db'],
      )
    : gradient(ctx, 0, h, [0, '#458fc9'], [0.42, '#9fcfee'], [0.7, '#ffe1cd'], [1, '#ffb073'])
  ctx.fillRect(0, 0, w, h)
  if (night) {
    glow(ctx, w * 0.78, h * 0.64, w * 0.46, h * 0.58, '#009da773')
    glow(ctx, w * 0.15, h * 0.84, w * 0.42, h * 0.5, '#675bb359')
    const rand = randomSource(713)
    const size = Math.max(0.68, Math.sqrt(w * h) / 1120)
    for (let i = 0; i < Math.min(3200, 900 + (w * h) / 700); i++) {
      const x = w * rand()
      const y = h * rand()
      const r = (0.28 + rand() ** 7 * 1.03) * size
      ctx.globalAlpha = (0.18 + rand() * 0.78) * clamp(1.5 - (1.7 * y) / h)
      if (r > 0.95 * size) star(ctx, x, y, r)
      else {
        ctx.fillStyle = '#daf4ff'
        ctx.fillRect(x, y, r * 1.6, r * 1.6)
      }
    }
    ctx.globalAlpha = 1
  } else {
    const x = 0.665 * w
    const y = 0.58 * h
    const radius = Math.min(w, h) * 0.064
    glow(ctx, x, y, w * 0.57, h * 0.75, '#ffdfb1f7')
    glow(ctx, x, y, radius * 4, radius * 4, '#fffac5cc')
    ctx.fillStyle = '#ffffe7'
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

// A luminous column, sampled at different heights and intensities along each curtain.
function ray() {
  const ctx = layer(2, 512)
  ctx.fillStyle = gradient(
    ctx,
    0,
    512,
    [0, '#4b42ff00'],
    [0.32, '#734af738'],
    [0.52, '#2272db68'],
    [0.67, '#0ebbc193'],
    [0.8, '#06f498bb'],
    [0.85, '#41ff9fdb'],
    [0.89, '#49ed9d83'],
    [0.93, '#15ff9e28'],
    [1, '#15ffb500'],
  )
  ctx.fillRect(0, 0, 2, 512)
  return ctx.canvas
}

function northernLights() {
  const beam = ray()
  const veil = layer(960, 390)
  return (ctx: Brush, time: number) => {
    const { width: w, height: h } = ctx.canvas
    const t = time * 0.136
    veil.clearRect(0, 0, 960, 390)
    veil.globalCompositeOperation = 'lighter'
    for (let band = 0; band < 2; band++) {
      for (let i = 0; i < 960; i++) {
        const x = i / 960
        const u = x + 0.015 * Math.sin(t + x * 11) + 0.01 * noise(x * 9, t)
        const fold = noise(u * 12 + band * 51, t * 0.64)
        const fine = noise(u * 76, t * 1.2) * 0.24 + noise(u * 225, t * 1.6) * 0.17 + noise(u * 614, t) * 0.09
        const y = band
          ? 0.61 - 0.43 * Math.cos(u * 6 - 5.4) + 0.075 * Math.sin(u * 18 - 0.6 + t * 0.55) + fold * 0.032
          : 0.45 +
            0.115 * Math.sin(u * 7.3 - 2 + t * 0.32) +
            0.066 * Math.sin(u * 15 + t * 0.45) +
            fold * 0.04
        const intensity = band
          ? clamp((x - 0.355) * 3.8) * (0.92 + 0.25 * Math.sin(u * 19 + 1.5 + t))
          : 0.36 + 0.26 * Math.cos(12 * u + t)
        const length = 288 + 110 * fold + 28 * fine
        veil.globalAlpha = clamp(intensity * (0.88 + fold * 0.38 + fine) * (0.91 + noise(u * 33, t) * 0.14))
        veil.drawImage(beam, i, y * 390 - length * 0.865, 1, length)
      }
    }
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.transform(1, 0, (-0.14 * w) / h, 1, 0.07 * w, 0)
    ctx.drawImage(veil.canvas, -0.1 * w, 0, 1.2 * w, h)
    ctx.restore()
  }
}

function clouds() {
  const ctx = layer(1024, 400)
  const image = ctx.createImageData(1024, 400)
  for (let y = 0; y < 400; y++) {
    for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4
      const v = y + noise(x / 160, y / 110) * 29
      const n = noise(x / 175, v / 20) + 0.47 * noise(x / 76, v / 11) + 0.2 * noise(x / 18, v / 5)
      image.data[i] = 255
      image.data[i + 1] = 248
      image.data[i + 2] = 238
      image.data[i + 3] =
        clamp(n - 0.13) * 164 * Math.sin((Math.PI * y) / 400) * Math.sin((Math.PI * x) / 1024)
    }
  }
  ctx.putImageData(image, 0, 0)
  return ctx.canvas
}

export function createSky(w: number, h: number, night: boolean) {
  const base = layer(w, h)
  sky(base, night)
  const lights = night ? northernLights() : null
  const vapor = night ? null : clouds()
  return (ctx: Brush, time: number) => {
    ctx.drawImage(base.canvas, 0, 0)
    if (vapor) {
      const x = w * ((time * 0.009) % 1)
      ctx.drawImage(vapor, x, 0, w, h)
      ctx.drawImage(vapor, x - w, 0, w, h)
    }
    if (!lights) return
    lights(ctx, time)
    for (let i = 1; i < 44; i++) {
      ctx.globalAlpha = 0.42 + 0.33 * Math.sin(time * 1.6 + i * 4.2)
      star(ctx, ((i * 0.7347) % 1) * w, ((i * 0.3782) % 0.64) * h, Math.max(0.72, w / 1280))
    }
    // A short, occasional meteor above the ridge.
    const phase = (time + 8) % 14
    if (phase < 1.3) {
      const x = w * (0.59 - phase * 0.15)
      const y = h * (0.13 + phase * 0.175)
      const tail = ctx.createLinearGradient(x, y, x + w * 0.096, y - h * 0.112)
      tail.addColorStop(0, '#ffffff')
      tail.addColorStop(1, '#bcfaff00')
      ctx.globalAlpha = 0.9 * Math.sin((phase / 1.3) * Math.PI)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + w * 0.096, y - h * 0.112)
      ctx.strokeStyle = tail
      ctx.lineWidth = Math.max(1, w / 1400)
      ctx.stroke()
      star(ctx, x, y, ctx.lineWidth)
    }
    ctx.globalAlpha = 1
  }
}
