import * as T from 'three'
import {group,bake,tube,box,oval,shape,mat,pbr,glow,decal,maps} from '../cinematic/kit.js'
import {parked} from '../destruction/traffic.js'
import {car} from './motorpool.js'
import {cast,parts,subset} from '../models/library.js'
import {helicopter as fallback} from './fallback.js'
let airframe
function helicopter(s){
 if(!cast.heli)return fallback(s)
 const a=group(s),full=group(a),hull=group(full),low=group(a)
 hull.rotation.y=Math.PI/2;hull.scale.setScalar(9.3)
 const rotor=group(hull,-.16,.121,0),tail=group(hull,.811,.166,-.035)
 const paint=pbr(0x52667c),trim=pbr(0x1d2b37),pane=pbr(0x183c52,{roughness:.08}),stripe=pbr(0xb7c7cd)
 if(!airframe){
  airframe=[]
  for(let {geo} of parts('heli')){
   function zone(x,y,z){
    if(x>.642&&y>.071&&(z<-.019||y>.213||x>.872||x<.755&&y>.104))return 2
    if(y>.078&&x<.646&&(Math.hypot(x+.16,z)>.094||y>.11))return 1
    if(y<-.204||x>.64)return 3
    if((y>-.139&&y<-.048&&x<-.29&&x>-.53&&Math.abs(z)>.046)||
       (x<-.42&&y>-.142&&y<-.074))return 4
    if((y>-.046&&y<-.025)||y<-.173)return 5
    return 0
   }
   for(let j=0;j<6;j++){
    const g=subset(geo,(x,y,z)=>zone(x,y,z)===j)
    if(g.index.count)airframe.push({j,g})
   }
  }
  window.modelAudit.heli.parts=Array.from({length:6},(_,i)=>airframe.filter(p=>p.j===i).reduce((a,p)=>a+p.g.index.count/3,0))
 }
 for(let {j,g} of airframe){
  const node=j===1?rotor:j===2?tail:hull
  const mesh=shape(node,g,[paint,trim,trim,trim,pane,stripe][j],0,0,0)
  if(node!==hull)mesh.position.copy(node.position).negate()
 }
 oval(low,paint,0,-.7,.73,1.21,1.22,3.8)
 tube(low,trim,0,-.11,-4.95,.68,5.6,'z',9,.18)
 const disk=group(low,0,1.13,1.46)
 for(let k=0;k<3;k++)box(disk,trim,0,0,0,14,.044,.23).rotation.y=k*Math.PI/3
 for(let side of [-1,1]){
  oval(a,glow(side===1?0x00ffbb:0xff2805),1.23*side,-.92,.1,.082,.08,.08)
  let m=box(full,decal(' N H P D ','#1b2a46','#dee9fb'),side*1.167,-1.47,1.21,1.514,.36,.065)
  m.rotation.y=side*Math.PI/2
 }
 const l=new T.SpotLight(0xc3ebff,0,92,.195,.72)
 s.add(l,l.target)
 const cone=shape(s,new T.ConeGeometry(1,1,36,1,true),new T.MeshBasicMaterial({color:0xb1dcff,transparent:true,opacity:.123,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,0,0)
 const source=oval(s,glow(0xffffff),0,0,0,.24,.25,.23)
 return (h,g,c)=>{
  a.visible=cone.visible=source.visible=!!h;l.intensity=h?11600:0;if(!h)return
  a.position.set(h.x,h.y,h.z);a.rotation.y=Math.atan2(g.p.x-h.x,g.p.z-h.z)
  a.rotation.y+=h.spin||0;a.rotation.z=h.down?-.34:.0
  if(h.down){cone.visible=source.visible=false;l.intensity=0}
  full.visible=c.position.distanceTo(a.position)<54;low.visible=!full.visible
  disk.rotation.y=rotor.rotation.y=g.t*.618;tail.rotation.z=g.t*1.852
  l.position.set(0,-1.99,3.54).applyQuaternion(a.quaternion).add(a.position)
  source.position.copy(l.position)
  l.target.position.set(g.p.x,.7,g.p.z)
  let v=l.position.clone().sub(l.target.position),d=v.length()
  cone.position.copy(l.position).lerp(l.target.position,.5);cone.scale.set(d*.167,d,d*.167)
  cone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 }
}
export function vehicles(s){
 const fleet=Array.from({length:5+parked.length},(_,i)=>car(s,i,i>=5)),air=[helicopter(s),helicopter(s)]
 const beams=Array.from({length:3},()=>{let l=new T.PointLight(0xff2112,0,32);s.add(l);return l})
 const stops=group(s),cement=mat(0xbac0c2,{map:maps.cement.map}),roadblocks=[]
 for(let z of [-12,12]){
  const x=z<0?-5:5
  roadblocks.push([car(s,z<0?0:1),{x,z,heading:Math.PI*.48}])
  for(let j of [-1,0,1]){
   const at=-x*.55+3.45*j
   box(stops,cement,at,.186,z,3.32,.37,.851,.079)
   box(stops,cement,at,.563,z,3.32,.848,.325,.061)
   for(let k of [-1,1]){
    box(stops,cement,at,.415,z+.239*k,3.31,.418,.149).rotation.x=-k*.5
    box(stops,0xfab249,at+1.23*k,.792,z,.137,.107,.342)
    box(stops,0x26282a,at+k,.06,z+1.01,.4,.068,.4)
    tube(stops,0xe04409,at+k,.344,z+1.01,.046,.541,'y',12,.172)
    tube(stops,0xebe6d2,at+k,.407,z+1.01,.086,.099,'y',12,.117)
   }
  }
 }
 bake(stops)
 return (g,c)=>{
  fleet.forEach((f,i)=>f(i<5?g.cars[i]:g.parked?.[i-5],g,c))
  stops.visible=g.level>=3
  roadblocks.forEach(([update],i)=>update(g.blocks?.[i],g,c))
  air.forEach((f,i)=>f(g.air[i],g,c))
  beams.forEach((l,i)=>{let q=g.cars[i]
   l.intensity=q&&!q.destroyed?430:0
   if(q){let left=(Math.floor(g.t/8)+i)%2;l.position.set(q.x+(left?.52:-.52),2.17,q.z);l.color.set(left?0xff0715:0x005eff)}
  })
 }
}
