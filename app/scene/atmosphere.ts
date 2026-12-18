import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
} from 'three'
import { randomSource } from './drawing'
import type { MeadowUniforms } from './meadow'

const sky = `
  uniform sampler2D grain;
  uniform float night, elapsed, aspect;
  uniform vec2 gaze;
  varying vec2 coord;

  float n(vec2 p) {
    return texture2D(grain, p / 256.).r;
  }
  float cloudNoise(vec2 p) {
    float a = .5;
    float f = 0.;
    for(int i=0; i<6; i++){
      f += a*n(p);
      a *= .51;
      p = mat2(1.83,-.96,.96,1.83)*p + vec2(1.5,elapsed*.028);
    }
    return f;
  }
  float stars(vec2 p) {
    vec2 id = floor(p);
    vec2 point = vec2(n(id+.5), n(id + vec2(140.5)));
    float r = n(id*3. + vec2(33.5));
    float d = length(fract(p) - point);
    return smoothstep(.81,.975,r) * (1. - smoothstep(0.,.11,d)) *
      (.7 + .3*sin(elapsed * 1.3 + 14.*r));
  }
  void main() {
    vec2 q = coord + gaze*.004;
    vec2 p = q * vec2(max(.85,aspect),1.);
    float h = smoothstep(.23,1.1,q.y);
    vec3 day = mix(vec3(.81,.893,.978),vec3(.324,.585,.859),pow(h,.68));
    day += .055*(1.-q.x);
    vec3 moon = mix(vec3(.086,.286,.532),vec3(.009,.031,.094),pow(h,.31));
    if(night > .001){
      float milkyWay = exp(-pow(abs((q.y-.4) - q.x*.7)*5.,2.));
      moon += vec3(.053,.105,.195)*milkyWay*cloudNoise(p*14.);
      moon += (stars(p*54.) + .68*stars(p*104.)) * smoothstep(.34,.68,q.y);
    }
    vec3 color = mix(day,moon,night);
    // Keep the nearest cloud bank just above the rolling horizon.
    vec2 wind = vec2(elapsed*.055,0.);
    vec2 c = p*vec2(10.,14.) - wind;
    float portrait = 1.-smoothstep(.66,1.1,aspect);
    float mass = .268 - length((q - vec2(1.018,.54-portrait*.21))*vec2(1.09,.96));
    mass = max(mass,.103-length((q-vec2(.052,.295-portrait*.057))*vec2(.92,1.59)));
    float density = cloudNoise(c) + mass - .4*smoothstep(.55,.88,q.y)*portrait;
    if(density > .455){
      float light = cloudNoise(c + vec2(-.28,.28)) + mass;
      float silver = clamp(.64 + (density - light)*1.66 - .96*(density-.56),.0,1.);
      vec3 cumulus = mix(vec3(.59,.69,.815),vec3(1.21,1.17,1.13),silver);
      vec3 blue = mix(vec3(.035,.081,.181),vec3(.32,.55,.89),silver*silver);
      color = mix(color,mix(cumulus,blue,night),smoothstep(.46,.61,density));
    }
    gl_FragColor = vec4(pow(color,vec3(2.2)),1.);
  }`

export function skyDome(uniforms: MeadowUniforms) {
  const dome = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `varying vec2 coord; void main() {
      coord = uv;
      gl_Position = vec4(position.xy,1.,1.);
    }`,
      fragmentShader: sky,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = 9
  return dome
}

export function pollen(uniforms: MeadowUniforms) {
  const random = randomSource(1732)
  const geometry = new BufferGeometry()
  const points = Array.from({ length: 60 }, () => [
    random() * 9 - 6,
    0.07 + random() * 0.43,
    random() * 6 - 2,
  ])
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
  return new Points(
    geometry,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      uniform float elapsed, night;
      varying float fade;
      void main(){
        vec3 p = position;
        float t = elapsed * .57 + position.z;
        p.x += .3*sin(t + position.x) + .2*cos(t*1.4+position.z);
        p.y += .133*sin(t*1.3 + position.x*4.);
        p.z += .26*cos(t*.9);
        vec4 v = modelViewMatrix*vec4(p,1.);
        fade = pow(.5+.5*sin(t*2.3+p.x*6.),4.);
        gl_PointSize = mix(33.,104.,night)/(-v.z);
        gl_Position = projectionMatrix * v;
      }`,
      fragmentShader: `
      uniform float night;
      varying float fade;
      void main() {
        float r = length(gl_PointCoord-.5);
        gl_FragColor = vec4(1.,.859,mix(.55,.09,night),fade*(exp(-120.*r*r)+.18*exp(-12.*r*r)));
      }`,
    }),
  )
}

// Lens blur based on scene depth, with a band of sharp focus from the keys to the case.
export const lens = `
  varying vec2 coord;
  uniform sampler2D picture, depth;
  uniform vec2 pixel;
  uniform mat4 unproject;
  vec3 viewPosition(vec2 uv) {
    uv=(floor(uv/pixel)+.5)*pixel;
    vec4 pos = unproject * vec4(uv*2.-1.,texture2D(depth,uv).x*2.-1.,1.);
    return pos.xyz / pos.w;
  }
  // A short spiral of depth samples supplies soft contact shadows between nearby surfaces.
  float occlusion(vec3 center, vec3 normal) {
    float sum = 0.;
    float angle = 6.283 * fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
    vec2 radius = vec2(pixel.x / pixel.y,1.) * .039;
    for (int i=0; i<16; i++) {
      angle += 2.39996;
      float r = (float(i)+2.)/18.;
      vec3 v = viewPosition(coord + radius*r*r*vec2(cos(angle),sin(angle))) - center;
      float d = max(.001,length(v));
      sum += max(0., dot(normal,v)/d-.131) * (1.-smoothstep(.012,.16,d));
    }
    return 1.-min(.86,sum*.168);
  }
  void main(){
    float raw = texture2D(depth,coord).r;
    float z = .1 * 90. / (90. - raw * 89.9);
    float near = 7.25*(1.-smoothstep(3.18,4.85,z));
    float far = 1.46*smoothstep(7.36,10.7,z)*(1.-smoothstep(65.,88.,z));
    float blur = max(near+far,.61*(1.-smoothstep(65.,88.,z)))/(941.*pixel.y);
    vec3 c = texture2D(picture,coord).rgb;
    vec3 center = viewPosition(coord);
    vec3 normal = normalize(cross(dFdx(center),dFdy(center)));
    float shadow=1.;
    if(z > 3.95 && z < 8.) shadow=mix(1.,occlusion(center,normal),smoothstep(4.,4.89,z));
    if(blur > 1.){
      float a = 0.;
      float lod = max(0.,log2(blur*.31));
      for(int i=0;i<20;i++){
        a += 2.39996;
        vec2 delta = pixel*blur*sqrt((float(i)+.5)*.05)*vec2(cos(a),sin(a));
        c += textureLod(picture,coord+delta,lod).rgb;
      }
      c /= 21.;
    } else if (blur > .25) {
      vec2 d=pixel*blur*.72;
      c=.28*c+.18*(texture2D(picture,coord+d).rgb + texture2D(picture,coord-d).rgb +
         texture2D(picture,coord+vec2(d.x,-d.y)).rgb+texture2D(picture,coord+vec2(-d.x,d.y)).rgb);
    }
    c*=shadow;
    c *= 1.086 - .45*dot(coord-.5,coord-.5);
    c = mix(c, vec3(dot(c,vec3(.2126,.7152,.0722))),.042);
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.004;
  }`
