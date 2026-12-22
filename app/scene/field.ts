import { DataTexture, LinearFilter, RGFormat, Ray, Vector3 } from 'three'
import { clamp, mix, noise } from './drawing'

function ramp(from: number,to: number,t: number) {
  const k=clamp((t-from)/(to-from))
  return k*k*(3-2*k)
}

// World units. The equipment sits in a shallow clearing below the crest.
// Use this exact height function for the ground mesh, vegetation and pointer picking.
export function hill(x:number,z:number) {
  const edge=Math.max(-x-1.6,0)
  const footprint=-.014-.19*edge+.19*Math.min(2.42,Math.max(x-1.52,0))
  const crest=.705+.20*x-.058*Math.max(0,x+1.1)-.159*Math.max(0,x-3.24)+.021*noise(x*1.6,z*.7)+.028*noise(x*.49,z)
  const bank=mix(footprint,crest,ramp(-.35,-3.66,z))
  const close=bank+.036*noise(x*1.72+8,z*1.36)*ramp(.9,2.38,Math.abs(x)+.25*z)
  if (z > 3.5) {
    const ground = -.04 + .12*noise(.3*x,.33*z) + .026*noise(1.7*x,1.1*z)
    return mix(close,ground,ramp(3.5,5.5,z))
  }
  if(z>=-3.55)return close
  const d=-z
  // A series of overlapping swells, with a slightly higher ridge in the distance.
  const folds=.31*Math.sin(x*.37+z*.81+.71*noise(x*.17,z*.1))+
    .23*Math.cos(x*.42-z*.57+1)+.091*noise(.57*x,.29*z)+.025*noise(1.5*x,.62*z)
  const far=-.091*d+.027*x-.184+(.76+d*.021)*folds-.115*Math.cos(.28*d+.45*x)
  return mix(close,far,ramp(-3.55,-7.23,z))
}

/** A small damped spring grid stores the wake of a brush through the grass. */
export function createField() {
  const nx=192,nz=320
  const height=25,width=15
  const data=new Uint8Array(nx*nz*2).fill(128)
  const texture=new DataTexture(data,nx,nz,RGFormat)
  const offset=new Float32Array(data.length)
  const velocity=new Float32Array(data.length)
  const last=new Vector3()
  const sample=new Vector3()
  let remaining=0
  let lastTime=-1000
  texture.magFilter=texture.minFilter=LinearFilter
  texture.needsUpdate=true

  function brush(ray:Ray, strength:number) {
    const now=performance.now()
    // March along the camera ray to a point just below the grass tips.
    if(ray.direction.y>.05)return
    let t=1.3
    for(;t<13;t+=.09){
      ray.at(t,sample)
      if(sample.y < hill(sample.x,sample.z)+.108) break
    }
    if(t>=13 || sample.z< -4.9)return
    const u=(sample.x+10.5)*nx/width
    const v=(sample.z+5)*nz/height
    const dx=now-lastTime<150?sample.x-last.x:0
    const dz=now-lastTime<150?sample.z-last.z:0
    lastTime=now
    last.copy(sample)
    const speed=Math.hypot(dx,dz)
    const reach=(.29+.024*t)*nx/width
    const count=Math.min(10,Math.ceil(speed*6)+1)
    for(let a=1;a<=count;a++){
      const px=u-(1-a/count)*dx*nx/width
      const pz=v-(1-a/count)*dz*nz/height
      for(let y=Math.max(0,Math.floor(pz-reach));y<Math.min(nz,pz+reach);y++){
        for(let x=Math.max(0,Math.floor(px-reach));x<Math.min(nx,px+reach);x++){
          const rx=(x-px)/reach,rz=(y-pz)/reach
          const f=Math.max(0,1-rx*rx-rz*rz)**2
          const i=(y*nx+x)*2
          const damp=1/(.13+speed)
          const impulse=(strength+Math.min(1.1,speed*4))*f
          velocity[i]=Math.max(-17,Math.min(17,velocity[i]!+(rx*19+dx*damp*8)*impulse))
          velocity[i+1]=Math.max(-17,Math.min(17,velocity[i+1]!+(rz*19+dz*damp*8)*impulse))
        }
      }
    }
    remaining=1.5
    return true
  }

  function advance(dt:number) {
    if(remaining<=0 || dt<=0) return
    remaining-=dt
    const damping=Math.exp(-dt*6.8)
    const c=Math.cos(dt*8.6),s=Math.sin(dt*8.6)
    for(let i=0;i<data.length;i++){
      const x=offset[i]!
      const v=velocity[i]!/8.6
      const next=remaining<=0?0:damping*(x*c+v*s)
      offset[i]=next
      velocity[i]=remaining<=0?0:damping*8.6*(v*c-x*s)
      data[i]=Math.min(255,Math.max(0,Math.round(128+next*126)))
    }
    texture.needsUpdate=true
  }
  return {texture,brush,advance}
}
