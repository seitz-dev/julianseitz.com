import * as T from 'three'
import { ball, box, enamel, group, mesh, PI, relief, ring, wire, type Planet, type XYZ } from './planetParts'

// Bowed, softly squared corners follow the silhouette of the YouTube player.
function tube(halfWidth: number) {
  const curve = new T.Shape()
  const h = halfWidth*.696
  curve.moveTo(0,h)
  for (const sign of [1,-1]) {
    const x = halfWidth*sign, y = h*sign
    curve.bezierCurveTo(.71*x,y,.853*x,.988*y,.938*x,.79*y)
    curve.bezierCurveTo(1.018*x,.594*y,1.018*x,-.594*y,.938*x,-.79*y)
    curve.bezierCurveTo(.853*x,-.988*y,.71*x,-y,0,-y)
  }
  return [curve]
}

function play() {
  const triangle = new T.Shape()
  triangle.moveTo(-.221,.298)
  triangle.quadraticCurveTo(-.221,.349,-.174,.32)
  triangle.lineTo(.356,.034)
  triangle.quadraticCurveTo(.418,0,.356,-.034)
  triangle.lineTo(-.174,-.32)
  triangle.quadraticCurveTo(-.221,-.349,-.221,-.298)
  triangle.closePath()
  return [triangle]
}

export function broadcast(): Planet {
  const model = new T.Group()
  const red = enamel(0xed0320,.235,.32,0x240006)
  const glass = enamel(0xff0019,.34,.24,0x960006)
  glass.envMapIntensity = .18
  const graphite = enamel(0x241528,.27,.36)
  const black = enamel(0x0d0a16,.51,.03)
  const pearl = enamel(0xfffdf8,.29,.08,0x675e54)
  const metal = enamel(0xffe4bb,.25,.8)
  const chrome = enamel(0xf9eaea,.23,.64)
  const light = enamel(0xffad4d,.29,.19,0xff7010)

  // Lacquered spherical cabinet, inset trim, domed glass and ceramic play symbol.
  ball(model,red,1)
  ring(model,graphite,.994,.015,.126)
  ring(model,metal,.996,.009,.093)
  ring(model,red,.971,.044,-.157)
  const screen = group(model,0,.052,0)
  relief(screen,tube(.82),metal,.019,.41,1.022)
  relief(screen,tube(.783),graphite,.038,.23,1.039)
  relief(screen,tube(.71),glass,.044,.19,1.067)
  relief(screen,play(),pearl,.012,.103,1.162)
  const panel = group(model)
  panel.rotation.x = .76
  for (let i=-4;i<=4;i++) {
    const vent = group(panel)
    vent.rotation.y = i*.058
    box(vent,black,[.034,.181-.004*i*i,.028],[0,0,.997],.014)
  }
  for (const sign of [-1,1]) {
    const control = group(panel)
    control.rotation.y = sign*.402
    ring(control,graphite,.091,.022,1)
    ring(control,metal,.075,.015,1.018)
    ball(control,sign === 1 ? light : pearl,.064,0,0,1.022).scale.z = .6
  }

  // Radio mast with a tapered open truss and two travelling signals.
  const mast = group(model)
  mast.rotation.z = .457
  box(mast,graphite,[.34,.085,.235],[0,1,0])
  box(mast,chrome,[.275,.055,.205],[0,1.057,0])
  for (let step=0;step<3;step++) {
    const a = .103-step*.027, b = a-.027, y = 1.07+step*.133
    for (const sign of [-1,1]) {
      const leg: XYZ = [a*sign,y,.01]
      wire(mast,step===1 ? pearl : red,[leg,[b*sign,y+.133,.01]],.022)
      wire(mast,chrome,[leg,[-b*sign,y+.133,.01]],.01)
    }
    box(mast,step===1 ? pearl : red,[a*2+.05,.031,.116],[0,y,.01],.012)
  }
  const beacon = ball(mast,light,.063,0,1.52,0)
  const signals = [-1,1].flatMap(sign => [.131,.211].map((r,i) => {
    const wave = mesh(mast,new T.TorusGeometry(r,.014,8,24,1.82),i ? light : pearl,0,1.52,0)
    wave.rotation.z = (sign < 0 ? PI : 0)-.91
    return wave
  }))

  // An orbiting relay with two hinged arrays and a spun-metal dish.
  const relay = group(model,1.04,.829,.12)
  box(relay,metal,[.222,.25,.205],[0,0,0],.038)
  box(relay,graphite,[.119,.121,.054],[0,0,.103],.016)
  ball(relay,light,.034,0,0,.142)
  const panelBlue = enamel(0x273364,.34,.38)
  for (const sign of [-1,1]) {
    box(relay,chrome,[.13,.041,.042],[sign*.155,.01,0],.011)
    box(relay,metal,[.251,.172,.04],[sign*.322,.01,0],.012)
    for (let col=0;col<3;col++) {
      box(relay,panelBlue,[.063,.144,.036],[sign*(.247+col*.075),.01,.014],.006)
    }
  }
  const dish = mesh(relay,new T.SphereGeometry(.169,32,12,0,2*PI,0,PI/2),chrome,0,-.211,0)
  dish.scale.y = .61
  const lip = ring(relay,pearl,.166,.014)
  lip.rotation.x = PI/2
  lip.position.y = -.211
  box(relay,graphite,[.023,.096,.023],[0,-.254,0],.01)
  ball(relay,light,.032,0,-.302,0)
  const moons = [[-1.15,.23,.06],[-1.23,-.35,.12],[.97,-.756,-.16],[1.151,-.533,-.13]] as const
  const fragments = moons.map(([x,y,z],i) => ball(model,i%2 ? metal : red, i%2 ? .055 : .089,x,y,z))
  return {
    model, pose:[-.058,-.108,.065],
    animate(time,hover) {
      relay.rotation.set(-.33+Math.cos(time*.88)*.09,.22+.26*Math.sin(time*.84),-.694+hover*.14)
      relay.position.y = .879 + Math.sin(time*1.31)*.092 + hover*.104
      relay.position.x = 1.076 + Math.cos(time*1.31)*.099
      glass.emissiveIntensity = .64+hover*.48
      const pulse = Math.sin(time*3.7)
      beacon.scale.setScalar(1+pulse*.12)
      signals.forEach((wave,i) => { wave.scale.setScalar(1+pulse*.068 + hover*(i%2 ? .22 : .11)) })
      fragments.forEach((orb,i) => { orb.position.y = moons[i]![1] + Math.cos(time*1.11+i*3)*.084 })
    },
  }
}
