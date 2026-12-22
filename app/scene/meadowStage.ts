import {
  DataTexture,
  DepthTexture,
  LinearFilter,LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  type Material,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { createField } from './field'
import { hillside, plants } from './pasture'
import { skyDome, lens, pollen } from './atmosphere'
import { sunlight } from './sunlight'
import { randomSource } from './drawing'

function meadowUniforms(light: ReturnType<typeof sunlight>,field: ReturnType<typeof createField>) {
  const rand = randomSource(41)
  const grain = new DataTexture(
    Uint8Array.from({ length: 256 * 256 }, () => rand() * 256),
    256,
    256,
    RedFormat,
  )
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.magFilter = LinearFilter
  grain.minFilter = LinearMipmapLinearFilter
  grain.generateMipmaps = true
  grain.needsUpdate = true
  return {
    ...light.uniforms,
    mousePosition: {value:new Vector2(1.27,1.58)},
    windField: {value:field.texture},
    grain: { value: grain },
    travel: { value: 0 },
    elapsed: { value: 0 },
    night: { value: 0 },
    heart: { value: 0 },
    aspect: { value: 1 },
    gaze: { value: new Vector2() },
  }
}
export type MeadowUniforms = ReturnType<typeof meadowUniforms>

export function createMeadowStage(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: false })
  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 1, 0.1, 90)
  const small = window.matchMedia('(max-width: 720px)').matches
  const light = sunlight(small)
  const field=createField()
  const uniforms = meadowUniforms(light,field)

  scene.add(
    hillside(uniforms),
    plants(uniforms, small, false),
    plants(uniforms, small, true),
    skyDome(uniforms),
    pollen(uniforms),
  )

  const target = new WebGLRenderTarget(1, 1, {
    colorSpace: SRGBColorSpace,
    depthTexture: new DepthTexture(1, 1),
    samples: small ? 0 : 2,
    minFilter: LinearFilter,
    generateMipmaps: false,
  })
  const output = new Scene()
  const lensCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const pixel = new Vector2()
  output.add(
    new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: {
          travel: uniforms.travel,
          picture: { value: target.texture },
          depth: { value: target.depthTexture },
          pixel: { value: pixel },
          unproject: { value: camera.projectionMatrixInverse },
        },
        vertexShader: `varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position,1.); }`,

        fragmentShader: lens,
      }),
    ),
  )

  function resize(quality = 1) {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = Math.min(
      Math.sqrt(2450000 / (width * height)),
      Math.max(1, quality * Math.min(2, Math.max(1.28, window.devicePixelRatio))),
    )
    const w = Math.round(width * ratio)
    const h = Math.round(height * ratio)
    renderer.setSize(w, h, false)
    target.setSize(w, h)
    pixel.set(1 / w, 1 / h)
    uniforms.aspect.value = width / height
    return { width, height }
  }

  function paint(focus: number) {
    light.draw(renderer,scene, focus)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(output, lensCamera)
  }
  function dispose() {
    const materials = new Set<Material>()
    for (const group of [scene, output]) {
      group.traverse((object) => {
        if ('geometry' in object) {
          const mesh = object as Mesh
          mesh.geometry.dispose()
          for (const material of [mesh.material].flat()) materials.add(material)
        }
      })
    }
    for (const material of materials) {
      if ('map' in material && material.map instanceof Texture) material.map.dispose()
      material.dispose()
    }
    field.texture.dispose()
    light.dispose()
    uniforms.grain.value.dispose()
    target.dispose()
    renderer.dispose()
  }
  return {
    scene, camera, field, uniforms, resize, paint, dispose,
    prepare: () => light.collect(scene),
    contextLost: () => renderer.getContext().isContextLost(),
  }
}
