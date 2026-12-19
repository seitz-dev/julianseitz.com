// All distances are in radii relative to the world being shaded.
varying vec2 st;
uniform vec2 viewport, look;
uniform vec3 worlds[4];
uniform vec4 hover;
uniform float elapsed, night, stacked;
uniform sampler2D nebula;

float hash(vec2 p) {
  vec3 v = fract(p.xyx * vec3(.1031, .11369, .13787));
  v += dot(v, v.yzx + 19.19);
  return fract((v.x + v.y) * v.z);
}
float gaussian(float x, float spread) {
  float k = x/spread;
  return exp(-k*k);
}
float band(float r, float start, float end, float feather) {
  return smoothstep(start-feather, start+feather, r) * (1.-smoothstep(end-feather, end+feather, r));
}

vec3 stars(vec2 pos, float spacing, float size) {
  vec2 tile = floor(pos/spacing);
  vec2 p = (fract(pos/spacing) - .18 - .64*vec2(hash(tile), hash(tile+42.))) * spacing;
  float seed = hash(tile-3.);
  float d = length(p) / size;
  float mag = pow(seed, 4.);
  float twinkle = .84 + .16*cos(elapsed*(1.+seed) + 61.*seed);
  vec3 tint = mix(vec3(.55,.72,1.),vec3(1.,.86,.73),hash(tile+3.));
  float star = gaussian(d,.54+mag*.48) + .13*gaussian(d,3.1);
  if (seed > .94) {
    vec2 ray = abs(p)/size;
    star += .34*exp(-min(ray.x,ray.y)*2.-d*.23);
  }
  return tint*star*mag*twinkle;
}

float track(vec2 px, vec3 anchor) {
  // The projected arc recedes behind the planets, with a single moving point of light.
  float u = st.x-.5;
  float curve = anchor.y + anchor.z*(.32-3.45*u*u);
  float distanceToArc = abs(px.y-curve);
  float marker = abs(fract(elapsed*.011+anchor.x*.003)*1.2-.1-st.x)*viewport.x;
  return .12*gaussian(distanceToArc,.72)+.68*gaussian(length(vec2(marker,distanceToArc)),1.65);
}

vec3 sky(vec2 px) {
  vec2 atlas = (st-.5)*viewport / max(viewport.y,viewport.x*.5);
  vec3 gas = texture2D(nebula, atlas*vec2(.48,.94)+vec2(.5,.526)+look*.004).rgb;
  float haze = dot(gas,vec3(.26,.52,.22));
  vec3 color = vec3(.012,.021,.049) + vec3(.056,.069,.105)*gaussian(st.y-.36,.33);
  color += vec3(.23,.29,.38)*haze*.43;
  color += gas*vec3(.12,.14,.13);
  vec2 field = px + look*5.;
  color += stars(field, 28., .69)*.72;
  color += stars(field+look*8., 71., .93)*.86;
  color += stars(field+look*15., 158., 1.22);
  color *= .49+.51*band(st.y,.13,.64,.21);
  float line = track(px,worlds[0]);
  if (stacked>.5) line += track(px,worlds[2]);
  color += line*vec3(.42,.48,.65);
  return color;
}

void main() {
  vec2 px = st*viewport;
  vec3 color = sky(px);
  vec3 aura[4] = vec3[4](vec3(.035,.255,.79), vec3(.05,.515,.425), vec3(.75,.082,.101), vec3(.37,.19,.84));
  for (int i = 0; i < 4; i++) {
    float d = length(px-worlds[i].xy) / worlds[i].z;
    float light = gaussian(d,1.42)*.19 + gaussian(d-1.,.37)*.1;
    color += aura[i]*light*(1.+.7*hover[i]);
  }
  color *= 1.+.08*(1.-night);
  color += (hash(gl_FragCoord.xy)-.5)*.011;
  gl_FragColor = vec4(color,1.);
}
