import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {cast} from '../models/library.js'
import {curl} from './gloves.js'

// Evaluate the skinned finger pose once. Split at the cuffs for measurement.
export function posed(){
 const model=clone(cast.arms.scene),bones={}
 let skin
 model.traverse(o=>{if(o.isSkinnedMesh)skin=o;if(o.isBone)bones[o.name.replace(/_0\d*$/,'')]=o})
 model.updateMatrixWorld(true)
 const result=[]
 for(const side of [-1,1]){
 const prefix=side<0?'L_':'R_',wrist=bones[prefix+'wrist'].getWorldPosition(new T.Vector3())
 for(const name of ['point','middle','ring','pink','thumb']){
 const angles=name==='thumb'?[1.21,.86,.27]:side<0?[.8,1.35,2.1]:name==='point'?[.36,1.06,2.15]:[.97,1.93,2.87]
 angles.forEach((v,i)=>curl(bones[prefix+name+(i+1)],bones[prefix+name+(i+2)],v,side,name==='thumb'?-.23:0))
 }
 const geo=skin.geometry.clone(),p=geo.attributes.position,v=new T.Vector3(),hand=[],arm=[],parts=[]
 const idx=geo.index.array
 for(let i=0;i<p.count;i++){
 skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld)
 if(side*v.x>0)continue
 v.sub(wrist);parts[i]=v.z
 const t=Math.max(0,-v.z),k=.0068
 const x=-v.x*k,y=v.y*k,z=v.z*k
 if(side<0)p.setXYZ(i,-.025+x-t*.012,-.039+z-t*.002,-y+.01+t*.004)
 else p.setXYZ(i,.008+x+t*.004,y+.004-t*.009,.046-z)
 }
 for(let i=0;i<idx.length;i+=3){
 const a=idx[i],b=idx[i+1],c=idx[i+2]
 if(parts[a]==null||parts[b]==null||parts[c]==null)continue
 ;(Math.max(parts[a],parts[b],parts[c])>=0?hand:arm).push(a,b,c)
 }
 for(let key of ['skinIndex','skinWeight','tangent'])geo.deleteAttribute(key)
 geo.computeVertexNormals()
 const mat=skin.material.clone();mat.color.set(0x777e84);mat.roughness=.83;mat.metalness=.02;mat.emissive.set(0)
 const mesh=indices=>{
 const q=geo.clone();q.setIndex(indices)
 const m=new T.Mesh(q.toNonIndexed(),mat);q.dispose();return m
 }
 result.push([mesh(hand),mesh(arm)])
 }
 return result
}
