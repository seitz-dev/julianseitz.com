import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial,
  TextureLoader, Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three'
import fragmentShader from './orbit.glsl?raw'
import { createStudio } from './planetStudio'

export async function createOrbit(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) return
  const nebula = await new TextureLoader().loadAsync('/orbit/nebula.webp')
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: false })
  const studio = createStudio(renderer)
  renderer.autoClear = false
  const uniforms = {
    viewport: { value: new Vector2() },
    worlds: { value: Array.from({ length: 4 }, () => new Vector3()) },
    hover: { value: new Vector4(0,0,0,0) },
    look: { value: new Vector2() },
    elapsed: { value: 0 },
    night: { value: 0 },
    stacked: { value: 0 },
    nebula: { value: nebula },
  }
  const material = new ShaderMaterial({
    uniforms, fragmentShader, toneMapped: false, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 st;
      void main() {
        st = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
  })
  const screen = new PlaneGeometry(2, 2)
  const scene = new Scene()
  scene.add(new Mesh(screen, material))
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)

  // Keep the rendered spheres centred on their actual HTML links after reflow.
  function resize(anchors: HTMLElement[], quality: number) {
    const rect = canvas.getBoundingClientRect()
    const { width: w, height: h } = rect
    if (!w || !h) return
    const ratio = quality * Math.min(Math.max(1.35, window.devicePixelRatio), 2, Math.sqrt(2400000 / (w*h)))
    renderer.setSize(Math.round(w*ratio), Math.round(h*ratio), false)
    uniforms.viewport.value.set(w,h)
    const centers = uniforms.worlds.value
    anchors.forEach((anchor, i) => {
      const box = anchor.getBoundingClientRect()
      centers[i]!.set(box.left-rect.left+box.width/2, rect.bottom-box.top-box.height/2, box.width/2)
    })
    uniforms.stacked.value = Number(Math.abs(centers[0]!.y-centers[2]!.y)>4)
  }
  const selection = new Vector4()
  function draw(time: number, dark: boolean, x: number, y: number, active: number, dt: number) {
    selection.set(0,0,0,0)
    if (active >= 0) selection.setComponent(active,1)
    uniforms.hover.value.lerp(selection, 1 - Math.exp(-dt*9))
    uniforms.look.value.set(x,y)
    uniforms.elapsed.value = time
    uniforms.night.value = Number(dark)
    const { width, height } = canvas
    const scale = width / uniforms.viewport.value.x
    renderer.setViewport(0,0,width,height)
    renderer.clear()
    renderer.render(scene, camera)
    uniforms.worlds.value.forEach((center, index) => {
      const r = center.z * studio.extent
      renderer.setViewport((center.x-r)*scale,(center.y-r)*scale,r*2*scale,r*2*scale)
      studio.render(index,time,uniforms.hover.value.getComponent(index),x,y)
    })
    return !renderer.getContext().isContextLost()
  }
  function dispose() {
    studio.dispose()
    nebula.dispose()
    screen.dispose()
    material.dispose()
    renderer.dispose()
  }
  return { draw, resize, dispose }
}
