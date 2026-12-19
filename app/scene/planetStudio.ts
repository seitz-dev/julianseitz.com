import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { broadcast } from './broadcast'
import { network, source, chat } from './planets'

// One environment, one shadow map and four viewports keep GPU memory bounded.
export function createStudio(renderer: T.WebGLRenderer) {
  const extent = 1.96
  const camera = new T.OrthographicCamera(-extent,extent,extent,-extent,.1,18)
  camera.position.z = 6
  const scene = new T.Scene()
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(room,.047)
  room.dispose()
  pmrem.dispose()
  scene.environment = env.texture
  scene.environmentIntensity = .35

  const key = new T.DirectionalLight(0xfff1e9,3.14)
  key.position.set(-3.75,5,4.6)
  key.castShadow = true
  key.shadow.mapSize.set(512,512)
  Object.assign(key.shadow.camera,{left:-1.79,right:1.79,bottom:-1.79,top:1.79,near:3,far:12})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias = -.0004
  key.shadow.normalBias = .006
  key.shadow.radius = 4
  const rim = new T.DirectionalLight(0xd2ecff,4.85)
  rim.position.set(2.7,3,-4.5)
  const bounce = new T.DirectionalLight(0x95ceff,1.2)
  bounce.position.set(-3,-1,-2)
  scene.add(key, rim, bounce, new T.HemisphereLight(0xe2ecff,0xa8a5ff,.42))
  const worlds = [network(),source(),broadcast(),chat()]
  const accent = [0x2fbcff,0x56ffaf,0xff6054,0xf48fff]

  function render(index: number, time = 0, hover = 0, x = 0, y = 0) {
    const { model, pose, animate } = worlds[index]!
    const phase = time*.72 + index*1.8
    model.rotation.set(
      pose[0] - y*.083 + Math.sin(phase)*.024,
      pose[1] + x*.104 + Math.sin(phase*.81)*.047 + hover*(index%2 ? -.116 : .116),
      pose[2] + Math.sin(phase*.64)*.022,
    )
    model.position.y = Math.sin(phase*1.42)*.042 + hover*.053
    model.scale.setScalar(1+.078*hover)
    animate(time,hover)
    bounce.color.setHex(accent[index]!)
    bounce.intensity = 1.84 + hover*.95
    scene.add(model)
    renderer.render(scene,camera)
    scene.remove(model)
  }

  function dispose() {
    env.dispose()
    key.shadow.dispose()
    const resources = new Set<T.BufferGeometry | T.Material | T.InstancedMesh>()
    for (const { model } of worlds) {
      model.traverse(child => {
        if (child instanceof T.InstancedMesh) resources.add(child)
        if (child instanceof T.Mesh) {
          resources.add(child.geometry)
          resources.add(child.material)
        }
      })
    }
    resources.forEach(resource => resource.dispose())
  }
  return { render, dispose, extent }
}
