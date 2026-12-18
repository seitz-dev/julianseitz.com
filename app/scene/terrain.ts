import { clamp, gradient, mix, noise, randomSource, type Brush, type Point } from './drawing'

function contour(points: Point[], x: number) {
  for (let i = 1; i < points.length; i++) {
    const [right, end] = points[i]!
    if (x > right) continue
    const [left, start] = points[i - 1]!
    return mix(start, end, (x - left) / (right - left))
  }
  return points[points.length - 1]![1]
}

function crags(x: number) {
  return (
    noise(x * 19) * 0.016 +
    noise(x * 40) * 0.009 +
    noise(x * 98) * 0.005 +
    noise(x * 225) * 0.0034 +
    noise(x * 500) * 0.0017 +
    noise(x * 1200) * 0.001
  )
}

// Render a height field in slices, from the skyline towards the viewer.
// Noise bends the ridges as they descend, and their slope determines snow and light.
function mountains(ctx: Brush, night: boolean, tall: boolean) {
  const { width: w, height: h } = ctx.canvas
  const peaks: Point[] = [
    [0, 0.78],
    [0.06, 0.83],
    [0.135, 0.798],
    [0.164, 0.81],
    [0.19, 0.807],
    [0.24, 0.85],
    [0.29, 0.82],
    [0.35, 0.88],
    [0.38, 0.85],
    [0.42, 0.87],
    [0.474, 0.81],
    [0.495, 0.83],
    [0.536, 0.768],
    [0.555, 0.785],
    [0.61, 0.69],
    [0.638, 0.722],
    [0.676, 0.65],
    [0.688, 0.654],
    [0.703, 0.62],
    [0.726, 0.554],
    [0.735, 0.58],
    [0.743, 0.58],
    [0.75, 0.614],
    [0.757, 0.61],
    [0.782, 0.696],
    [0.792, 0.687],
    [0.81, 0.725],
    [0.832, 0.742],
    [0.855, 0.675],
    [0.869, 0.693],
    [0.902, 0.616],
    [0.94, 0.686],
    [0.98, 0.638],
    [1.12, 0.76],
  ]
  const crest = new Float32Array(w * 2)
  const heights = new Float32Array(w)
  const depth = new Float32Array(w).fill(h)
  const image = ctx.createImageData(w, h)
  const stone = night ? [8, 23, 49] : [76, 89, 125]
  const snow = night ? [151, 220, 238] : [255, 246, 218]
  const fog = night ? [68, 128, 157] : [247, 186, 153]
  const scale = tall ? 0.65 : 1
  const unit = Math.min(h, w)
  for (let i = 0; i < crest.length; i++) {
    const x = i / w - 0.5
    const altitude = 1 - contour(peaks, x) - crags(x)
    crest[i] = h * (1 - altitude * scale)
  }
  const base = Math.floor(h * 0.46)
  for (let z = Math.ceil(h * 0.5); z >= 0; z--) {
    const v = z / unit
    const twist = clamp(v * 32)
    for (let x = 0; x < w; x++) {
      const u = x / unit
      const drift = 0.62 + 0.59 * noise(u * 7 + 13, v * 1.8) + 0.18 * noise(u * 23, v * 5)
      const s = u + drift * v * 0.84
      const n =
        noise(s * 33, v * 9) * 0.016 +
        noise(s * 76, v * 27) * 0.007 +
        noise(s * 150, v * 55) * 0.004 +
        noise(s * 370, v * 116) * 0.0026
      const index = Math.min(crest.length - 1, Math.floor(s * unit + w / 2))
      heights[x] = crest[index]! + z + twist * unit * n
    }
    for (let x = 0; x < w; x++) {
      const y = Math.max(base, Math.floor(heights[x]!))
      if (y >= depth[x]!) continue
      const slope = (span: number) =>
        (heights[Math.max(0, x - span)]! - heights[Math.min(w - 1, x + span)]!) / (span * 2)
      const facing = slope(1) * 0.12 + slope(4) * 0.33 + slope(12) * 0.55
      const light = clamp(0.22 + facing * 0.95)
      const ice = clamp(
        (0.82 - y / h + (1 - scale) * 0.23) * 7 -
          Math.abs(slope(1)) * 0.21 +
          0.4 * noise(x / 8, y / 13) +
          0.2 * noise(x / 3, y / 4),
      )
      const tone = (0.06 + 0.83 * ice) * (0.14 + light * 0.86) + ice * 0.046
      const haze = clamp((y / h - 0.65) * 2.2) ** 1.6
      const r = mix(mix(stone[0]!, snow[0]!, tone), fog[0]!, haze)
      const g = mix(mix(stone[1]!, snow[1]!, tone), fog[1]!, haze)
      const b = mix(mix(stone[2]!, snow[2]!, tone), fog[2]!, haze)
      for (let j = y; j < depth[x]!; j++) {
        const p = (j * w + x) * 4
        image.data[p] = r
        image.data[p + 1] = g
        image.data[p + 2] = b
        image.data[p + 3] = 255
      }
      depth[x] = y
    }
  }
  ctx.putImageData(image, 0, 0)
}

export function fir(ctx: Brush, x: number, y: number, size: number, random: () => number) {
  const radius = size * (0.08 + random() * 0.096)
  const branches = Math.min(94, Math.ceil(size * 0.47))
  ctx.fillRect(x - size * 0.009, y - size * 0.925, size * 0.018, size)
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(x, y - size)
    for (let i = 1; i < branches; i++) {
      const u = i / branches
      const length = radius * u ** 0.76 * (0.45 + random() * 0.55) * side
      const tip = y - size + size * u * 0.92
      ctx.lineTo(x + length * 0.36, tip)
      ctx.lineTo(x + length * 0.74, tip + Math.abs(length) * 0.36)
      ctx.lineTo(x + length, tip + Math.abs(length) * (0.25 + random() * 0.46))
      ctx.lineTo(x + length * 0.45, tip + Math.abs(length) * 0.53)
    }
    ctx.lineTo(x, y)
    ctx.closePath()
  }
  ctx.fill()
}

function forest(ctx: Brush, seed: number, points: Point[], color: string | CanvasGradient, height: number) {
  const { width: w, height: h } = ctx.canvas
  const random = randomSource(seed)
  const ground = (x: number) => h * (contour(points, x / w) + crags(x / w + seed) * 0.46)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x++) ctx.lineTo(x, ground(x))
  ctx.lineTo(w, h)
  ctx.fill()
  for (let x = 0; x < w; x += 1 + height * random() * 0.055) {
    const size = height * (0.19 + random() ** 2 * 0.9)
    fir(ctx, x, ground(x) + size * 0.21, size, random)
  }
}

export function terrain(ctx: Brush, night: boolean, tall: boolean) {
  const { width: w, height: h } = ctx.canvas
  mountains(ctx, night, tall)
  const unit = Math.min(w, h)
  forest(
    ctx,
    9,
    [
      [0, 0.782],
      [0.11, 0.84],
      [0.16, 0.845],
      [0.28, 0.905],
      [0.33, 0.89],
      [0.45, 0.962],
      [0.61, 0.875],
      [0.65, 0.871],
      [0.72, 0.805],
      [0.81, 0.872],
      [1, 0.73],
    ],
    gradient(ctx, 0.76 * h, h, [0, night ? '#0b2341' : '#4b6686'], [1, night ? '#50809c' : '#f1bb9a']),
    unit * 0.022,
  )
  forest(
    ctx,
    17,
    [
      [0, 0.835],
      [0.07, 0.852],
      [0.135, 0.897],
      [0.248, 0.919],
      [0.36, 0.993],
      [0.48, 0.968],
      [0.56, 0.925],
      [0.62, 0.93],
      [0.797, 0.837],
      [0.928, 0.753],
      [1, 0.71],
    ],
    gradient(ctx, 0.8 * h, h, [0, night ? '#06192e' : '#2e4965'], [1, night ? '#25506c' : '#ad9291']),
    unit * 0.034,
  )
  forest(
    ctx,
    31,
    [
      [0, 0.825],
      [0.22, 0.959],
      [0.27, 0.947],
      [0.42, 1.022],
      [0.58, 0.987],
      [0.71, 0.92],
      [0.78, 0.93],
      [0.865, 0.875],
      [1, 0.804],
    ],
    gradient(ctx, 0.84 * h, h, [0, night ? '#031527' : '#203750'], [1, night ? '#11354b' : '#746f83']),
    unit * 0.057,
  )
}
