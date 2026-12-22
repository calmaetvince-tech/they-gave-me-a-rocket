import {artist} from './artist.js'
import {shoulder} from './hold.js'
import {cast} from '../models/library.js'
import {hands} from './gloves.js'
import {imported} from './imported.js'
import * as T from 'three'
import {group,bake,tube,box,oval,shape,mat,pbr,glow,decal,maps,rng} from '../cinematic/kit.js'
export function launcher(camera){
 const root=group(camera),a=group(root),rocket=group(root),R=rng(43)
 let enamel=pbr(0x414938,{normalMap:maps.metal.normalMap,normalScale:new T.Vector2(.29,.29),roughness:.92})
 let black=pbr(0x222825,{roughness:.78,metalness:.18}),steel=pbr(0x666b63,{metalness:.24,roughness:.76}),rubber=mat(0x181821),gold=pbr(0x596052,{roughness:.8,metalness:.18})
 function ring(z,r,h,m=black){return tube(a,m,0,0,z,r,h,'z',56)}
 ring(0,.098,1.14,enamel)
 for(let z of [-.571,-.5,-.35,-.19,.04,.16,.29,.45,.54]){
 ring(z,.108,.043);ring(z-.02,.11,.004,steel)
 for(let i=0;i<8;i++){
 let ang=i*Math.PI/4,b=tube(a,steel,.108*Math.cos(ang),.108*Math.sin(ang),z,.007,.012,'x',6)
 b.rotation.z+=ang
 }
 }
 for(let i=0;i<19;i++)ring(.31+i*.01,.113,.006,rubber)
 ring(-.58,.116,.036);ring(-.55,.11,.018,gold);ring(.59,.157,.09)
 ring(.641,.128,.02,rubber)
 for(let i=0;i<3;i++)ring(-.115-i*.017,.099,.009,gold)
 box(a,black,0,.104,-.041,.064,.043,.42,.009)
 for(let i=0;i<22;i++)box(a,steel,0,.13,-.24+.018*i,.075,.009,.009)
 tube(a,black,0,.187,-.065,.055,.23,'z',44)
 tube(a,steel,0,.187,.055,.061,.027,'z',40)
 const scopeLens=pbr(0x0b1212,{roughness:.72,metalness:.06})
 const rig=cast.scar11&&cast.rpg11?artist(root,cast):shoulder(root,scopeLens)
 tube(a,scopeLens,0,.187,.07,.044,.004,'z',48)
 box(a,black,0,.213,-.49,.018,.079,.032)
 box(a,black,0,.253,-.49,.075,.011,.032)
 box(a,black,0,.214,.26,.042,.08,.033)
 tube(a,black,0,.24,-.05,.026,.057)
 for(let i=0;i<2;i++){
 box(a,black,0,-.17,.12-i*.44,.079,.185,.092,.012).rotation.x=.17
 for(let j=0;j<7;j++)box(a,rubber,0,-.16-j*.013,.12-i*.44,.084,.008,.102,.003)
 }
 box(a,steel,0,-.129,.041,.02,.062,.015).rotation.x=.3
 box(a,black,0,-.16,.035,.02,.012,.124)
 let strap=new T.CatmullRomCurve3([new T.Vector3(-.084,-.06,.5),new T.Vector3(-.175,-.36,.1),new T.Vector3(-.13,-.31,-.27),new T.Vector3(-.08,-.06,-.48)])
 shape(a,new T.TubeGeometry(strap,32,.013,6),0x504839,0,0,0)
 for(let [txt,z,col] of [['▲   CAUTION',-.265,'#abb69d'],['NH    /    0376',.211,'#cecab6']]){
 let b=box(a,decal(txt,col,'#101719'),-.081,.057,z,.004,.046,.122)
 b.rotation.z=-.62
 }
 for(let i=0;i<310;i++){
 let angle=R()*6.28
 let q=box(a,i%3?steel:rubber,.098*Math.sin(angle),.098*Math.cos(angle),R()-.5,.0015,.0014,.002+R()**4*.058)
 q.rotation.x=R()*.16
 }
 let drop=pbr(0x555d56,{roughness:.74,metalness:.08})
 for(let i=0;i<160;i++){
 let u=R()*3-1.6,k=.0007+R()*.0028
 oval(a,drop,.099*Math.sin(u),.099*Math.cos(u),R()-.5,k,k*1.5,k)
 }
 tube(rocket,enamel,0,0,-.7,.075,.23,'z',32,.124)
 tube(rocket,pbr(0x484f43,{roughness:.8,metalness:.12}),0,0,-.928,.124,.23,'z',32,.012)
 tube(rocket,gold,0,0,-.824,.125,.015,'z',32)
 let glove=mat(0x302d28,{normalMap:maps.metal.normalMap,normalScale:new T.Vector2(.13,.13)})
 if(!cast.arms)for(let j of [-1,1]){
 let z=j<0?-.31:.22
 oval(a,glove,.046*j,-.162,z,.072,.077,.089)
 for(let i=0;i<4;i++)oval(a,glove,-.032*j,-.135-i*.025,z-.014,.047,.018,.063)
 oval(a,glove,-.058*j,-.136,z+.059,.024,.044,.045).rotation.z=j*.41
 let arm=tube(a,0x26303b,j*.153,-.304,z+.09,.071,.38,'y',14,.095)
 arm.rotation.z=j*.68;arm.rotation.x=-.48
 }
 bake(a);bake(rocket)
 let flash=oval(root,glow(0xffec96),0,0,-.78,.17,.17,.28)
 const flare=new T.PointLight(0xffda98,0,2.1)
 flare.position.z=-.66;root.add(flare)
 const hold=cast.arms&&hands(root)
 const alt=cast.launcher&&imported(root)
 const old=[[-.002,-.173,-.32],[.002,-.173,.12]],modern=[[-.002,-.126,-.23],[.002,-.126,-.049]]
 if(alt)for(const m of [alt.body,alt.rocket])m.scale.setScalar(.833)
 const useOriginal=new URLSearchParams(location.search).get('launcher')!=='imported'
 function count(node){
  if(!node.visible)return 0
  let tris=0
  if(node.isMesh)tris=(node.geometry.index?.count||node.geometry.attributes.position.count)/3
  return tris+node.children.reduce((sum,o)=>sum+count(o),0)
 }
 function update(g,mode){
  const close=mode==='launcher'||mode==='classic'
  root.visible=!mode||close||mode==='reload'||mode==='grip'
  if(!root.visible)return
  rig.root.visible=!mode
  if(!mode){root.position.set(0,0,0);root.rotation.set(0,0,0);for(const n of root.children)n.visible=n===rig.root;flare.intensity=0;rig.update(g);return}
  for(const n of root.children)n.visible=n!==rig.root
  const modernMode=alt&&(mode==='launcher'||(mode!=='classic'&&!useOriginal))
  const t=Math.max(0,g.ready-g.t),kick=Math.max(0,t-77)/13
  const walk=g.keys.KeyW||g.keys.KeyS||g.keys.KeyA||g.keys.KeyD
  const swing=walk?(g.keys.ShiftLeft?1.64:1):0,phase=g.t*(.147+.048*swing)
  const breath=Math.sin(g.t*.034)
  root.position.set(.864+swing*.009*Math.cos(phase),-.42+.004*breath+swing*.016*Math.sin(phase*2),-1.08+kick*.044)
  root.rotation.set(-.131+kick*.084+.005*breath,-.303+.009*swing*Math.cos(phase),-.014)
  if(g.sequence?.spec.raiseFrames){
   const a=1-T.MathUtils.smoothstep(g.sequence.frame,0,g.sequence.spec.raiseFrames)
   root.position.y-=a*.85;root.rotation.x-=a*.52
  }
  if(close){root.position.set(.091,.022,-1.082);root.rotation.set(.018,1.117,-.092)}
  const reload=Math.sin(t/90*Math.PI)
  root.rotation.z+=reload*.115
  root.rotation.x-=reload*.13
  root.position.y+=reload*.061
  a.visible=!modernMode
  if(alt){alt.body.visible=!!modernMode;alt.rocket.visible=false}
  rocket.visible=false
  const ammo=modernMode?alt.rocket:rocket
  ammo.visible=t<53
  let insert=T.MathUtils.smoothstep(t,18,47)
  ammo.position.set(-.087*insert,-.26*T.MathUtils.smoothstep(t,43,53),-.51*insert)
  hold?.(g,modernMode?modern:old,ammo.position,t)
  flash.visible=kick>.6;flare.intensity=flash.visible?1.7*kick:0
  if(mode==='grip'){
   root.updateWorldMatrix(true,true)
   let lo=1,hi=-1,v=new T.Vector3()
   for(const node of [a,rocket])node.traverseVisible(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
     const x=v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(camera).x
     lo=Math.min(lo,x);hi=Math.max(hi,x)
    }
   })
   window.width7=(Math.min(1,hi)-Math.max(-1,lo))/2
  }
 }
 return {root,update,get tris(){return count(root)}}
}
