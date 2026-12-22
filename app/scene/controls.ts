import { Mesh, Plane, Raycaster, Vector2, Vector3, type Object3D, type PerspectiveCamera } from 'three'
import { acceptsKey, typing } from './typing'
import { clamp } from './drawing'
import type { computer } from './computer'
import type { createField } from './field'
import type { MeadowUniforms } from './meadow'

export type MeadowCue = 'key'|'drive'|'power'|'mouse'|'brush'
export type MeadowEvents = {
  invalidate: () => void
  inspect: (open:boolean) => void
  sound: (cue:MeadowCue) => void
}
type Part='display'|'key'|'keyboard'|'mouse'|'drive'|'power'|'case'|'land'
interface Hit { part:Part; key?:Mesh }
type Gesture=Hit & {id:number; dragged:boolean; orbit:boolean}
const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))

export function controls(canvas: HTMLCanvasElement, camera:PerspectiveCamera, pc: ReturnType<typeof computer>,
  field:ReturnType<typeof createField>, uniforms: MeadowUniforms, events:MeadowEvents) {
  const root=canvas.parentElement!
  const button=(name:Part)=>root.querySelector<HTMLButtonElement>(`[data-part="${name}"]`)!
  const screen=button('display')
  const led=button('power'), slot=button('drive'), keyboard=button('keyboard')
  const mouse=button('mouse'), body=button('case')
  const keys=typing(pc)
  const range=new Raycaster()
  const cursor=new Vector2()
  const down=new Vector2(), start=new Vector2(), delta=new Vector2()
  const aim=new Vector2(), orbit=new Vector2()
  const local=new Vector3()
  const surface=new Plane(new Vector3(0,1,0),-.13)
  const anchor=new Vector3()
  const target=uniforms.mousePosition.value
  const rest=target.clone()
  const cord=pc.cord.attributes.position!
  const neutral=cord.array.slice()
  const length=pc.cord.parameters.tubularSegments
  const strand=pc.cord.parameters.radialSegments+1
  let active:Gesture|undefined
  let hover:Part='land'
  let inspect=false, zoom=0
  let on=true, ejected=false, greeting=0, click=0, push=0
  let lastRustle=-1000
  let pending:PointerEvent|undefined
  let reduced=false

  // Keep the focus targets centered over the meshes even during a camera orbit.
  function project(width:number,height:number) {
    function place(element:HTMLButtonElement,object:Object3D,w:number,h:number,x=0,y=0,z=0){
      local.set(x,y,z).applyMatrix4(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      const scale=camera.projectionMatrix.elements[5]!*height*.5/(-local.z)
      local.applyMatrix4(camera.projectionMatrix)
      const outside = scale <= 0 || Math.abs(local.y) > 1 + h*scale/height || Math.abs(local.x) > 1 + w*scale/width
      if (element.hidden !== outside) element.hidden = outside
      if (outside) return
      element.style.transform=`translate3d(${(local.x+1)*width*.5}px,${(1-local.y)*height*.5}px,0) translate(-50%,-50%)`
      const W=Math.max(24,Math.round(w*scale))+'px',H=Math.max(24,Math.round(h*scale))+'px'
      if(element.style.width!==W)element.style.width=W
      if(element.style.height!==H)element.style.height=H
    }
    place(screen,pc.crt.mesh,1.03,.92)
    place(led,pc.led,.134,.134)
    place(slot,pc.drive,.62,.127)
    place(mouse,pc.mouse,.341,.248)
    place(body,pc.body,.39,.764,.783,1.215,-.46)
    place(keyboard,pc.board,1.58,.334,0,.122)
  }

  function point(event:PointerEvent){
    const rect=canvas.getBoundingClientRect()
    cursor.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height)
    range.setFromCamera(cursor,camera)
  }

  function pick(event:PointerEvent): Hit {
    point(event)
    if(event.target===led)return {part:'power'}
    const hit=range.intersectObject(pc.desk,true)[0]
    let mesh=hit?.object
    while(mesh && !mesh.userData.part)mesh=mesh.parent ?? undefined
    const part=mesh?.userData.part as Part | undefined
    if(part==='key')return {part,key:mesh as Mesh}
    if(event.target===slot && part==='case')return {part:'drive'}
    if(!part && hit)return {part:'mouse'}
    return {part:part ?? 'land'}
  }

  function power(value:boolean){
    on=value
    greeting=0
    keys.clear()
    led.setAttribute('aria-pressed',String(on))
    keyboard.setAttribute('aria-label','Type on the computer')
  }

  function type(value:string,cap?:Mesh){
    if(!on)power(true)
    greeting=0
    events.sound('key')
    keys.enter(value,cap)
    if(!keys.editing)greeting=4.6
    keyboard.setAttribute('aria-label',keys.editing?`Computer keyboard. Display reads ${keys.text || 'blank'}`:'Type on the computer')
    events.invalidate()
  }

  function activate(hit:Hit){
    switch(hit.part) {
      case 'case':events.inspect(!inspect);break
      case 'land':
        if(inspect)events.inspect(false)
        break
      case 'power':
        power(!on)
        events.sound('power')
        break
      case 'drive':
        ejected=!ejected
        slot.setAttribute('aria-pressed',String(ejected))
        push=.12
        events.sound('drive')
        break
      case 'key':type(hit.key!.userData.label,hit.key);break
      case 'keyboard':if(!keys.editing)type('');break
      case 'display':
      case 'mouse':
        if(hit.part==='mouse')click=.118
        events.sound(hit.part==='display'?'power':'mouse')
        power(true)
        greeting=4.6
        break
    }
    events.invalidate()
  }

  function swipe(strength:number){
    if(reduced || !field.brush(range.ray,strength))return
    const now=performance.now()
    if(now-lastRustle>225){events.sound('brush');lastRustle=now}
  }

  function press(event:PointerEvent){
    if(event.button!==0 || !event.isPrimary || active)return
    event.preventDefault()
    pending=undefined
    const hit=pick(event)
    down.set(event.clientX,event.clientY)
    start.copy(aim)
    active={...hit,id:event.pointerId,dragged:false,orbit:hit.part==='case'||(hit.part==='land' && (inspect||range.ray.direction.y>-.04))}
    if(hit.part==='mouse' && range.ray.intersectPlane(surface,anchor)){
      pc.desk.worldToLocal(anchor)
      anchor.sub(pc.mouse.position)
    }
    if(hit.part==='land' && !active.orbit)swipe(1.6)
    root.setPointerCapture(event.pointerId)
    root.style.cursor=active.orbit||hit.part==='mouse'?'grabbing':'pointer'
    events.invalidate()
  }

  function move(event:PointerEvent){
    if(!event.isPrimary)return
    if(!active){
      if(event.pointerType==='mouse' || event.pointerType==='pen'){
        pending=event
        if(reduced)events.invalidate()
      }
      return
    }
    if(event.pointerId!==active.id)return
    delta.set(event.clientX,event.clientY).sub(down)
    if(delta.lengthSq()<=16 && !active.dragged)return
    active.dragged=true
    point(event)
    if(active.part==='mouse'){
      if(range.ray.intersectPlane(surface,local)){
        pc.desk.worldToLocal(local).sub(anchor)
        target.set(bound(local.x,1.066,1.69),bound(local.z,1.22,1.975))
      }
    } else if(active.orbit){
      const ratio=1.54/Math.min(canvas.clientHeight,canvas.clientWidth)
      aim.set(
        bound(start.x-delta.x*ratio,inspect?-.68:-.364,inspect?.59:.26),
        bound(start.y+delta.y*ratio,-.078,inspect?.364:.058),
      )
    } else if(active.part==='land')swipe(1.15)
    events.invalidate()
  }

  function release(event:PointerEvent){
    if(!active || event.pointerId!==active.id)return
    const gesture=active
    active=undefined
    if(root.hasPointerCapture(event.pointerId))root.releasePointerCapture(event.pointerId)
    if(!inspect)aim.set(0,0)
    root.style.cursor=''
    if(event.type==='pointerup' && !gesture.dragged){
      if(gesture.part==='key'||gesture.part==='keyboard'||gesture.part==='display'){
        canvas.focus({preventScroll:true})
      } else canvas.blur()
      activate(gesture)
    }
    events.invalidate()
  }

  function leave() {
    pending=undefined
    hover='land'
    root.style.cursor=''
    events.invalidate()
  }

  function keyboardClick(event:MouseEvent){
    const name=(event.target as HTMLElement).dataset.part as Part | undefined
    if(event.detail===0 && name)activate({part:name})
  }

  function keydown(event:KeyboardEvent){
    if(event.metaKey || event.ctrlKey || event.altKey || event.isComposing)return
    if(event.key==='Escape'){
      power(true)
      hover='land'
      events.inspect(false)
      events.invalidate()
      return
    }
    if(event.target===body && event.key.startsWith('Arrow')){
      event.preventDefault()
      events.inspect(true)
      aim.x=bound(aim.x+(event.key==='ArrowLeft'?.1:event.key==='ArrowRight'?-.1:0),-.68,.59)
      aim.y=bound(aim.y+(event.key==='ArrowDown'?.06:event.key==='ArrowUp'?-.06:0),-.078,.364)
      events.invalidate()
      return
    }
    if(event.target!==canvas && event.target!==keyboard && event.target!==screen)return
    if(event.target!==canvas && !keys.editing && ['Enter',' '].includes(event.key))return
    if(!acceptsKey(event.key) || event.key==='Shift')return
    event.preventDefault()
    type(event.key)
  }

  const signal=new AbortController()
  const options={signal:signal.signal}
  root.addEventListener('pointerdown',press,options)
  root.addEventListener('pointermove',move,options)
  root.addEventListener('pointerup',release,options)
  root.addEventListener('lostpointercapture',release,options)
  root.addEventListener('pointercancel',release,options)
  root.addEventListener('pointerleave',leave,options)
  root.addEventListener('click',keyboardClick,options)
  root.addEventListener('keydown',keydown,options)

  // Flex the coiled lead near its free end. The last loops stay plugged into the case.
  function moveMouse(response:number) {
    const pos=pc.mouse.position
    if(pos.x===target.x && pos.z===target.y)return
    pos.x+=(target.x-pos.x)*response
    pos.z+=(target.y-pos.z)*response
    if(Math.abs(target.x-pos.x)+Math.abs(target.y-pos.z)<.0001)pos.set(target.x,pos.y,target.y)
    for(let i=0;i<=length;i++){
      const u=clamp(1-i/length*1.27)
      const w=u*u*(3.-2.*u)
      for(let j=0;j<strand;j++){
        const index=i*strand+j
        cord.setX(index,neutral[3*index]!+w*(pos.x-rest.x))
        cord.setZ(index,neutral[3*index+2]!+w*(pos.z-rest.y))
      }
    }
    cord.needsUpdate=true
    pc.cord.computeBoundingSphere()
  }

  function update(dt:number,instant:boolean,inspecting:boolean) {
    reduced=instant
    if(inspect!==inspecting){
      inspect=inspecting
      body.setAttribute('aria-pressed',String(inspect))
      if(!inspect)aim.set(0,0)
    }
    if(pending){
      hover=pick(pending).part
      root.style.cursor=hover==='case'||hover==='mouse'?'grab':hover==='land'?(inspect?'grab':''):'pointer'
      pending=undefined
      if(hover==='land')swipe(.43)
    }
    const ease=(rate:number)=>instant?1:1-Math.exp(-dt*rate)
    field.advance(dt)
    orbit.lerp(aim,ease(active?.orbit?18:5.5))
    zoom+=(Number(inspect)-zoom)*ease(6.85)
    if(Math.abs(Number(inspect)-zoom)<.0001)zoom=Number(inspect)
    keys.animate(dt,active?.key,instant)
    const pressed=active?.part==='mouse' || (!instant && click>0)
    pc.switchCap.position.y+=((pressed?.091:.103)-pc.switchCap.position.y)*ease(42)
    moveMouse(ease(22))
    const pushing=active?.part==='drive'||(!instant && push>0)
    pc.button.position.z+=((pushing?-.004:.017)-pc.button.position.z)*ease(45)
    pc.disk.position.z+=((ejected?.42:0)-pc.disk.position.z)*ease(ejected?9.1:12.)
    const awake=on
    const idle=hover!=='display' && active?.part!=='mouse' && !keys.editing && !greeting
    pc.crt.prompt.value+=(Number(idle)-pc.crt.prompt.value)*ease(14.)
    pc.crt.power.value+=(Number(awake)-pc.crt.power.value)*ease(9.5)
    pc.lamp.color.set(awake?'#b4fa85':'#7c784f')
    uniforms.heart.value=Number(greeting>2.8)
    if(active?.part==='mouse')uniforms.gaze.value.set((target.x-rest.x)*4,(rest.y-target.y)*3)
    greeting=Math.max(0,greeting-dt)
    click=Math.max(0,click-dt)
    push=Math.max(0,push-dt)
    return {orbit,zoom}
  }

  function brush(event: PointerEvent) {
    point(event)
    field.brush(range.ray, .43)
  }
  return {update,project,brush,dispose:()=>signal.abort()}
}
