import {
  CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  Path, Shape, TubeGeometry, Vector3, type BufferGeometry, type Material,
} from 'three'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { polymer } from './sunlight'
import { display } from './display'
import { keyboard } from './keyboard'
import type { MeadowUniforms } from './meadow'

import { baffle, housing, outline, surround } from './housing'

function place(parent:Group, geometry:BufferGeometry, material:Material, x:number, y:number, z:number) {
  const mesh = new Mesh(geometry,material)
  mesh.position.set(x,y,z)
  mesh.castShadow=true
  parent.add(mesh)
  return mesh
}

function box(parent:Group, material:Material, w:number,h:number,d:number,
  x:number,y:number,z:number,radius=.01) {
  return place(parent,new RoundedBoxGeometry(w,h,d,4,radius),material,x,y,z)
}

function enclosure(body:Group, uniforms:MeadowUniforms) {
  const shell = polymer(uniforms,'#f3dfbc')
  shell.defines={ HOUSING:1 }
  const edge = polymer(uniforms,'#ae956c')
  const gap = polymer(uniforms,'#211c12')

  // Separate the two halves of the enclosure with a narrow recessed part line.
  place(body,housing(),shell,0,0,0)
  for(const side of [-1,1])place(body,baffle(side),gap,0,0,0)
  box(body,edge,1.612,2.017,.043,0,1.04,.404,.008)
  box(body,shell,1.592,.433,.273,0,.191,.537,.051)

  // Lip around the glass and a stepped cutout for the disk drive.
  const face = new Shape()
  outline(face,1.583,1.727,.068,0,1.174)
  const recess = new Path()
  outline(recess,1.414,1.122,.085,0,1.335)
  const slot = new Path()
  slot.moveTo(-.041,.47)
  slot.lineTo(.667,.47)
  slot.lineTo(.667,.595)
  slot.lineTo(.441,.595)
  slot.lineTo(.411,.575)
  slot.lineTo(-.041,.575)
  slot.closePath()
  face.holes.push(recess,slot)
  const frame = new ExtrudeGeometry(face,{
    depth:.307,bevelThickness:.043,bevelSize:.021,bevelSegments:9,curveSegments:12,
  })
  const p=frame.attributes.position!
  for(let i=0;i<p.count;i++)if (p.getZ(i)<0)p.setZ(i,p.getZ(i)*.58)
  place(body,frame,shell,0,0,.434)
  place(body,surround([
    [1.408,1.116,.085,.783],[1.382,1.095,.081,.773],
    [1.292,1.038,.105,.692],[1.274,1.028,.112,.681],
  ]),shell,0,1.335,0)
  const gasket=polymer(uniforms,'#262123')
  place(body,surround([
    [1.285,1.04,.107,.684],[1.261,1.026,.11,.688],
    [1.237,1.003,.115,.679],[1.212,.977,.121,.641],
  ]),gasket,0,1.335,0)
  box(body,gap,1.421,1.153,.045,0,1.335,.588,.024)
  const crt = display(uniforms)
  body.add(crt.mesh)

  const drive = new Group()
  drive.userData.part='drive'
  drive.position.set(.31,.535,.697)
  body.add(drive)
  box(drive,edge,.715,.15,.021,0,0,-.026)
  box(drive,gap,.683,.048,.019,0,0,-.008)
  const button = box(drive,shell,.155,.046,.07,.251,0,.017,.006)
  const disk = new Group()
  drive.add(disk)
  box(disk,polymer(uniforms,'#242733'),.534,.029,.47,-.071,.002,-.239,.005)
  box(disk,polymer(uniforms,'#e5d9c3'),.418,.002,.183,-.071,.017,-.113)
  box(disk,polymer(uniforms,'#cd7741'),.418,.003,.021,-.071,.018,-.189)
  for (let i=0;i<3;i++) box(disk,edge,.33,.003,.003,-.079,.018,-.065-i*.037)

  const lamp = new MeshBasicMaterial({color:new Color('#70824b')})
  const led = place(body,new CylinderGeometry(.014,.013,.005,24),lamp,-.611,.528,.792)
  led.rotation.x=Math.PI/2
  led.userData.part='power'
  const seat=place(body,new CylinderGeometry(.018,.021,.007,24),edge,-.611,.528,.787)
  seat.rotation.x=Math.PI/2
  seat.userData.part='power'
  for(let i=0;i<2;i++)box(body,gap,.031,.063,.009,.561+.084*i,.112,.666,.008)
  return {crt,led,lamp,disk,button,drive}
}

function mouse(parent:Group,uniforms:MeadowUniforms) {
  const shell = polymer(uniforms,'#f8d895')
  const joint = polymer(uniforms,'#a88d62')
  const mouse = new Group()
  mouse.userData.part='mouse'
  mouse.position.set(1.27,.09,1.58)
  parent.add(mouse)
  box(mouse,shell,.32,.067,.615,0,-.061,0,.023)
  box(mouse,joint,.32,.011,.615,0,-.034,0,.004)
  const top = new TessellateModifier(.093,6).modify(new RoundedBoxGeometry(.321,.157,.632,5,.039))
  const points = top.attributes.position!
  for(let i=0;i<points.count;i++){
    const z=points.getZ(i)
    const y=points.getY(i)
    points.setY(i,y-(.079+y)*z*z*2.18)
  }
  top.computeVertexNormals()
  place(mouse,top,shell,0,.041,0)
  const edge=box(mouse,joint,.195,.019,.211,0,.1,-.182,.008)
  edge.rotation.x=-.12
  const switchCap = box(mouse,shell,.183,.022,.199,0,.103,-.182,.01)
  switchCap.rotation.x=-.12

  const start=new Vector3(1.27,.125,1.278)
  const line=new CatmullRomCurve3([
    start, new Vector3(1.382,.219,.955), new Vector3(1.24,.216,.804),
    new Vector3(.926,.165,.81), new Vector3(.56,.168,.65),
  ])
  const coils:Vector3[]=[]
  const up=new Vector3(0,1,0)
  for(let i=0;i<=576;i++){
    const t=i/576
    const angle=t*Math.PI*96
    const side=line.getTangent(t).cross(up).normalize()
    const point=line.getPoint(t).addScaledVector(side,Math.sin(angle)*.018)
    point.y+=Math.cos(angle)*.018
    coils.push(point)
  }
  const cord=new TubeGeometry(new CatmullRomCurve3(coils),576,.011,7)
  place(parent,cord,polymer(uniforms,'#d1bb93'),0,0,0)
  return {mouse,switchCap,cord}
}

export function computer(uniforms:MeadowUniforms) {
  const desk=new Group()
  desk.rotation.y=-.503
  const body=new Group()
  body.userData.part='case'
  body.rotation.set(-.143,0,.047)
  body.position.set(-.035,-.026,.044)
  desk.add(body)
  return {desk,body,...enclosure(body,uniforms),...keyboard(desk,uniforms),...mouse(desk,uniforms)}
}
