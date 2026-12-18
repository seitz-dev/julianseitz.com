import {
  CanvasTexture, LinearFilter, Mesh, PlaneGeometry, ShaderMaterial,
} from 'three'
import { layer } from './drawing'
import type { MeadowUniforms } from './meadow'

const glass = `
  varying vec3 globe;
  varying vec2 coord;
  uniform float elapsed, night, heart, power, typing, prompt;
  uniform sampler2D lettering, grain;
  uniform vec2 gaze;
  void main() {
    vec2 p = coord*2.-1.;
    vec2 q = p - gaze * vec2(.081,.055);
    float blink = smoothstep(.0, .093, abs(mod(elapsed, 5.8) - 3.));
    vec2 cell = floor(q * vec2(19.,16.)) + .5;
    vec2 a = abs(cell);
    bool eye = abs(a.x - 4.) < 1.4 && abs(cell.y - 3.) < .6 + blink * 1.96;
    bool smile = a.x < 7. && abs(cell.y + 4.1 - floor(pow(a.x / 4.2, 2.1))) < 1.;
    bool love = a.x < 7. && cell.y >= a.x - 7. &&
      cell.y < min(6., min(2.3 + a.x, 10.2 - a.x));
    vec3 phosphor = mix(vec3(.34,1.,.49), vec3(1.,.21,.24), heart);
    float glyph = mix(float(eye || smile), float(love), heart);
    float pulse = smoothstep(-.24,.18,cos(elapsed*5.83));
    vec2 terminal=p-vec2(-.65,.554);
    float chevron=1.-smoothstep(.013,.025,abs(terminal.x+abs(terminal.y)*.93-.038));
    chevron*=1.-smoothstep(.059,.067,abs(terminal.y));
    vec2 caret=abs(terminal-vec2(.15,-.05));
    float bar=1.-smoothstep(.0,.012,max(caret.x-.071,caret.y-.017));
    glyph=mix(glyph,max(chevron,bar*pulse),prompt);
    if(typing > .5){
      vec2 letters=texture2D(lettering,coord).rg;
      glyph=mix(letters.r,letters.g,pulse);
    }
    float scan=.905+.095*sin(p.y*346.-elapsed*3.);
    float halo=mix(.015*exp(-5.6*dot(q,q)),(.016+.012*pulse)*exp(-32.*dot(terminal,terminal)),prompt);
    vec3 emission=phosphor*(halo+glyph*scan)*power;

    // Reflections move across the crown of the tube as the observer moves.
    vec3 view = normalize(cameraPosition - globe);
    vec2 s = p + vec2(view.x-.042,view.y+.048)*.43;
    vec2 hw = pow(abs(s),vec2(5.));
    float curve = max(hw.x,hw.y);
    float rim = smoothstep(.57,1.01,curve);
    float sky = pow(max(0.,.445*s.y-.31*s.x+.21),3.);
    float strip = .025*sky + rim*.021*smoothstep(-.54,.96,s.y);
    vec2 h = (s - vec2(-.82,.794))*vec2(1.08,1.);
    h.x -= .22*h.y;
    float bloom=exp(-dot(h,h)*62.)*.132;
    float pin = exp(-dot(h,h)*1206.)*1.49+exp(-dot(h,h)*423.)*.344;
    float rimX=s.x+.884-.55*pow(max(0.,s.y-.49),2.);
    float reflected=exp(-rimX*rimX*1243.)*smoothstep(.22,.78,s.y);
    float line=smoothstep(.035,.062,abs(rimX))*(1.-smoothstep(.069,.082,abs(rimX)));
    float caustic=reflected*(.146+.24*smoothstep(.48,.75,s.y))+
      line*exp(-pow(abs(s.y-.72)*8.,2.))*.032;
    // Faint secondary reflections on the rounded returns of the glass.
    float horizon=exp(-pow(abs(s.y+.851+.065*s.x*s.x)*47.,2.));
    float side=exp(-pow(abs(s.x-.893+.053*s.y*s.y)*78.,2.));
    float crown=exp(-pow(abs(s.y-.853+.083*s.x*s.x)*32.,2.));
    float reflection=horizon*.008*abs(s.x)+side*.013*(.45+.36*sin(s.y*6.))+crown*.006;
    float pores=texture2D(grain,coord*.68).r;
    vec3 skyTint = mix(vec3(.98,.873,.726),vec3(.23,.51,1.),night);
    vec3 c = mix(vec3(.0026,.0028,.0034),vec3(.00094,.00153,.0021),night);
    c += skyTint*(strip+caustic+bloom+reflection)*(.93+.14*pores);
    c += mix(vec3(1.,.962,.887),vec3(.427,.68,1.),night)*pin;
    c += emission;
    gl_FragColor = vec4(c*(1.-.94*smoothstep(.88,1.,max(abs(p.x),abs(p.y)))),1.);
  }`

export function display(uniforms: MeadowUniforms) {
  // A curved, polished surface with a steeper return where it slips behind the gasket.
  const tube = new PlaneGeometry(1,1,84,68)
  const pos = tube.attributes.position!
  for (let i=0; i<pos.count; i++) {
    const x = pos.getX(i)*2
    const y = pos.getY(i)*2
    const depth = .048*(1-x*x) + .047*(1-y*y) - .052*(x**12+y**12)
    pos.setXYZ(i, x*(.647-.048*y**6), y*(.531-.039*x**6), depth)
  }
  const ink = layer(512,416)
  const lettering = new CanvasTexture(ink.canvas)
  lettering.minFilter=LinearFilter
  lettering.generateMipmaps=false
  const power = {value:1}
  const prompt = {value:1}
  const typing = {value:0}
  const tubeMaterial = new ShaderMaterial({
    uniforms: {...uniforms, lettering: {value:lettering}, power, typing, prompt},
    vertexShader: `
      varying vec2 coord;
      varying vec3 globe;
      void main(){
        coord = uv;
        globe = (modelMatrix*vec4(position,1.)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(globe,1.);
      }`,
    fragmentShader: glass,
  })
  const mesh = new Mesh(tube,tubeMaterial)
  mesh.position.set(0,1.335,.65)
  mesh.userData.part='display'
  function write(message:string,cursor=-1) {
    typing.value = cursor>=0 ? 1 : 0
    ink.clearRect(0,0,512,416)
    if(cursor<0) return
    ink.font='bold 52px monospace'
    ink.textAlign='center'
    ink.textBaseline='middle'
    ink.fillStyle='#fff'
    const lines=message.match(/.{1,12}/gu) ?? ['']
    const row=Math.min(lines.length-1,Math.floor(cursor/12))
    const baseline=(i:number)=>208+(i-(lines.length-1)*.5)*65
    for(const [i,line] of lines.entries()) ink.fillText(line,256,baseline(i))
    const width=ink.measureText('M').width
    const column=cursor-row*12-lines[row]!.length/2
    ink.fillStyle='#00ff00'
    ink.fillRect(256+column*width-2,baseline(row)-25,5,50)
    lettering.needsUpdate=true
  }
  return {mesh,write,power,prompt,dispose:()=>lettering.dispose()}
}
