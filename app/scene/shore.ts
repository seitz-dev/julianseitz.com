import { glow, gradient, path, randomSource, type Brush } from './drawing'
import { fir } from './terrain'

// Coordinates are in cabin units, with the gable centred above the origin.
function cabin(ctx: Brush, night: boolean, lit: boolean) {
  const timber = night ? '#140f14' : '#462827'
  const light = lit ? '#ffb342' : '#314350'
  const panes = lit ? '#ffe19a' : '#476576'
  ctx.fillStyle = timber
  ctx.fillRect(16, -48, 4, 15)
  ctx.fillRect(15, -48, 6, 2)
  path(ctx, night ? '#291d21' : '#743e29', [
    [-23, 0],
    [-23, -14],
    [0, -54],
    [23, -14],
    [23, 0],
  ])
  path(ctx, timber, [
    [23, -18],
    [53, -22],
    [53, -4],
    [23, 0],
  ])
  path(ctx, light, [
    [-17, -5],
    [-17, -16],
    [0, -45],
    [17, -16],
    [17, -5],
  ])
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = panes
    ctx.fillRect(i * 6.8 - 2.6, -16, 5.2, 11)
  }
  ctx.fillStyle = timber
  ctx.fillRect(-17, -19, 34, 2.5)
  ctx.fillRect(-9, -33, 18, 1.4)
  for (let i = -2; i <= 2; i++)
    ctx.fillRect(i * 6.8 - 0.64, -44 + 11.6 * Math.abs(i), 1.28, 40 - 11.6 * Math.abs(i))
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = light
    ctx.fillRect(27 + i * 9, -16 - i, 6, 9)
    ctx.fillStyle = timber
    ctx.fillRect(30 + i * 9, -16 - i, 1, 9)
  }
  path(ctx, night ? '#132743' : '#643034', [
    [0, -54],
    [28, -54],
    [57, -22],
    [26, -14],
  ])
  path(ctx, night ? '#42627a' : '#cf876c', [
    [-27, -14],
    [0, -56],
    [29, -55],
    [57, -22],
    [28, -53],
    [1, -53],
  ])
  path(ctx, timber, [
    [-28, -13],
    [0, -55],
    [29, -14],
    [24, -13],
    [0, -49],
    [-24, -12],
  ])
  ctx.fillStyle = timber
  ctx.fillRect(-30, -3, 60, 6)
  if (lit) {
    glow(ctx, 0, -20, 40, 42, '#ff7a0077')
    glow(ctx, 40, -11, 25, 18, '#ff6e0059')
    glow(ctx, -19, -2, 63, 9, '#ef76004a')
    ctx.fillStyle = '#ffc771'
    ctx.fillRect(-30, -4, 61, 0.9)
  }
  ctx.fillStyle = timber
  for (let i = -3; i <= 3; i++) ctx.fillRect(i * 9, -9, 1, 7)
  ctx.fillRect(-29, -9, 58, 1.1)
}

export function shore(ctx: Brush, night: boolean, lit: boolean, scale: number, houseX: number) {
  const { width: w, height: h } = ctx.canvas
  const rand = randomSource(407)
  const dark = night ? '#020a15' : '#11273a'
  const pine = night ? '#041323' : '#203c50'
  for (const side of [-1, 1]) {
    const bank = side > 0 ? 0.628 : 0.255
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = j ? dark : pine
      for (let i = 0; i < 148; i++) {
        const u = rand()
        const x = w * (bank + side * (0.015 * j + u * 0.38))
        const gap = Math.abs(x - houseX) / scale
        const size =
          (0.034 + u * (side === -1 ? 0.25 : 0.32)) *
          scale *
          (0.3 + 0.8 * rand()) *
          Math.min(1, 0.38 + gap * 2)
        fir(ctx, x, h - scale * (0.024 + u * 0.021 - 0.004 * j), size, rand)
      }
    }
    ctx.fillStyle = dark
    ctx.beginPath()
    const edge = (side > 0 ? 1 : 0) * w
    ctx.moveTo(edge, h)
    ctx.lineTo(bank * w, h - 0.01 * scale)
    for (let i = 0; i <= 90; i++) {
      const x = w * (bank + i * 0.005 * side)
      const y = h - scale * (0.016 + i * 0.00038 + rand() * 0.006)
      ctx.lineTo(x, y)
    }
    ctx.lineTo(edge, h - scale * 0.033)
    ctx.fill()
    // Broken stone edge along the waterline.
    for (let i = 0; i < 270; i++) {
      const u = rand()
      const x = w * (bank + u * 0.39 * side)
      const rock = (0.001 + rand() * 0.012) * scale * (0.45 + u)
      const y = h - scale * (0.013 * (1 - u) + rand() * 0.008)
      ctx.fillStyle = dark
      ctx.beginPath()
      ctx.ellipse(x, y, rock * 2.3, rock * 0.64, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.save()
  ctx.translate(houseX, h - scale * 0.03)
  ctx.scale(scale / 610, scale / 610)
  if (lit) glow(ctx, 0, -27, 85, 74, '#ff850838')
  cabin(ctx, night, lit)
  ctx.restore()
  ctx.fillStyle = dark
  for (const [x, height] of [
    [-0.105, 0.108],
    [-0.083, 0.18],
    [-0.052, 0.081],
    [0.103, 0.165],
    [0.129, 0.24],
    [0.146, 0.18],
  ] as const) {
    fir(ctx, houseX + scale * x, h - scale * 0.018, height * scale, rand)
  }
}

export function lake(ctx: Brush, night: boolean, scale: number) {
  const { width: w, height: h } = ctx.canvas
  const rand = randomSource(156)
  ctx.fillStyle = gradient(
    ctx,
    0,
    h,
    [0, night ? '#06437e12' : '#4a74ba43'],
    [0.32, night ? '#07183351' : '#1f437381'],
    [1, '#020819ee'],
  )
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 3500; i++) {
    const x = rand() * w
    const y = rand() * h
    const length = scale * (0.001 + rand() ** 4 * 0.06) * (0.2 + y / h)
    ctx.fillStyle = rand() > 0.46 ? '#011324' : '#abd3fd'
    ctx.globalAlpha = rand() * 0.19 * (1 - y / h)
    ctx.fillRect(x, y, length, rand() * 1.4)
  }
  ctx.globalAlpha = 1
}
