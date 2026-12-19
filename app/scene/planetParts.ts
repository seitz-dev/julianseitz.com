import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'

export const PI = Math.PI
export type XYZ = [number, number, number]
export type Planet = {
  model: T.Group
  pose: XYZ
  animate: (time: number, hover: number) => void
}

export function enamel(color: number, roughness = .32, metalness = .12, emissive = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, emissive })
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const part = new T.Group()
  parent.add(part)
  part.position.set(x,y,z)
  return part
}

export function mesh(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geo, mat)
  parent.add(part)
  part.position.set(x,y,z)
  part.castShadow = part.receiveShadow = true
  return part
}

export function ball(parent: T.Object3D, mat: T.Material, r: number, x = 0, y = 0, z = 0) {
  const segments = r >= .8 ? 64 : 24
  return mesh(parent, new T.SphereGeometry(r, segments, segments * .75), mat, x, y, z)
}

export function box(parent: T.Object3D, mat: T.Material, size: XYZ, pos: XYZ, bevel = .04) {
  return mesh(parent, new RoundedBoxGeometry(...size, size[0] < .25 ? 1 : 3, bevel), mat, ...pos)
}

export function ring(parent: T.Object3D, mat: T.Material, r: number, thickness: number, z = 0) {
  return mesh(parent, new T.TorusGeometry(r, thickness, 8, 96), mat, 0, 0, z)
}

export function wire(parent: T.Object3D, mat: T.Material, points: XYZ[], thickness: number) {
  const nodes = points.map(p => new T.Vector3(...p))
  const line = nodes.length === 2
  const path = line ? new T.LineCurve3(nodes[0]!,nodes[1]!) : new T.CatmullRomCurve3(nodes)
  mesh(parent, new T.TubeGeometry(path, line ? 1 : 48, thickness, 8), mat)
  return path
}

// Hundreds of individual windows, tiles or film frames share a single draw call.
export function blocks(parent: T.Object3D, bevel: number, mat = enamel(0xffffff)) {
  const pieces: { transform: T.Matrix4, color: T.Color }[] = []
  const block = new T.Object3D()
  return {
    add(origin: T.Object3D, color: number, size: XYZ, x: number, y: number, z: number) {
      block.position.set(x,y,z)
      block.scale.set(...size)
      block.updateMatrix()
      origin.updateMatrix()
      pieces.push({
        transform: new T.Matrix4().multiplyMatrices(origin.matrix, block.matrix),
        color: new T.Color(color),
      })
    },
    finish() {
      const geo = bevel ? new RoundedBoxGeometry(1,1,1,1,bevel) : new T.BoxGeometry()
      const batch = new T.InstancedMesh(geo, mat, pieces.length)
      pieces.forEach(({ transform, color }, i) => {
        batch.setMatrixAt(i, transform)
        batch.setColorAt(i, color)
      })
      batch.castShadow = batch.receiveShadow = bevel > 0
      parent.add(batch)
    },
  }
}

// Keep the original logo outlines, including the letterforms inside the LinkedIn tile.
export function outline(svg: string, width: number, invert = false) {
  const paths = new SVGLoader().parse(svg).paths[0]!.subPaths
  const contours = paths.map(p => p.getPoints(6))
  contours.sort((a,b) => Math.abs(T.ShapeUtils.area(b)) - Math.abs(T.ShapeUtils.area(a)))
  if (invert) contours.shift()
  const bounds = new T.Box2().setFromPoints(contours.flat())
  const center = bounds.getCenter(new T.Vector2())
  const scale = width / (bounds.max.x - bounds.min.x)
  // Tiny SVG path corrections can fold back on themselves when bevelled.
  const factor = new T.Vector2(scale,-scale)
  const clean = contours.map(contour => {
    const points: T.Vector2[] = []
    for (const p of contour) {
      p.sub(center).multiply(factor)
      if (!points.length || p.distanceTo(points.at(-1)!) > .012) points.push(p)
    }
    if (points[0]!.distanceTo(points.at(-1)!) < .012) points.pop()
    return points
  })
  if (invert) return clean.map(p => new T.Shape(p))
  const shape = new T.Shape(clean[0])
  shape.holes = clean.slice(1).map(p => new T.Path(p))
  return [shape]
}

// Subdivide the broad front faces before curving the cast enamel around the globe.
// Bend the original bevel normals too so the continuous studio highlights survive.
export function relief(parent: T.Object3D, shapes: T.Shape[], mat: T.Material, bevel: number, depth: number, height: number) {
  const extrusion = new T.ExtrudeGeometry(shapes, {
    depth, curveSegments: 8, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4,
  })
  const geo = new TessellateModifier(.14, 6).modify(extrusion)
  extrusion.dispose()
  const p = geo.getAttribute('position')
  const n = geo.getAttribute('normal')
  const normal = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    p.setZ(i, p.getZ(i) - .36 * (x*x + y*y))
    normal.set(n.getX(i) + .72*x*n.getZ(i), n.getY(i) + .72*y*n.getZ(i), n.getZ(i)).normalize()
    n.setXYZ(i, normal.x, normal.y, normal.z)
  }
  return mesh(parent, geo, mat, 0, 0, height - depth)
}
