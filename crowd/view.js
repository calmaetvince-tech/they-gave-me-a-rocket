import {units} from '../police/pursuit.js'
import {tracers} from '../police/traces.js'
import {sprint} from './sprint.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {cast} from '../models/library.js'
import {group,box,mat,batch} from '../cinematic/kit.js'
import {humans as fallback} from './fallback.js'
const palette=[0xbf7651,0x537884,0x9264a8,0xdaaa62,0x57aaa4,0xc45c61,0xb7bdca,0x76805c]
const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Quaternion()
function orient(bone,end,x,y,z){
 bone.updateWorldMatrix(true,false)
 bone.getWorldPosition(a);end.getWorldPosition(b)
 const direction=b.sub(a).normalize()
 q.setFromUnitVectors(direction,v.set(x,y,z).normalize())
 bone.quaternion.premultiply(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q).multiply(bone.parent.getWorldQuaternion(new T.Quaternion())))
 bone.updateWorldMatrix(false,true)
}
function person(s,kind){
 const model=cast[kind],o=clone(model.scene)
 const root=group(s),lean=group(root);lean.add(o)
 root.userData.actor=true
 const scale={woman:.505,man:.00985,officer:.555}[kind]
 o.scale.multiplyScalar(scale)
 o.updateMatrixWorld(true)
 const mix=new T.AnimationMixer(o),action=mix.clipAction(model.animations[0])
 action.play()
 const bones={},cloth=[]
 o.traverse(n=>{
  if(n.isBone)bones[n.name.split('_')[0].replace('mixamorig','')]=n
  if(!n.isMesh)return
  n.frustumCulled=false
  const m=n.material
  const shirt=kind==='man'||kind==='woman'&&/Shirt|Trim/.test(m.name)
  const finish=mat(m.color,{map:m.map,alphaTest:m.alphaTest,side:m.side,specular:0x15181a})
  if(shirt){
   cloth.push(finish)
   // Keep the face and hands at the original albedo, even on a single-atlas scan.
   if(kind==='man'){
    if(!n.geometry.attributes.tint){
     const f=new Float32Array(n.geometry.attributes.position.count)
     for(let i=0;i<f.length;i++){
      n.getVertexPosition(i,v).applyMatrix4(n.matrixWorld)
      f[i]=T.MathUtils.smoothstep(v.y,.84,.96)*(1-T.MathUtils.smoothstep(v.y,1.48,1.56))
     }
     n.geometry.setAttribute('tint',new T.BufferAttribute(f,1))
    }
    finish.onBeforeCompile=shader=>{
     shader.vertexShader='attribute float tint; varying float cloth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncloth=tint;')
     shader.fragmentShader='varying float cloth;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=mix(vec3(1.),diffuseColor.rgb,cloth);\n#include <map_fragment>')
    }
   }
  }
  n.material=finish
 })
 const gait=kind==='officer'?null:sprint(o,root,kind)
 const prop=group(lean)
 box(prop,0x171d24,0,.022,.059,.046,.054,.21)
 box(prop,0x11151e,0,-.045,.009,.038,.113,.044).rotation.x=.18
 const barrel=group(prop)
 box(barrel,0x293541,0,.03,.34,.044,.041,.49)
 box(barrel,0x543d2f,0,-.013,.253,.061,.061,.23)
 box(barrel,0x272732,0,-.02,-.16,.061,.103,.31)
 box(prop,0x626878,0,.05,.14,.014,.017,.021)
 function pose(g,id,x,z,yaw,run,role,dist){
  root.visible=true
  root.position.set(x,kind!=='officer'&&Math.abs(x)>11?.16:0,z);root.rotation.y=yaw
  const time=(g.t/60*(kind==='officer'?.67:run?2.16:1)+id*.431)%model.animations[0].duration
  gait?.reset()
  mix.setTime(time)
  prop.visible=false
  if(kind!=='officer'){
   // Offset alternating sidewalk groups so pedestrians separated by eight IDs
   // do not all arrive at the junction with the same shirt.
   let color=palette[(id+(id%2===0?id>>3:0))%palette.length]
   for(const m of cloth)m.color.set(color).multiplyScalar(1.37)
   const age=g.t-g.people[id].down
   const down=age>=0?T.MathUtils.smoothstep(age,0,19)*(1-T.MathUtils.smoothstep(age,51,85)):0
   lean.rotation.x=down*1.36+(run?.18:0)
   root.position.y+=down*.27
   root.scale.setScalar(.944+(id%7)*.015)
   if(run)root.position.y+=Math.abs(Math.sin(time*5.8))*.068
   gait.apply(run,dist)
   return
  }
  // Corrections are made from the absolute animation time, never from last frame.
  lean.rotation.x=role===2?.143:0
  root.updateMatrixWorld(true)
  const dir=(bone,end,x,y,z)=>orient(bones[bone],bones[end],Math.cos(yaw)*x+Math.sin(yaw)*z,y,Math.cos(yaw)*z-Math.sin(yaw)*x)
  if(role===2){
   root.position.y-=.36
   for(const side of ['Left','Right']){
    dir(side+'UpLeg',side+'Leg',side==='Left'?.32:-.32,-.61,.71)
    dir(side+'Leg',side+'Foot',0,-.7,-.64)
   }
  }
  if(role){
   dir('RightArm','RightForeArm',-.06,-.27,1);dir('RightForeArm','RightHand',.47,.42,1)
   dir('LeftArm','LeftForeArm',.14,-.48,.86);dir('LeftForeArm','LeftHand',-.72,.52,1)
   root.updateMatrixWorld(true)
   prop.position.copy(lean.worldToLocal(bones.RightHand.getWorldPosition(v)))
   barrel.visible=g.level>=3&&id%3===0
   prop.rotation.x=-(role===2?.143:0)
   const target=prop.localToWorld(new T.Vector3(0,-.025,barrel.visible?.248:.05))
   const joint=bones.LeftForeArm.getWorldPosition(new T.Vector3())
   orient(bones.LeftForeArm,bones.LeftHand,...target.sub(joint))
   prop.visible=true
  }
 }
 return {root,pose}
}
export function humans(s){
 if(!cast.man||!cast.woman||!cast.officer)return fallback(s)
 const bullets=tracers(s)
 const pools={man:[],woman:[],officer:[]}
 const shell=new T.CapsuleGeometry(.32,.44,2,6)
 const groups=[0x141b27,0x657381,0x895944,0xb88763,0x142542].map(m=>batch(s,mat(m),560,shell))
 return (g,c)=>{
  const count={man:0,woman:0,officer:0}
  groups.forEach(o=>o.reset())
  // Only S14 gets the uncapped artist rigs. Cull off-camera actors with
  // a conservative sphere including swinging limbs and street height.
  const sidewalk=g.sequence?.spec.id==='S14'
  const frustum=sidewalk&&new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const bounds=new T.Sphere(new T.Vector3(),1.85)
  const list=g.people.map((p,i)=>({x:p.x,z:p.z,i,run:g.t<p.panic,yaw:p.dir<0?Math.PI:0,kind:i%5===3?'woman':'man'}))
  bullets(g)
  for(const p of units(g))list.push({x:p.x,z:p.z,i:p.id,kind:'officer',role:p.role,yaw:p.aim})
  for(const p of list)p.d=Math.hypot(p.x-c.position.x,p.z-c.position.z,c.position.y-1)
  list.sort((a,b)=>a.d-b.d)
  for(const {x,z,d,kind,i,yaw,run,role} of list){
   const civilian=sidewalk&&kind!=='officer'
   if(civilian){
    bounds.center.set(x,1,z)
    if(!frustum.intersectsSphere(bounds))continue
   }else if(d>101)continue
   if(civilian||d<(kind==='woman'?17:kind==='officer'?27:22)&&count[kind]<({man:6,woman:2,officer:6})[kind]){
    const j=count[kind]++
    ;(pools[kind][j]??=person(s,kind)).pose(g,i,x,z,yaw,run,role,d)
   }else{
    const y=Math.abs(x)>11?.15:0
    const m=groups[kind==='officer'?4:i%3],w=(run?.74:.33)*Math.sin(g.t*(run?.27:.14)+i)
    if(kind==='officer')groups[0].put(x+.52*Math.sin(yaw),y+1.4,z+.52*Math.cos(yaw),.08,.08,g.level>=3&&i%3===0?.75:.28,0,yaw)
    m.put(x,y+1.14,z,.79,.69,.59,run?.18:0,yaw)
    groups[3].put(x,1.65+y,z,.436,.317,.451)
    groups[0].put(x,1.75+y,z,.474,.153,.46)
    for(let k of [-1,1]){
     groups[0].put(x+.121*k,.489+y,z+.24*w*k,.31,.78,.34,w*k)
     m.put(x+.276*k,1.1+y,z-.22*w*k,.23,.63,.24,-k*w)
    }
   }
  }
  for(let key in pools)for(let j=count[key];j<pools[key].length;j++)pools[key][j].root.visible=false
 }
}
