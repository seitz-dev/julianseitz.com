import {
  Box3, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere,
} from 'three'
import { clamp, noise, randomSource } from './drawing'
import { hill } from './field'
import { wildflowers } from './wildflowers'
import { shadows } from './sunlight'
import type { MeadowUniforms } from './meadow'

export function hillside(uniforms: MeadowUniforms) {
  const geometry = new PlaneGeometry(1,1,641,340)
  const vertices=geometry.attributes.position!
  // Spend more triangles on the near bank so small bumps don't expose the roots.
  for(let i=0;i<vertices.count;i++){
    const t=.5+vertices.getY(i)
    const z=27-t*36.05-t**3*59
    const u=vertices.getX(i)*2
    // Fan the edges out beyond both sides of the inspection orbit.
    const x=(u+u**5*5.35)*Math.max(4.7,7-z)
    vertices.setXYZ(i,x,hill(x,z)-.022,z)
  }
  geometry.computeVertexNormals()
  return new Mesh(geometry,new ShaderMaterial({
    uniforms,side:DoubleSide,
    vertexShader:`
      varying vec3 world, norm;
      void main(){
        world=position;
        norm=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: shadows + `
      uniform sampler2D grain;
      uniform float night, elapsed;
      varying vec3 world, norm;
      void main(){
        vec2 p=world.xz;
        float distant=smoothstep(4.,5.8,-world.z);
        float detail=.5*texture2D(grain,p*.007).r+.34*texture2D(grain,p*.03).r+.16*texture2D(grain,p*.19).r;
        float dapple=texture2D(grain,p*.00145-vec2(.0005*elapsed,0.)).r;
        vec3 hillLight=normalize(vec3(-1.,.245,.11));
        float light=dot(normalize(norm),hillLight);
        float value=smoothstep(.085,1.13,light+.37*detail+.364*dapple);
        vec3 day=mix(vec3(.183,.236,.146),vec3(.825,.837,.378),value);
        vec3 moon=mix(vec3(.007,.086,.128),vec3(.146,.412,.422),pow(value,1.24));
        vec3 grass=mix(day,moon,night);
        vec3 mist=mix(vec3(.669,.827,.895),vec3(.015,.171,.306),night);
        grass=mix(grass,mist,.061+.43*smoothstep(7.,73.,-world.z));
        vec3 field=mix(vec3(.196,.275,.031),vec3(.011,.095,.073),night);
        float sunlit=smoothstep(.72,3.46,-world.z);
        field=mix(field,mix(vec3(.678,.705,.193),vec3(.085,.311,.251),night),sunlit);
        field*=(.615+detail*.56+.22*dapple)*(.54+.46*visibleSun(world,.00023));
        gl_FragColor=vec4(pow(mix(field,grass,distant),vec3(2.2)),1.);
      }`,
  }))
}

function grasses(small:boolean) {
  const base=new PlaneGeometry(1,1,1,small?4:6).translate(0,.5,0)
  // Cull unseen patches independently in the camera and shadow passes.
  const patches = new Map<number, { origin: number[], traits: number[] }>()
  function blade(x: number, z: number, h: number, w: number, angle: number, hue: number) {
    const key = Math.floor(x / 2.5) + 100 * Math.floor(z / 2.5)
    let patch = patches.get(key)
    if (!patch) {
      patch = { origin: [], traits: [] }
      patches.set(key, patch)
    }
    patch.origin.push(x, hill(x,z)-.022, z)
    patch.traits.push(h, w, angle, hue)
  }
  const rand=randomSource(6205)
  const tufts=small?9000:17800
  const span=small?1.42:1.67
  for(let i=0;i<tufts*1.69;i++){
    let zc=4.65-rand()*8.37
    let xc=(rand()-.708)*(6.93-zc)*span
    if(i>=tufts){
      // Extra blades outside the initial frustum cover wide displays and side views.
      if(rand()>.83){
        zc=4.65+rand()*1.38
        xc=(rand()-.5)*7.2
      }else if(rand()>.68){
        xc=-.708*(6.93-zc)*span-rand()*(3.83+.23*Math.abs(zc))
      }else{
        xc=.292*(6.93-zc)*span+rand()*(5.33+.26*Math.abs(zc))
      }
    }
    const cluster=noise(xc*3.1,zc*3.1)*.046+noise(xc*.81,zc*.93)*.055
    const growth=.107+cluster+.101*rand()
    const warmth=clamp(.51+noise(xc*2.1,zc*1.56)*.23+rand()*.48-.24)
    // Broad curls, short undergrowth, fine needles and the occasional dried stalk.
    const fan=rand()*6.28
    const count=3+Math.floor(rand()*6)
    for(let j=0;j<count;j++){
      const x=xc+(rand()-.5)*.095,z=zc+(rand()-.5)*.095
      const dx=.876*x+.482*z,dz=-.482*x+.876*z
      const keyboard=Math.max(Math.abs(dx+.146)-.96,Math.abs(dz-1.62)-.415)
      const computer=Math.max(Math.abs(dx+.06)-.78,Math.abs(dz+.37)-1.047)
      const edge=Math.min(keyboard,computer)
      if(edge<-.07) continue
      const clearing=.57+.43*clamp(Math.min(edge,Math.hypot(dx-1.27,dz-1.58)-.08)*4)
      const horizon=clamp((-z-.64)/3.01)*(.86-.52*clamp(x-1))
      const high=rand()>.987
      const height=Math.max(.056,growth*(.65+rand()*.71)*(high?1.76:1))*clearing*(1-horizon*horizon)*(x>1.15?1.26:1)
      const width=(.0058+rand()**1.65*.018)*(high?.63:1)*(1-horizon*.41)
      const hue=high?1.24:clamp(warmth+(rand()-.5)*.48)
      blade(x,z,height,width,fan+(rand()-.5)*5.6,hue)
    }
  }
  for(const [x,z,h] of [[2.28,-3.08,.778],[2.39,-3.16,.664],[2.29,-2.88,.693],[2.33,-2.83,.633],
    [2.1,-2.77,.46],[-2.31,-3.14,.247],[-3.96,-2.48,.272],[-2.12,3.27,.436],[-2.21,3.18,.347]] as const){
    blade(x,z,h,.014+rand()*.009,1.49+rand()*1.42,.4+.39*rand())
  }
  // Continue the same wind field beyond the original camera position.
  const extension = small ? 16900 : 29800
  for (let i=0; i<extension; i++) {
    const x = (rand()-.65)*(small ? 8 : 11)
    const z = 1.75 + rand()*15.15
    // The opening view has less coverage along its left edge when seen from above.
    const start = 3.4 - 1.65*clamp(-x-1.85)
    if (z < start || (Math.abs(x)<1.6 && z < start + rand()*1.3)) continue
    const growth = .158+.055*noise(x*3,z*3)+.046*noise(x,z)
    const fan = rand()*6.28
    const tint = .51+.19*noise(x*1.8,z*1.5)
    for(let j=0;j<6;j++){
      const px=x+.14*(rand()-.5), pz=z+.14*(rand()-.5)
      blade(px,pz,growth*(.55+rand()*.84),.009+.017*rand(),fan+rand()*5,clamp(tint+.46*(rand()-.5)))
    }
  }
  return Array.from(patches.values(), ({ origin, traits }) => {
    const patch = new InstancedBufferGeometry()
    patch.index = base.index
    patch.attributes = { ...base.attributes }
    const roots = new InstancedBufferAttribute(new Float32Array(origin), 3)
    patch.setAttribute('origin', roots)
    patch.setAttribute('traits', new InstancedBufferAttribute(new Float32Array(traits), 4))
    patch.instanceCount = roots.count
    patch.boundingSphere = new Box3().setFromBufferAttribute(roots).getBoundingSphere(new Sphere())
    patch.boundingSphere.radius += .9 // room for the longest stalks to bend
    return patch
  })
}

// Bend the whole culm along an arc rather than sliding all its points sideways.
// Identical deformation is used for the depth and color passes.
const plantVertex=`
  uniform float elapsed;
  uniform sampler2D windField;
  uniform vec2 mousePosition;
  varying float ambient, gloss;
  attribute vec3 origin;
  attribute vec4 traits;
  varying vec3 world, leafNormal;
  varying vec4 blade;
  varying vec2 surface;
  float gust(vec2 p){
    float swell=sin(1.93*p.x+1.44*p.y-elapsed*2.88+.62*sin(1.42*p.y+elapsed*.91));
    float wave=sin(3.81*p.x-2.24*p.y-elapsed*4.19+.73*sin(2.*p.y+elapsed*1.24));
    return .51*swell+.254*wave+.096*sin(dot(p,vec2(12.3,7.9))-elapsed*5.6);
  }
  void main(){
    float seed=traits.z;
    float h=traits.x;
    vec2 root=origin.xz;
    float phase=seed+elapsed*3.24;
    float wind=gust(root)+.061*sin(phase+root.y*15.);
    vec2 wake=(texture2D(windField,(root+vec2(10.5,5.))/vec2(15.,25.)).rg*255.-128.)/127.;
    float t=min(position.y,1.);
    ambient=1.;
    gloss=0.;
    vec2 growth=vec2(cos(seed),sin(seed));
    vec2 drag=vec2(.804+wind*1.048+.265*sin(seed*9.41), .105*sin(phase*.7)+wind*.16);
    vec2 bend=growth*(.491+.22*cos(seed*6.2))+drag;
    float flex;
    #ifdef FLOWER
      flex=.167;
      bend*=.583;
    #else
      flex=.158+.205*sin(seed*4.34);
      vec2 local=mat2(.876,-.482,.482,.876)*root-mousePosition;
      float cut=smoothstep(-.055,.072,max(abs(local.x)-.15,abs(local.y)-.30));
      h*=mix(.17,1.,cut);
      vec2 desk=local+mousePosition;
      float d1=max(abs(desk.x+.146)-.96,abs(desk.y-1.62)-.415);
      float d2=max(abs(desk.x+.06)-.78,abs(desk.y+.37)-1.047);
      float d3=max(abs(local.x)-.145,abs(local.y)-.23);
      float encounter=min(d2,min(d1,d3));
      ambient=mix(.50,1.,smoothstep(-.06,.235,encounter)+t*.115);
      ambient*=.889+.204*wind+.11*cos(4.*root.x-3.*root.y+wind*2.);
      // A waxy leaf glints along its length when its arch turns toward the light.
      gloss=smoothstep(.918,.997,cos(seed*7.71+wind*.485+cameraPosition.x*.69));
    #endif
    bend+=wake*1.37;
    bend*=min(1.,1.85/max(.05,length(bend)));
    // The tangent turns toward the wind as it reaches the tip, conserving stalk length.
    float angle=length(bend);
    vec2 heading=bend/max(.001,angle);
    float initial=flex*angle;
    float a=initial+t*angle;
    vec2 axis=heading*(cos(initial)-cos(a))/max(.001,angle);
    vec3 p=origin;
    p.xz+=h*(axis+.074*t*growth);
    p.y+=h*mix(t,(sin(a)-sin(initial))/max(.001,angle),smoothstep(.001,.01,angle));
    float twist=seed+sin(seed*4.27)*t*(1.48+.74*sin(2.*seed))+.18*wind;
    vec2 u=vec2(cos(twist),sin(twist));
    #ifdef FLOWER
      vec2 local=mat2(u.x,u.y,-u.y,u.x)*position.xz;
      p.xz+=local*(uv.x<.5?.486:traits.y);
      p.y+=traits.y*((position.y-t)-local.y*(.195+.14*sin(seed*1.3))+local.x*wind*.47);
      leafNormal=vec3(0.,.9,.45);
    #else
      float thickness=1.-pow(t,1.94+.76*cos(4.84*seed));
      p.xz+=u*(t*t*h*.056*sin(t*6.38+seed));
      p.xz+=u*position.x*traits.y*thickness;
      vec3 tangent=vec3(heading.x*sin(a),cos(a),heading.y*sin(a));
      leafNormal=normalize(cross(vec3(u.x,0.,u.y),tangent));
    #endif
    world=p;
    surface=uv;
    blade=vec4(t,traits.w,wind,seed);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`

const plantColor=shadows+`
  uniform float night;
  varying float ambient, gloss;
  varying vec3 world, leafNormal;
  varying vec4 blade;
  varying vec2 surface;
  void main(){
    float t=blade.x;
    float warmth=blade.y;
    float ao=smoothstep(.0,.87,t);
    vec3 V=normalize(cameraPosition-world);
    vec3 N=normalize(leafNormal);
    vec3 H=normalize(V+sun);
    float key=visibleSun(world,.00024);
    vec3 color;
    #ifdef FLOWER
      vec3 milk=mix(vec3(1.28,1.196,.987),vec3(.711,.874,1.17),night)*(.77+2.42*surface.y);
      vec3 pollen=mix(vec3(1.44,.963,.053),vec3(.951,.747,.096),night)*(1.036-9.23*surface.y);
      vec3 stem=mix(vec3(.312,.431,.051),vec3(.032,.205,.122),night);
      color=surface.x>.5?mix(pollen,milk,step(1.5,surface.x))*(.937+.085*warmth):stem;
      color*=mix(.51,1.03,key);
    #else
      float edge=abs(surface.x*2.-1.);
      float vein=1.-smoothstep(.0,.155,edge);
      vec3 tangent=normalize(cross(N,vec3(.27,.91,.19)));
      N=normalize(N+tangent*(surface.x-.5)*.44);
      float scatter=abs(dot(sun,N));
      float streak=pow(abs(dot(N,H)),16.);
      float fresnel=pow(1.-abs(dot(N,V)),3.);
      float sheen=(.12+.77*edge*edge*edge+vein*.095)*fresnel;
      float tint=clamp(warmth+.16*(t-.55),0.,1.);
      vec3 leaf=mix(vec3(.25,.444,.004),vec3(.817,.792,.029),tint);
      vec3 cool=mix(vec3(.013,.125,.059),vec3(.069,.377,.171),tint);
      if(warmth>1.){
        leaf=vec3(.743,.705,.264);
        cool=vec3(.178,.337,.276);
      }
      float strength=.19+.81*ao;
      float light=(.446+.554*key)*(.968+.333*scatter);
      vec3 base=mix(leaf,cool,night)*light*strength;
      vec3 glint=mix(vec3(1.,.955,.643),vec3(.468,.741,1.),night);
      float dew = clamp(1.12-1.87*abs(t-.745),0.,1.);
      float reflectance = streak*.438+.56*sheen+.89*gloss*dew;
      color=base*(1.+.086*vein)+glint*key*ao*reflectance;
      float rise=smoothstep(.47,3.38,-world.z);
      float near=smoothstep(1.95,3.51,world.z);
      color*=mix(ambient,1.05,rise)*(1.-near*.18);
      color=mix(color,mix(vec3(.797,.806,.221),vec3(.125,.338,.284),night),rise*.475);
    #endif
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),1.);
  }`

export function plants(uniforms:MeadowUniforms,small:boolean,flower:boolean) {
  const defines=flower?{FLOWER:1}:{}
  const material=new ShaderMaterial({
    uniforms,defines,side:DoubleSide,vertexShader:plantVertex,fragmentShader:plantColor,
  })
  const depth=new ShaderMaterial({
    uniforms,defines,side:DoubleSide,colorWrite:false,vertexShader:plantVertex,
    fragmentShader:`void main(){gl_FragColor=vec4(1.);}`,
  })
  const group = new Group()
  for (const geometry of flower ? [wildflowers()] : grasses(small)) {
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = !flower
    mesh.castShadow = true
    mesh.customDepthMaterial = depth
    group.add(mesh)
  }
  return group
}
