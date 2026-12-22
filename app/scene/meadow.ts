import { MathUtils } from 'three'
import { computer } from './computer'
import { controls, type MeadowEvents } from './controls'
import { createMeadowStage } from './meadowStage'
import { clamp, mix } from './drawing'

export type { MeadowUniforms } from './meadowStage'

const distance = 6.93
// The camera finishes above this patch of ground. The gallery scrolls natively.
const focusY = .32
const focusZ = 8.45
const tilt = 1.39

export function createMeadow(canvas: HTMLCanvasElement, events: MeadowEvents) {
  const setup = createMeadowStage(canvas)
  if (!setup) return
  const stage = setup
  const { camera, field, uniforms } = stage
  const pc = computer(uniforms)
  const input = controls(canvas, camera, pc, field, uniforms, events)
  stage.scene.add(pc.desk)
  stage.prepare()

  let width = 0, height = 0, opening = 0
  let photoX = 0, photoTop = 0, photoHeight = 0, destination = 0
  const smooth = MathUtils.smoothstep
  const anchor = document.querySelector<HTMLElement>('#about .portrait')!
  const gallery = anchor.parentElement!
  const about = anchor.closest('section')!
  const pages = about.querySelector<HTMLElement>('.pages')!

  function resize(quality = 1) {
    const size = stage.resize(quality)
    width = size.width
    height = size.height
    const box = gallery.getBoundingClientRect()
    photoHeight = anchor.offsetHeight
    photoX = box.left + pages.scrollLeft + box.width / 2
    photoTop = box.top - about.getBoundingClientRect().top
    // Keep framing tied to the stable opening height while phone browser bars retract.
    opening = about.getBoundingClientRect().top - canvas.closest('main')!.getBoundingClientRect().top
    destination = opening * (width < 891 ? .75 : 1)
    about.style.setProperty('--print-center', photoTop + photoHeight / 2 + 'px')
  }

  function render(time:number,dark:number,x:number,y:number,scroll:number,dt:number,reduced:boolean,inspect:boolean) {
    const t = clamp(scroll / destination)
    const ease = t * t * (3 - 2 * t)
    uniforms.elapsed.value = time
    uniforms.night.value = dark
    uniforms.gaze.value.set(x,-y)
    uniforms.travel.value = scroll / height
    const {zoom, orbit} = input.update(dt,reduced,inspect)
    const aspect = width / opening
    const portrait = aspect < 1.03
    const normal = portrait ? Math.max(4.11/aspect,7.5) : Math.max(4.104,6.39/aspect)
    const span = mix(normal,Math.max(3.822,4.12/aspect),zoom)
    const startX = portrait ? Math.min(.614,.5+.57/(normal*aspect)) : .745
    const startY = portrait ? .652 : .485
    const cx = mix(mix(startX,.5,zoom)*width,photoX,ease)
    // Ease the framing from the keyboard to the terrain behind the gallery.
    const arc = Math.sin(Math.PI*t)
    const yaw = orbit.x * (1-ease)
    const pitch = mix(orbit.y, tilt, ease) + (portrait ? .22 : .07)*arc
    const radius = distance + ((portrait ? -.85 : 1.04)*arc)
      + (-.68*zoom+.72*Math.abs(orbit.x)+1.38*Math.max(0,orbit.y))*(1-ease)
    const tx = -.26*zoom*(1-ease)
    const ty = mix(1.095-.041*zoom,focusY,ease)
    const tz = mix(.34*zoom,focusZ,.68*t+.32*ease) + .19*arc
    const sine = Math.sin(pitch), cosine = Math.cos(pitch)
    const projectedY = (z:number, h:number) =>
      ((ty-h)*cosine+(z-tz)*sine) / Math.max(.1,radius-(z-tz)*cosine+(ty-h)*sine)
    const key = projectedY(1.65,.12)
    const paper = projectedY(focusZ-1.125*Math.sin(tilt),focusY+1.125*Math.cos(tilt))
    const openingLens = opening * distance / span
    const lens = mix(openingLens, photoHeight * distance / 2.25, ease)
    const keyY = startY*opening + .975/(distance-1.65)*openingLens - scroll
    const paperY = opening + photoTop - scroll
    // A tall phone needs more space between the two objects than a wide display.
    const fit = MathUtils.clamp((paperY-keyY)/Math.max(.05,paper-key), lens*.85, lens*1.55)
    const focal = mix(lens,fit,smooth(t,.15,.49)*(1-smooth(t,.65,1)))
    const follow = mix(keyY-key*focal,paperY-paper*focal,smooth(t,.26,.70))
    const cy = mix(mix(startY,.494,zoom)*opening-scroll,follow,smooth(t,0,.12))
    camera.fov = 360 * Math.atan(height / (2 * focal)) / Math.PI
    camera.setViewOffset(width,height,width/2-cx,height/2-cy,width,height)
    camera.position.set(
      tx+radius*Math.sin(yaw)*cosine+x*.31+.03*Math.sin(time*.48),
      ty+radius*sine-y*.129+.014*Math.sin(time*.61),
      tz+radius*Math.cos(yaw)*cosine,
    )
    camera.lookAt(tx,ty,tz)
    stage.paint(1.12+tz)
    input.project(width,height)
  }

  function dispose() {
    input.dispose()
    pc.crt.dispose()
    pc.labels.dispose()
    stage.dispose()
  }
  return { resize, render, dispose, brush: input.brush, contextLost: stage.contextLost }
}
