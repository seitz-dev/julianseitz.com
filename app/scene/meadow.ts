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
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { createField } from './field'
import { computer } from './computer'
import { controls, type MeadowEvents } from './controls'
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
    elapsed: { value: 0 },
    night: { value: 0 },
    heart: { value: 0 },
    aspect: { value: 1 },
    gaze: { value: new Vector2() },
  }
}
export type MeadowUniforms = ReturnType<typeof meadowUniforms>

export function createMeadow(canvas: HTMLCanvasElement, events: MeadowEvents) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: false })
  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 1, 0.1, 90)
  const small = window.matchMedia('(max-width: 720px)').matches
  const light = sunlight(small)
  const field=createField()
  const uniforms = meadowUniforms(light,field)
  const pc = computer(uniforms)
  const input=controls(canvas,camera,pc,field,uniforms,events)
  const {desk} = pc
  scene.add(
    desk,
    hillside(uniforms),
    plants(uniforms, small, false),
    plants(uniforms, small, true),
    skyDome(uniforms),
    pollen(uniforms),
  )
  light.collect(scene)

  const target = new WebGLRenderTarget(1, 1, {
    colorSpace: SRGBColorSpace,
    depthTexture: new DepthTexture(1, 1),
    samples: small ? 0 : 2,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const output = new Scene()
  const lensCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const pixel = new Vector2()
  output.add(
    new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: {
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

  let width = 0,
    height = 0
  let lastZoom=-1
  function resize(quality = 1) {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio =
      quality * Math.min(2, Math.max(1.18, window.devicePixelRatio), Math.sqrt(2450000 / (width * height)))
    const w = Math.round(width * ratio)
    const h = Math.round(height * ratio)
    renderer.setSize(w, h, false)
    target.setSize(w, h)
    pixel.set(1 / w, 1 / h)
    uniforms.aspect.value = width / height
    lastZoom=-1
  }

  const gaze = uniforms.gaze.value
  function render(time:number,dark:number,x:number,y:number,scroll:number,dt:number,reduced:boolean,inspect:boolean){
    uniforms.elapsed.value = time
    uniforms.night.value = dark
    gaze.set(x,-y)
    const {zoom,orbit}=input.update(dt,reduced,inspect)
    if(lastZoom!==zoom){
      const aspect = width / height
      const portrait = aspect < 1.03
      const normal = portrait ? Math.max(4.11 / aspect, 7.5) : Math.max(4.104, 6.39 / aspect)
      const span=normal+(Math.max(3.822,4.12/aspect)-normal)*zoom
      camera.aspect=aspect
      camera.fov=(Math.atan(span/13.86)*360)/Math.PI
      const cx=portrait ? Math.min(.614,.5+.57/(normal*aspect)) : .745
      const cy=portrait ? .652 : .485
      camera.setViewOffset(width,height,(.5-cx)*(1-zoom)*width,((.5-cy)*(1-zoom)+.006*zoom)*height,width,height)
      lastZoom=zoom
    }
    const tx=-.26*zoom,ty=1.095-.041*zoom,tz=.34*zoom
    const radius=6.93-scroll*.35-.68*zoom+.72*Math.abs(orbit.x)+1.38*Math.max(0,orbit.y)
    camera.position.set(
      tx+radius*Math.sin(orbit.x)*Math.cos(orbit.y)+x*.34+.035*Math.sin(time*.48),
      ty+radius*Math.sin(orbit.y)-y*.129+.014*Math.sin(time*.61),
      tz+radius*Math.cos(orbit.x)*Math.cos(orbit.y),
    )
    camera.lookAt(tx,ty+scroll*.24,tz)
    light.draw(renderer,scene)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(output, lensCamera)
    input.project(width,height)
  }
  function dispose() {
    input.dispose()
    for (const group of [scene, output]) {
      group.traverse((object) => {
        if ('geometry' in object) {
          const mesh = object as Mesh
          mesh.geometry.dispose()
          for (const material of [mesh.material].flat()) {
            if ('map' in material && material.map instanceof Texture) material.map.dispose()
            material.dispose()
          }
        }
      })
    }
    field.texture.dispose()
    light.dispose()
    pc.crt.dispose()
    pc.labels.dispose()
    uniforms.grain.value.dispose()
    target.dispose()
    renderer.dispose()
  }
  return { resize, render, dispose }
}
