import {
  Color, DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, Matrix4, Mesh, MeshBasicMaterial,
  OrthographicCamera, ShaderMaterial, Vector3, WebGLRenderTarget, type Scene, type Material, type WebGLRenderer,
} from 'three'
import type { MeadowUniforms } from './meadow'

// The same sun-space depth field lights the molded plastic and both sides of each leaf.
export function sunlight(small: boolean) {
  const size = small ? 1344 : 2304
  const depth = new DepthTexture(size, size)
  depth.compareFunction = LessEqualCompare
  depth.magFilter = depth.minFilter = LinearFilter
  const target = new WebGLRenderTarget(size, size, { depthTexture: depth })
  const camera = new OrthographicCamera(-3.46,3.46,3.46,-3.46,.2,17)
  const sun = new Vector3(-.88,.68,.195).normalize()
  const center = new Vector3(-.58,.54,1.12)
  camera.position.copy(center).addScaledVector(sun,8)
  camera.lookAt(center)
  camera.updateMatrixWorld()
  const matrix = new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const solid = new MeshBasicMaterial({colorWrite:false,side:DoubleSide})
  const casters: {mesh:Mesh, surface: Material, depth: Material}[] = []

  function collect(scene: Scene) {
    scene.traverse(mesh=>{
      if (!(mesh instanceof Mesh) || !mesh.castShadow) return
      mesh.layers.enable(1)
      casters.push({mesh, surface:mesh.material, depth: mesh.customDepthMaterial ?? solid})
    })
  }
  camera.layers.set(1)
  return {
    uniforms: {
      sun: {value:sun},
      sunMatrix: {value:matrix},
      sunDepth: {value:depth},
      texel: {value:1/size},
    },
    collect,
    draw(renderer: WebGLRenderer, scene: Scene, focus: number) {
      // Follow the moving camera with a single directional shadow map.
      center.z = focus
      camera.position.copy(center).addScaledVector(sun,8)
      camera.lookAt(center)
      camera.updateMatrixWorld()
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      for(const caster of casters) caster.mesh.material = caster.depth
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      for(const caster of casters) caster.mesh.material = caster.surface
    },
    dispose() {
      for (const material of new Set(casters.map(c=>c.depth))) material.dispose()
      target.dispose()
    }
  }
}

export const shadows = `
  uniform highp sampler2DShadow sunDepth;
  uniform vec3 sun;
  uniform mat4 sunMatrix;
  uniform float texel;
  float visibleSun(vec3 world, float bias) {
    vec3 q = (sunMatrix * vec4(world,1.)).xyz * .5 + .5;
    float edge = max(abs(q.x-.5), abs(q.y-.5));
    if (edge > .5) return 1.;
    q.z -= bias;
    vec2 o = texel*vec2(.83,.34);
    float sunlit = texture(sunDepth,q+vec3(o,0.))
      + texture(sunDepth,q-vec3(o,0.))
      + texture(sunDepth,q+vec3(-o.y,o.x,0.))
      + texture(sunDepth,q+vec3(o.y,-o.x,0.));
    return mix(.25*sunlit,1.,smoothstep(.43,.5,edge));
  }
`

// Mold grain is anchored to the part in 3D, including on the bevels and the keycaps.
export function polymer(uniforms: MeadowUniforms, tint: string) {
  return new ShaderMaterial({
    uniforms: { ...uniforms, tint:{value: new Color(tint)} },
    side: DoubleSide,
    vertexShader: `
      varying vec3 point, local, outward, objectNormal;
      varying vec2 st;
      void main() {
        point = (modelMatrix*vec4(position,1.)).xyz;
        outward = mat3(modelMatrix)*normal;
        objectNormal=normal;
        local = position;
        st = uv;
        gl_Position = projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader: shadows + `
      uniform sampler2D grain;
      uniform vec3 tint;
      uniform float night, elapsed;
      varying vec3 point, local, outward, objectNormal;
      varying vec2 st;
      #ifdef KEYS
        uniform sampler2D labels;
      #endif
      float textureAt(vec2 p){return texture2D(grain,p).r-.5;}
      void main() {
        vec3 V = normalize(cameraPosition-point);
        vec3 N = normalize(outward);
        if(dot(N,V)<0.) N=-N;
        // Non-axis-aligned sampling keeps a consistent scale around edges.
        vec2 p = local.xy + vec2(.66,-.74)*local.z;
        float detail = textureAt(p*.84);
        float stipple = textureAt(p*.49+vec2(.523,.134));
        float patina = textureAt(p*.028) * .54 + textureAt(p*.076) * .46;
        float speckle = smoothstep(.26,.435,detail) * max(0.,stipple+.3);
        vec3 grainNormal = vec3(detail,stipple,textureAt(p.yx*.76));
        float shade = smoothstep(.04,.27,dot(N,sun));
        vec3 normal = normalize(N + grainNormal*(.012+.093*shade));

        float height = smoothstep(-.05,2.16,point.y);
        float up = clamp(.5 + .5*N.y,0.,1.);
        float key = max(0.,dot(normal,sun));
        float visibility = visibleSun(point + N*.0032,.00019);
        float direct = key*visibility*1.258;
        float falloff = clamp(.89-.17*point.x+.068*point.y,.55,1.22);
        float cloud = .975 + .025*sin(elapsed*.44 + point.z*.6 + point.x*.43);
        vec3 ground = mix(vec3(.18,.147,.033),vec3(.027,.042,.035),night);
        vec3 sky = mix(vec3(.199,.241,.337),vec3(.005,.096,.301),night);
        vec3 fill = mix(ground,sky,up) * (.76+.32*height);
        vec3 sunlight = mix(vec3(1.,.94,.815),vec3(.255,.421,.758),night);
        vec3 diffuse = tint * (1.+(.012+.041*shade)*patina+.018*detail*shade-(.008+.29*shade)*speckle);
        #ifdef HOUSING
          float age=clamp(.69+.54*point.x-.143*(point.y-1.),.04,1.);
          vec3 ivory=mix(vec3(.856,.728,.458),vec3(.701,.664,.691),night);
          diffuse*=mix(vec3(1.),ivory,age*shade+.12*(1.-shade));
          // Warm bounce near the turf and cooler skylight on the upper planes.
          fill*=mix(vec3(.938,.95,.831),vec3(1.),height);
        #endif
        #ifdef KEYS
          diffuse *= texture2D(labels,st).rrr;
          fill+=mix(vec3(.079,.057,.023),vec3(.017,.027,.046),night)*(1.-direct);
        #endif
        vec3 color = diffuse*(fill + sunlight*direct*falloff*cloud);
        // Rough dielectric reflection with tighter highlights on the gently rounded rim.
        vec3 H=normalize(sun+V);
        float highlight=pow(max(dot(normal,H),0.),52.);
        float fresnel=pow(1.-max(dot(N,V),0.),4.);
        float gloss = (.774 + .31*detail + .17*stipple);
        vec3 axis=abs(normalize(objectNormal));
        float bevel=smoothstep(.003,.118,1.-max(max(axis.x,axis.y),axis.z));
        vec3 white=mix(vec3(1.,.957,.856),vec3(.427,.658,1.),night);
        float polish=.076+.924*smoothstep(.086,.46,tint.r);
        float sparkle=highlight*(.127+.47*bevel)+(.625*bevel+.28*fresnel)*key;
        #ifdef KEYS
          sparkle*=.55;
        #endif
        color+=white*visibility*sparkle*gloss*polish;
        #ifdef HOUSING
          float corner=exp(-2.23*dot(point.xy-vec2(-1.,1.91),point.xy-vec2(-1.,1.91)));
          color+=white*visibility*polish*corner*(.139+.221*night)*key;
        #endif
        color+=sky*fresnel*.22*up;
        color*=.52+.48*smoothstep(-.06,.18,point.y);
        gl_FragColor = vec4(max(color,vec3(0.)),1.);
      }`,
  })
}
