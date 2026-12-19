import * as T from 'three'
import linkedin from '~/assets/icons/linkedin.svg?raw'
import github from '~/assets/icons/github.svg?raw'
import { ball, blocks, box, enamel, group, mesh, outline, PI, relief, ring, wire, type Planet, type XYZ } from './planetParts'

// Repeatable patterns keep the still renders and interactive models aligned.
function sampler(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
}

export function network(): Planet {
  const model = new T.Group()
  const random = sampler(98)
  const pearl = enamel(0xf7fcff, .25, .08, 0x1f364b)
  const blue = enamel(0x0061ce, .28, .28, 0x000c35)
  const lights = enamel(0x85eeff,.21,.25,0x36cbff)
  const tracks = enamel(0x008df2, .37, .18, 0x001d55)
  ball(model, blue, 1)
  const globe = group(model)
  globe.rotation.set(.1, .05, -.23)
  for (let i = 0; i < 8; i++) ring(globe, tracks, .999, .006).rotation.y = PI*i/8
  for (let i = -3; i <= 3; i++) {
    const y = Math.sin(i*.37)
    const latitude = ring(globe, tracks, Math.cos(i*.37), .006)
    latitude.rotation.x = PI/2
    latitude.position.y = y
  }

  const buildings = blocks(model, .055, enamel(0xffffff,.27,.3))
  const windows = blocks(model, 0, enamel(0xffffff,.29,.13,0x173b51))
  const palette = [0x115bc5,0x003278,0x1a94ef,0x00388e,0x2881ed]
  // Each skyline follows a different meridian. The antennae sit on stepped roofs.
  function tower(degrees: number, elevation: number, h: number, w: number, spire = false) {
    const site = new T.Object3D()
    site.rotation.set(elevation, 0, -degrees*PI/180, 'ZXY')
    const color = palette[Math.floor(random()*palette.length)]!
    buildings.add(site,color,[w,h+.1,w],0,.95+h*.5,0)
    buildings.add(site,0x9bdeff,[w,.014,w],0,1+h,0)
    buildings.add(site,color,[w*.72,.045,w*.72],0,1.028+h,0)
    if (spire) {
      buildings.add(site,0x58afff,[.036,.1,.036],0,1.08+h,0)
      buildings.add(site,0xbceeff,[.012,.23,.012],0,1.12+h,0)
      const tip = new T.Vector3(0,1.235+h,0).applyEuler(site.rotation)
      ball(model,lights,.026,tip.x,tip.y,tip.z)
    }
    const columns = w > .13 ? 3 : 2
    for (let j=0; j<(h-.015)/.045; j++) {
      for (let k=0; k<columns; k++) {
        if (random() < .19) continue
        const lit = random() > .82 ? 0xffe5a7 : 0x72dfff
        windows.add(site,lit,[w/(columns*1.7),.021,.009],w*((k+.5)/columns-.5),1.016+j*.045,w*.51)
      }
    }
  }
  const skyline = [
    [-68,.12],[-60,.22],[-52,.34],[-43,.18],[-35,.39],[-26,.29],[-17,.52],[-8,.26],[1,.13],
    [29,.16],[37,.26],[45,.34],[53,.16],[61,.22],[70,.1],
    [107,.12],[115,.25],[123,.19],[130,.12],[140,.07],
    [-116,.07],[-126,.14],[-134,.23],[-142,.13],[-150,.09],
  ] as const
  skyline.forEach(([a,h],i) => {
    tower(a,.018,h,.136, a === -17 || a === 45)
    if (i%3 !== 0) tower(a+4,.24,h*.48,.113)
  })

  buildings.finish()
  windows.finish()
  const routes: XYZ[][] = [
    [[-.98,.17,.25],[-1.27,.72,.37],[-1.06,1.16,.31],[-.54,1.15,.18]],
    [[.09,.92,.06],[.56,1.35,-.08],[1.17,1.01,.02],[1.08,.47,.1]],
    [[-.88,-.43,.09],[-1.37,-.15,.56],[-1.05,.32,.67],[-.6,.5,.32]],
    [[.19,-.89,.25],[.85,-1.02,.45],[1.29,-.54,.47],[.88,.1,.24]],
  ]
  const nodes = routes.map((points,i) => {
    const path = wire(model,lights,points,.009)
    const bead = ball(model,i%2 ? lights : pearl,.052)
    return { path, bead }
  })
  relief(model, outline(linkedin,1.035,true), pearl,.018,.26,1.136)
  return {
    model, pose: [-.065,.14,.028],
    animate(time,hover) {
      nodes.forEach(({path,bead},i) => {
        bead.position.copy(path.getPointAt(.5 + .425*Math.sin(time*.58+i*2.3 + hover*.78)))
        bead.scale.setScalar(1+hover*.34)
      })
    },
  }
}

export function source(): Planet {
  const model = new T.Group()
  const random = sampler(72)
  const charcoal = enamel(0x171931,.44,.44)
  const mint = enamel(0x60ffc3,.23,.16,0x26dc87)
  const tiles = group(model)
  tiles.rotation.z = -.19
  ball(tiles, charcoal,.915)
  const contributions = blocks(tiles,.1,enamel(0xffffff,.34,.35))
  const cell = new T.Object3D()
  const colors = [0x182241,0x343856,0x282c43,0x3b425f,0x151926,0x084844,0x008c67,0x00d892,0x58f7b3]
  for (let row = -8; row <= 8; row++) {
    const phi = row*PI/17
    const count = Math.round(Math.cos(phi)*34)
    for (let col=0;col<count;col++) {
      const angle = col*2*PI/count
      const level = Math.floor(random()*colors.length)
      const height = .083 + random()*.06 + (level >= 5 ? random()*.058 : 0)
      if (Math.cos(phi)*Math.cos(angle) > .78) continue
      cell.rotation.set(-phi,angle,0,'YXZ')
      contributions.add(cell, colors[level]!, [.168,.166,height+.04],0,0,.87+height*.5)
    }
  }
  contributions.finish()
  const plate = mesh(model,new T.CylinderGeometry(.724,.772,.14,80),charcoal,0,0,.8)
  plate.rotation.x = PI/2
  ring(model, mint,.729,.017,.854)
  ball(model,enamel(0x101325,.39,.26),.73,0,0,.85).scale.z = .27
  relief(model,outline(github,1.314),enamel(0xedfff8,.25,.2,0x162e2a),.011,.22,1.136)

  const branch = group(model)
  const trace: XYZ[] = [[-.95,-.21,0],[-1.23,.21,.19],[-1.1,.82,.22],[-.56,1.18,.08],[.24,1.17,-.19],[.69,.72,-.15]]
  const line = wire(branch,mint,trace,.016)
  wire(branch,mint,[trace[2]!,[-.89,1.19,.08],[-.41,1.39,-.05],[-.04,1.24,-.09]],.013)
  for (const p of [trace[2]!,trace[4]!,[-.56,1.38,-.02] as XYZ]) {
    ball(branch,mint,.067,...p)
    ball(branch,charcoal,.037,p[0],p[1],p[2]+.045)
  }
  const commit = ball(branch,enamel(0xe4ffef,.2,.1,0x8bffb6),.041)
  const loose: XYZ[] = [[-1.1,-.63,.25],[-1.31,-.35,.13],[1.08,.57,.01],[1.22,.32,-.24],[1.07,-.62,.26],[.81,-.89,-.09],[.89,.94,.06]]
  const voxels = loose.map((p,i) => {
    const side = [.2,.092,.16,.083,.194,.094,.081][i]!
    return box(model, i%2 ? mint : enamel(0x13c985,.28,.24),[side,side,side],p,.018)
  })
  return {
    model, pose: [-.05,.085,-.042],
    animate(time, hover) {
      commit.position.copy(line.getPointAt(.5+.44*Math.sin(time*.58+hover)))
      voxels.forEach((cube,i) => {
        cube.rotation.set(.5+i*.12,.38+i+time*.24, time*.17+i*.52)
        cube.position.y = loose[i]![1] + Math.sin(i*1.68+time*1.23)*.048
        cube.position.x = loose[i]![0]*(1+.072*hover)
      })
    },
  }
}

// Use continuous curves for the earpieces and oval cutouts. The small overlaps
// in the flat Discord SVG produce self-intersections when extruded with a lip.
function discordFace() {
  const s = new T.Shape()
  s.moveTo(-.217,.469)
  s.lineTo(-.183,.4)
  s.quadraticCurveTo(0,.425,.183,.4)
  s.lineTo(.217,.469)
  s.quadraticCurveTo(.357,.446,.472,.389)
  s.quadraticCurveTo(.689,.073,.653,-.31)
  s.quadraticCurveTo(.506,-.418,.343,-.469)
  s.lineTo(.273,-.366)
  s.quadraticCurveTo(.327,-.345,.381,-.31)
  s.lineTo(.355,-.285)
  s.quadraticCurveTo(0,-.449,-.355,-.285)
  s.lineTo(-.381,-.31)
  s.quadraticCurveTo(-.327,-.345,-.273,-.366)
  s.lineTo(-.343,-.469)
  s.quadraticCurveTo(-.506,-.418,-.653,-.31)
  s.quadraticCurveTo(-.689,.073,-.472,.389)
  s.quadraticCurveTo(-.357,.446,-.217,.469)
  for (const x of [-.211,.211]) {
    const eye = new T.Path()
    eye.absellipse(x,-.048,.132,.147,0,PI*2,false,0)
    s.holes.push(eye)
  }
  return s
}

export function chat(): Planet {
  const model = new T.Group()
  const violet = enamel(0x5546f8,.33,.14,0x130c59)
  const indigo = enamel(0x32219b,.24,.36,0x09072e)
  const lavender = enamel(0xaf8dff,.27,.24,0x140c35)
  const pearl = enamel(0xfffaff,.26,.09,0x31204a)
  const cushion = enamel(0x23194b,.64,.07)
  const pink = enamel(0xff69dc,.18,.25,0xb92587)
  ball(model,violet,1)
  relief(model,[discordFace()],pearl,.018,.257,1.139)

  const phones = group(model)
  phones.rotation.x = -.18
  const arch = (mat: T.Material, r: number, depth: number, z: number) => {
    const band = mesh(phones,new T.TorusGeometry(r,depth,16,72,PI),mat,0,.015,z)
    band.scale.y = 1.14
    band.scale.z = 1.7
  }
  arch(indigo,1.082,.084,0)
  arch(lavender,1.098,.046,.083)
  arch(pink,1.066,.014,.137)
  for (const sign of [-1,1]) {
    const ear = group(phones,sign*1.087,.023,.02)
    ear.rotation.z = sign*-.132
    box(ear,cushion,[.29,.745,.66],[-sign*.079,0,0],.144)
    box(ear,lavender,[.253,.78,.705],[sign*.1,0,0],.123)
    box(ear,indigo,[.149,.662,.6],[sign*.194,0,0],.074)
    box(ear,pink,[.057,.456,.402],[sign*.266,0,0],.027)
    box(ear,violet,[.073,.402,.378],[sign*.289,0,0],.036)
    box(ear,lavender,[.146,.25,.186],[sign*.055,.393,-.012],.05)
  }

  const mist = enamel(0xb7adff,.53,.08,0x211749)
  const clouds = group(model)
  for (const [x,y,z,size] of [[-.94,-.692,.24,.86],[.866,-.76,.21,1],[-.41,-.954,.31,.55]] as const) {
    const cloud = group(clouds,x,y,z)
    cloud.scale.setScalar(size)
    cloud.rotation.z = x*.25
    ball(cloud,mist,.159,-.23,-.019,.03)
    ball(cloud,pearl,.237,-.059,.046,.04)
    ball(cloud,mist,.19,.126,.006,.125)
    ball(cloud,pearl,.123,.275,-.046,0)
    ball(cloud,lavender,.061,.463,-.067,-.027)
  }
  const bubble = group(model,.956,1.036,.336)
  bubble.rotation.z = .185
  box(bubble,pearl,[.61,.434,.212],[0,0,0],.105)
  const tail = new T.Shape()
  tail.moveTo(-.18,-.292)
  tail.lineTo(-.18,-.149)
  tail.lineTo(-.024,-.149)
  tail.closePath()
  mesh(bubble,new T.ExtrudeGeometry(tail,{ depth:.076, bevelSize:.018, bevelThickness:.018 }),pearl,0,0,-.038)
  const dots = [-1,0,1].map(i => ball(bubble,violet,.047,i*.138,.005,.115))
  const stars = [[-1.181,.872,.16],[-.964,1.145,.031],[1.384,-.556,.14]].map(([x,y,z],i) => {
    const star = group(model,x,y,z)
    const shape = new T.Shape()
    shape.moveTo(0,.16)
    shape.quadraticCurveTo(.012,.018,.123,0)
    shape.quadraticCurveTo(.012,-.018,0,-.16)
    shape.quadraticCurveTo(-.012,-.018,-.123,0)
    shape.quadraticCurveTo(-.012,.018,0,.16)
    mesh(star,new T.ExtrudeGeometry(shape,{ depth:.042, bevelSize:.01, bevelThickness:.012 }),i===1 ? pearl : pink)
    return star
  })
  return {
    model, pose:[-.054,-.155,-.105],
    animate(time,hover) {
      bubble.position.y = 1.032 + Math.sin(time*1.52)*.051 + hover*.07
      bubble.rotation.y = -.17 + Math.sin(time*.9)*.18
      clouds.rotation.z = Math.sin(time*.8)*.034
      dots.forEach((dot,i) => { dot.position.y = Math.max(0,Math.sin(3.8*time-i*.97))*.042 })
      stars.forEach((star,i) => { star.scale.setScalar((i ? .62 : 1) + Math.sin(time*2.1+i)*.165 + hover*.14) })
    },
  }
}
