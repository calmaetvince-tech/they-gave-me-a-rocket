import * as T from 'three'
import {rng,mat,maps} from '../cinematic/kit.js'
// Shared, broken-edge cast concrete. Perturb coincident vertices with the
// same function on all sides. Vertex occlusion darkens cracks and undersides.
export function fractured(seed=27){
 const g=new T.BoxGeometry(1,1,1,2,1,3).toNonIndexed(),p=g.attributes.position
 const colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const edge=Math.abs(x)+Math.abs(y)+Math.abs(z)
  const R=rng(Math.round((x*32+y*71+z*543+seed)*73541))
  let k=(.07+.33*R())*Math.max(0,edge-.92)
  const shade=(.48+R()*.38)*(.69+.56*y)*(1.-k)
  colors.push(shade,shade,shade)
  p.setXYZ(i,x*(1-k)+.08*z,y*(.81+R()*.22)-.11*x,z*(1-k)+x*.086)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return g
}
export function gravel(color){
 const m=new T.MeshStandardMaterial({color,vertexColors:true,map:maps.cement.map,roughness:1,metalness:0,envMapIntensity:0})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.2126,.7152,.0722))),.82);\n#include <opaque_fragment>')}
 return m
}
