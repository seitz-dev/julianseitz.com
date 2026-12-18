import { Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry } from 'three'
import { hill } from './field'
import { randomSource } from './drawing'

type Vertex=[number,number,number]

// One curved blossom, repeated at different sizes. Coordinates above y=1 are
// relative to the end of its bent stem, so the flower travels with the stalk.
export function wildflowers(){
  const geometry=new InstancedBufferGeometry()
  const points:number[]=[], uv:number[]=[]
  const triangle=(a:Vertex,b:Vertex,c:Vertex,material:number)=>{
    points.push(...a,...b,...c)
    for(const v of [a,b,c])uv.push(material,Math.hypot(v[0],v[2]))
  }
  for(let j=0;j<6;j++){
    const a=j/6,b=(j+1)/6
    triangle([-.006,a,0],[.006,a,0],[.006,b,0],0)
    triangle([-.006,a,0],[-.006,b,0],[.006,b,0],0)
  }
  for(let i=0;i<14;i++){
    const angle=i*Math.PI*2/14
    const polar=(r:number,da:number,y:number):Vertex=>[Math.cos(angle+da)*r,1+y,Math.sin(angle+da)*r]
    const size=.143+.016*Math.sin(i*32)
    const tip=.037+.018*Math.sin(i*14)
    const root=polar(.022,0,.009)
    const l=polar(size*.69,-.17,.024), r=polar(size*.69,.169,.025)
    const a=polar(size*.95,-.09,tip),b=polar(size*.95,.092,tip+.003)
    triangle(root,l,r,2)
    triangle(l,r,a,2)
    triangle(r,a,b,2)
    triangle(a,b,polar(size,0,tip+.003),2)
    const inner=polar(.034,-.227,.035), outer=polar(.034,.227,.035)
    const u=polar(.047,-.227,.013),v=polar(.047,.227,.013)
    triangle([0,1.046,0],inner,outer,1)
    triangle(inner,outer,u,1)
    triangle(u,v,outer,1)
  }
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))

  const origin:number[]=[], traits:number[]=[]
  const rand=randomSource(108)
  function seed(x:number,z:number,h:number,r:number){
    origin.push(x,hill(x,z)-.015,z)
    traits.push(h,r,rand()*6.28,rand())
  }
  // The taller flowers gather at the edge of the clearing and along the lens plane.
  for(const [x,z,h,r] of [
    [-2.85,2.96,.296,.48],[-2.78,2.85,.29,.461],[-2.63,1.27,.224,.299],[-2.54,1.17,.209,.216],
    [-2.5,.89,.226,.378],[-3.03,-1.05,.193,.282],[-2.39,-1.5,.175,.231],[-.84,2.73,.183,.275],
    [-.57,2.24,.189,.259],[.9,2.03,.18,.225],[.97,1.98,.218,.247],[1.36,.89,.22,.242],
    [.7,3.34,.259,.54],[1.9,-.9,.199,.249],[-1.52,-.89,.215,.189],[2.07,-2.13,.16,.175],
  ] as const) seed(x,z,h,r)
  for(let i=0;i<53;i++){
    const x=rand()*12-8,z=-.38-rand()*2.4
    if(Math.abs(x)<1.8)continue
    for(let j=rand()*3;j>0;j--)seed(x+rand()*.16,z+rand()*.17,.063+rand()*.079,.08+rand()*.096)
  }
  geometry.setAttribute('origin',new InstancedBufferAttribute(new Float32Array(origin),3))
  geometry.setAttribute('traits',new InstancedBufferAttribute(new Float32Array(traits),4))
  geometry.instanceCount=origin.length/3
  return geometry
}
