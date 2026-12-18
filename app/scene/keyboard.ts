import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { polymer } from './sunlight'
import { layer } from './drawing'
import type { MeadowUniforms } from './meadow'

const rows=[
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1.5],
  [1.5,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1.75,1,1,1,1,1,1,1,1,1,1,1,1.75],
  [2.25,1,1,1,1,1,1,1,1,1,1,2.25],
  [1.5,1.5,1,6.5,1,1,1,1],
]
const legends=['\`1234567890-=⌫','⇥QWERTYUIOP[]\\',"⇪ASDFGHJKL;'↵",'⇧ZXCVBNM,./⇧','⌃⌥⌘ ⌘⌥←→']

// A dished cap with rounded shoulders, tapered skirts and a flat mounting lip.
function keycap(units:number,row:number,column:number){
  const data:number[]=[],uv:number[]=[],triangles:number[]=[]
  const nx=units>2?18:10,nz=8
  const half=units*.0602-.0195
  const space=units>5
  function point(u:number,v:number,offset:number,drop:number){
    const w=half+offset,d=.0425+offset
    const r=.0075+offset*.16
    let x=u*w,z=v*d
    const a=Math.max(0,Math.abs(x)-w+r)
    const b=Math.max(0,Math.abs(z)-d+r)
    const factor=Math.min(1,r/Math.max(.001,Math.hypot(a,b)))
    x-=Math.sign(x)*a*(1-factor)
    z-=Math.sign(z)*b*(1-factor)
    const dish=space?.004-.005*v*v:(.0084*u*u+.0024*v*v)/Math.sqrt(units)
    const slope=space?0:(row-2)*z*.068
    const top=.018+(slope+dish)*Math.max(0,1-drop/.044)
    data.push(x,top-drop,z)
    uv.push((column+.5+.426*u)/16,1-(row*96+48+41*v)/512)
  }
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const a=data.length/3
    point(2*i/nx-1,2*j/nz-1,0,0)
    if(i<nx && j<nz)triangles.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)
  }

  const edge:number[]=[]
  for(let i=0;i<nx;i++)edge.push(i)
  for(let j=0;j<nz;j++)edge.push(j*(nx+1)+nx)
  for(let i=nx;i>0;i--)edge.push(nz*(nx+1)+i)
  for(let j=nz;j>0;j--)edge.push(j*(nx+1))
  let prev=edge
  for(const [offset,drop] of [[.003,.0006],[.0055,.003],[.007,.007],[.0155,.057],[.015,.068]] as const){
    const start=data.length/3
    const current:number[]=[]
    for(const [i,k] of edge.entries()){
      const u=k%(nx+1)/nx*2-1
      const v=Math.floor(k/(nx+1))/nz*2-1
      point(u,v,offset,drop)
      const next=(i+1)%edge.length
      triangles.push(prev[i]!,prev[next]!,start+i,prev[next]!,start+next,start+i)
      current.push(start+i)
    }
    prev=current
  }
  const cap=new BufferGeometry()
  cap.setAttribute('position',new Float32BufferAttribute(data,3))
  cap.setAttribute('uv',new Float32BufferAttribute(uv,2))
  cap.setIndex(triangles)
  cap.computeVertexNormals()
  return cap
}

export function keyboard(desk: Group, uniforms: MeadowUniforms) {
  const board=new Group()
  board.userData.part='keyboard'
  board.position.set(-.135,.178,1.625)
  board.rotation.set(.236,.061,0)
  desk.add(board)
  const shell=polymer(uniforms,'#f8dfaf')
  const seam=polymer(uniforms,'#9e8259')
  const bed=polymer(uniforms,'#775e3d')
  function chassis(w:number,h:number,d:number,y:number,material:typeof shell,r:number) {
    const part=new Mesh(new RoundedBoxGeometry(w,h,d,4,r),material)
    part.position.y=y
    part.castShadow=true
    board.add(part)
    return part
  }
  const base=chassis(1.944,.175,.885,-.113,shell,.014)
  // Taper the base down to the turf while the upper deck tilts toward the viewer.
  const foot=base.geometry.attributes.position!
  for(let i=0;i<foot.count;i++){
    if(foot.getY(i)<0){
      const floor=(foot.getZ(i)*Math.sin(.236)-.182)/Math.cos(.236)
      foot.setY(i,foot.getY(i)+floor+.2005)
    }
  }
  base.geometry.computeVertexNormals()
  chassis(1.94,.009,.882,-.022,seam,.002)
  chassis(1.95,.071,.894,.015,shell,.017)
  chassis(1.75,.006,.681,.05,bed,.003).position.z=0
  const caps=polymer(uniforms,'#dfc9a6')
  const atlas=layer(1024,512)
  atlas.fillStyle='#fff'
  atlas.fillRect(0,0,1024,512)
  atlas.font='bold 25px monospace'
  atlas.textAlign='center'
  atlas.fillStyle='#695844'
  const texture=new CanvasTexture(atlas.canvas)
  texture.anisotropy=4
  caps.defines={ KEYS: 1 }
  caps.uniforms.labels={value:texture}
  const keys:Mesh[]=[]
  rows.forEach((row,j)=>{
    let x=-.873
    for (const [i,units] of row.entries()){
      const label=legends[j]![i]!
      atlas.fillText(label,i*64+22,j*96+40)
      const w=units*.1204
      const key=new Mesh(keycap(units,j,i),caps)
      key.position.set(x+w/2,.074+(j-2)**2*.0009,j*.136-.272)
      key.userData={part:'key',label,rest:key.position.y}
      key.castShadow=true
      board.add(key)
      keys.push(key)
      x+=w
    }
  })
  return {keys,board,labels:texture}
}
