import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Path, PlaneGeometry, Shape } from 'three'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'

type Profile=[number,number,number,number]

export function outline(shape: Shape | Path, w:number, h:number, r:number, x=0, y=0) {
  const l=x-w/2,b=y-h/2
  shape.moveTo(l+r,b)
  shape.lineTo(l+w-r,b)
  shape.quadraticCurveTo(l+w,b,l+w,b+r)
  shape.lineTo(l+w,b+h-r)
  shape.quadraticCurveTo(l+w,b+h,l+w-r,b+h)
  shape.lineTo(l+r,b+h)
  shape.quadraticCurveTo(l,b+h,l,b+h-r)
  shape.lineTo(l,b+r)
  shape.quadraticCurveTo(l,b,l+r,b)
}

// Loft a sequence of rounded rectangles into the inner return of the bezel.
export function surround(profile:Profile[]) {
  const geometry=new BufferGeometry()
  const vertices:number[]=[],indices:number[]=[]
  const count=12
  const stride=4*(count+1)
  for(const [i,[w,h,r,z]] of profile.entries()){
    for(let corner=0;corner<4;corner++){
      const dx=corner===1 || corner===2?-1:1
      const dy=corner>1?-1:1
      for(let j=0;j<=count;j++){
        const angle=(corner+j/count)*Math.PI*.5
        const a=vertices.length/3
        vertices.push(dx*(w*.5-r)+r*Math.cos(angle),dy*(h*.5-r)+r*Math.sin(angle),z)
        if(i===0)continue
        const b=(a+1)%stride+stride*i
        indices.push(a,a-stride,b,b,a-stride,b-stride)
      }
    }
  }
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// The louvers are cut through the tapered rear housing. Each slot has a molded return
// so both its depth and the highlight along the lower edge change with viewpoint.
export function housing() {
  const side=new Shape()
  outline(side,1.775,2.029,.068,.8875,1.041)
  for(let j=0;j<5;j++){
    const opening=new Path()
    outline(opening,1.068,.041,.008,1.144,.261+.064*j)
    side.holes.push(opening)
  }
  const join=new Path()
  outline(join,1.552,.015,.007,.915,.209)
  side.holes.push(join)
  const profile=new ExtrudeGeometry(side,{
    depth:1.602,bevelThickness:.011,bevelSize:.005,bevelSegments:4,curveSegments:5,
  })
  // Curving a large triangle would leave a visible crease along its diagonal.
  const back=new TessellateModifier(.29,7).modify(profile)
  profile.dispose()
  const points=back.attributes.position!
  const normals=back.attributes.normal!
  for(let i=0;i<points.count;i++){
    const u=points.getX(i),v=points.getY(i),w=points.getZ(i)-.801
    const t=u/1.775
    const width=1+t*(.191-.095*v)
    const height=.124-.018*v
    points.setXYZ(i,w*width,v+height*t,.398-u)
    // Transform the side's normals analytically to avoid facets over the broad panel.
    const nx=normals.getZ(i)/width
    const ny=(normals.getY(i)+nx*w*t*.095)/(1-t*.018)
    const nz=(nx*w*(.191-.095*v)+ny*height)/1.775-normals.getX(i)
    const n=Math.hypot(nx,ny,nz)
    normals.setXYZ(i,nx/n,ny/n,nz/n)
  }
  return back
}

export function baffle(side:number){
  const panel=new PlaneGeometry(1.66,.452,12,3)
  const p=panel.attributes.position!
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.899,v=p.getY(i)+.367,t=u/1.775
    p.setXYZ(i,side*.773*(1+t*(.191-.095*v)),v+(.124-.018*v)*t,.398-u)
  }
  panel.computeVertexNormals()
  return panel
}
