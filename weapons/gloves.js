import * as T from 'three'
import {group,shape,pbr,rng,bake} from '../cinematic/kit.js'
import {cast} from '../models/library.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

// Rotate a phalanx to the target tangent in source space. Skin once during
// load, then drive each grip independently without per-frame CPU skinning.
export function curl(parent,child,angle,side,dy){
 const v=new T.Vector3(),w=new T.Vector3()
 parent.getWorldPosition(v);child.getWorldPosition(w)
 const origin=parent.parent.getWorldQuaternion(new T.Quaternion())
 const target=new T.Vector3(side*Math.sin(angle),dy,Math.cos(angle)).normalize()
 const swing=new T.Quaternion().setFromUnitVectors(w.sub(v).normalize(),target)
 parent.quaternion.premultiply(origin.clone().invert().multiply(swing).multiply(origin))
 parent.updateWorldMatrix(false,true)
}
function gloves(){
 const source=clone(cast.arms.scene),bones={}
 let skin
 source.traverse(o=>{
  if(o.isSkinnedMesh)skin=o
  if(o.isBone)bones[o.name.replace(/_0\d*$/,'')]=o
 })
 source.updateMatrixWorld(true)
 const result={}
 for(const side of [-1,1]){
  const name=side<0?'L_':'R_'
  const wrist=bones[name+'wrist'].getWorldPosition(new T.Vector3())
  for(let finger of ['point','middle','ring','pink','thumb']){
   const angles=finger==='thumb'?[1.23,.64,.04]:[.86,1.76,2.77]
   if(side>0&&finger==='point')angles.splice(0,3,.44,1.15,2.22)
   for(let i=1;i<=3;i++)curl(bones[name+finger+i],bones[name+finger+(i+1)],angles[i-1],side,finger==='thumb'?-.09:-.028)
  }
  result[side]={wrist}
 }
 const material=skin.material.clone()
 material.color.set(0xa6a7ae);material.metalness=.02;material.roughness=.78
 material.emissive.set(0x000000)
 material.normalScale.set(.79,.79)
 // Skinning in model space keeps the leather's UV seams aligned around knuckles.
 const geo=skin.geometry.clone(),v=new T.Vector3(),p=geo.attributes.position
 const axis=new T.Vector3(0,0,1),radial=new T.Vector3(),dst=new T.Vector3(),rot=new T.Quaternion()
 for(let i=0;i<p.count;i++){
  skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld)
  let side=v.x>0?-1:1
  v.sub(result[side].wrist)
  // Rotate each cross section into the sleeve's local normal plane. A
  // simple vertex shear would flatten it in the side-on inspection view.
  let l=Math.min(1,Math.max(0,-v.z/40))
  const blend=T.MathUtils.smoothstep(l,0,.235)
  const length=side<0?.46:.39
  dst.set(side*(side<0?1.23:.44),side<0?-.61:-.51,length)
  rot.identity().slerp(new T.Quaternion().setFromUnitVectors(axis,dst.clone().normalize()),blend)
  radial.set(-v.x*.014,v.y*.014,0).multiplyScalar(1+blend*.82).applyQuaternion(rot)
  radial.addScaledVector(dst,l)
  radial.x+=side*.061
  radial.z+=.093+Math.min(0,-v.z*.014)
  p.setXYZ(i,radial.x,radial.y,radial.z)
 }
 for(let k of ['skinIndex','skinWeight','tangent','uv1'])geo.deleteAttribute(k)
 geo.computeVertexNormals()
 // Split by source wrist, including the fingers that wrap over the midline.

 const indices={1:[],[-1]:[]},idx=geo.index.array
 for(let i=0;i<idx.length;i+=3){
  skin.getVertexPosition(idx[i],v).applyMatrix4(skin.matrixWorld)
  indices[v.x>0?-1:1].push(idx[i],idx[i+1],idx[i+2])
 }
 for(let side of [-1,1]){
  let half=geo.clone();half.setIndex(indices[side]);half.computeBoundingSphere()
  result[side].geo=half
 }
 return {material,result}
}
export function hands(parent){
 const {material,result}=gloves(),R=rng(4283)
 const grips=[],dropGeo=new T.IcosahedronGeometry(1,0)
 for(let side of [-1,1]){
  const a=group(parent)
  const geo=result[side].geo
  shape(a,geo,material,0,0,0)
  const p0=geo.attributes.position.array.slice()
  const weights=new Float32Array(p0.length/3)
  for(let k=0;k<weights.length;k++)weights[k]=T.MathUtils.smoothstep(p0[k*3+2],.109,.472)
  geo.attributes.position.setUsage(T.DynamicDrawUsage)
  grips.push({a,p0,weights,geo})
  const drops=group(a),rain=pbr(0x96a3b6,{metalness:.69,roughness:.064})
  const v=new T.Vector3(),p=geo.attributes.position
  for(let j=0;j<196;j++){
   const k=geo.index.array[Math.floor(R()*geo.index.count)]
   v.fromBufferAttribute(p,k)
   const size=.00084+R()*.00171
   if(v.z<.31&&v.y>-.11)shape(drops,dropGeo,rain,v.x,v.y,v.z).scale.set(size,size*.71,size*1.52)
  }
  bake(drops)
 }
 return (g,anchors,slide,t)=>{
  for(let i=0;i<2;i++){
   const {a:h,p0,weights,geo}=grips[i]
   h.position.fromArray(anchors[i]);h.rotation.set(0,0,0)
   if(i===0&&t>0){
    const fetch=T.MathUtils.smoothstep(t,2,23)*(1-T.MathUtils.smoothstep(t,64,89))
    const carry=T.MathUtils.smoothstep(t,24,44)*(1-T.MathUtils.smoothstep(t,54,75))
    h.position.lerp(new T.Vector3(-.065+slide.x,slide.y-.07,slide.z-.71),carry)
    h.position.x-=.16*fetch*(1-carry);h.position.y-=.246*fetch*(1-carry)
    h.rotation.z=-fetch*.16-carry*.19
    h.rotation.y=-carry*.25
   }
   if(i===0){
    // Skin the sleeve back towards the shoulder so the arm stays in frame
    // while the glove follows the projectile away from the support grip.
    const delta=new T.Vector3().fromArray(anchors[i]).sub(h.position)
    const elbow=new T.Vector3(-1.23,-.61,.46),inv=h.quaternion.clone().invert()
    delta.add(elbow).applyQuaternion(inv).sub(elbow)
    const attr=geo.attributes.position
    for(let k=0;k<attr.count;k++){
     const w=weights[k]
     attr.setXYZ(k,p0[3*k]+w*delta.x,p0[3*k+1]+w*delta.y,p0[3*k+2]+w*delta.z)
    }
    attr.needsUpdate=true
   }
  }
 }
}
