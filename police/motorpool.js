import * as T from 'three'
import {parts,subset,cast} from '../models/library.js'
import {box,tube,group,glow,pbr,decal,mat,maps,bake,rng,shape} from '../cinematic/kit.js'
import {car as fallback} from './fallback.js'
const pools={}
function stock(arm){
 const key=arm?'armor':'sedan'
 if(pools[key])return pools[key]
 const matrix=arm?new T.Matrix4().makeScale(.89,.89,.89):new T.Matrix4().makeScale(100,100,100).setPosition(0,.204,.19)
 return pools[key]=parts(key,matrix).map(({geo,m,name})=>{
  const id=arm?m.name:+m.name.match(/phong(\d+)/)[1]
  const window=arm?id==='windows':id===1||id===2
  // Remove the built-in police accessories on all trims. The new bar is independently lit.
  if(!arm&&id===7)geo=subset(geo,(x,y,z)=>y<1.516)
  let mirror=geo.clone(),v=mirror.attributes.position
  for(let i=0;i<v.count;i++){
   let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   // Continuous dents, shared by every material. Leave the wheel belt alone.
   const hit=T.MathUtils.smoothstep(z,.7,2.52),top=T.MathUtils.smoothstep(y,.65,1.52)
   const dent=Math.exp(-((x+.41)**2*2+(z+.2)**2*1.52))
   const crumple=T.MathUtils.smoothstep(y,.41,.94)*hit
   v.setXYZ(i,x*(1-.073*crumple)+.045*top,y-top*(.132+.113*dent)+.067*crumple,z-.241*crumple)
  }
  mirror.computeVertexNormals()
  return {geo,m,id,mirror,window,name}
 })
}
function crest(){
 const cnv=document.createElement('canvas');cnv.width=768;cnv.height=212
 const d=cnv.getContext('2d')
 d.fillStyle='#132434';d.fillRect(0,0,768,212)
 d.fillStyle='#d5b570';d.fillRect(0,0,768,6);d.fillRect(0,206,768,6)
 d.beginPath();for(let i=0;i<12;i++){
  const r=i%2?42:77,t=i*Math.PI/6;d.lineTo(99+r*Math.sin(t),103+r*Math.cos(t))
 }d.fill()
 d.beginPath();d.arc(99,103,30,0,7);d.fillStyle='#142838';d.fill()
 d.fillStyle='#edf2e8';d.font='italic 900 138px sans-serif';d.fillText('NHPD',194,136,531)
 d.font='bold 30px sans-serif';d.fillText('N E W   H A L D E N    /    P O L I C E',193,180,518)
 const map=new T.CanvasTexture(cnv);map.colorSpace=T.SRGBColorSpace
 return mat(0xffffff,{map,emissiveMap:map,emissive:0x393e41})
}
let logo
export function car(s,i,civil=false){
 let arm=i===3||i===4
 if(!cast[arm?'armor':'sedan'])return fallback(s,i)
 let root=group(s),rig=group(root),bad=group(root),detail=group(root),bar=group(root),cheap=group(root)
 let paint=civil?[0x912831,0x3e6575,0x997552,0x476953,0x484657,0xb7b8ac,0x253548,0x71354d][(i-5)%8]:0x9ca7b0
 let shine=pbr(paint,{roughness:.19,metalness:.39,envMapIntensity:1.04})
 let trim=pbr(0x101a24,{metalness:.37,roughness:.29}),ash=mat(0x4c4946,{map:maps.metal.map})
 let glass=pbr(0x254058,{roughness:.064,metalness:.62,envMapIntensity:1.1})
 const head=glow(civil?0xa9d2dc:0xf0faff),tail=glow(0xe62816)
 const red=glow(0xff1914),blue=glow(0x005eff)
 for(let {geo,mirror,id,m,window} of stock(arm)){
  let finish=m
  if(!arm){
   if(id===5)finish=shine
   else if(id===7||id===11)finish=trim
   else if(id===19||id===18)finish=trim
   else if(id===9)finish=tail
  }
  if(window)finish=glass
  shape(rig,geo,finish,0,0,0)
  if(!window)shape(bad,mirror,id===5||id==='exterior'?ash:id===9?trim:finish,0,0,0)
 }
 if(!arm){
  for(const side of [-1,1]){
   for(let j=0;j<2;j++){
    const x=.535+j*.154
    tube(detail,head,side*x,.814,2.455-j*.065,.071,.089,'z',16).rotation.y=side*.38
   }
   box(detail,tail,.68*side,.845,-2.485,.262,.064,.03).rotation.y=-side*.36
   if(!civil){
    box(detail,0x162b42,side*.938,.705,-.05,.023,.255,2.65)
    const plate=box(detail,logo??=crest(),side*.966,.779,.34,1.213,.325,.017)
    plate.rotation.y=side*Math.PI/2
    box(detail,decal('  9 1 1  ','#19293b','#ffffff'),side*.954,.76,-1.23,.388,.133,.01).rotation.y=side*Math.PI/2
   }
  }
  box(detail,decal('NH  ·  7'+i+'24','#c0b696','#151922'),0,.51,2.598,.479,.13,.017)
  if(!civil){
   for(let x of [-.395,.395])box(detail,trim,x,.624,2.629,.061,.649,.118,.016)
   for(let y of [.425,.737])tube(detail,trim,0,y,2.67,.039,1.03,'x')
  }
 }else for(let side of [-1,1]){
  box(detail,logo??=crest(),side*1.12,1.5,.1,1.34,.38,.015).rotation.y=side*Math.PI/2
 }
 if(!civil){
  const h=arm?2.54:1.544
  box(bar,trim,0,h,-.16,1.38,.064,.306,.03)
  for(let j=-6;j<=6;j++){
   let bulb=j<0?blue:j===0?trim:red
   box(bar,bulb,j*.102,h+.08,-.16,.093,.092,.259,.018)
   box(bar,trim,j*.102,h+.136,-.16,.101,.019,.27)
  }
  if(!arm)for(let j of [-1,1])box(bar,j<0?blue:red,.238*j,.787,2.564,.184,.051,.035)
 }
 // Recessed floor pan with stamped ribs, axles and paired exhaust.
 const chassis=group(bad),steel=mat(0x454947),dark=mat(0x13181c)
 box(chassis,dark,0,.248,0,1.52,.118,4.14,.055)
 for(let z of [-1.57,1.6]){
  tube(chassis,steel,0,.326,z,.092,1.82,'x',14)
  box(chassis,dark,0,.235,z,.42,.196,.38,.07)
  for(let k of [-1,1])tube(chassis,dark,k*.851,.337,z,.327,.19,'x',32)
 }
 for(let k of [-1,1]){
  box(chassis,steel,k*.66,.172,0,.081,.087,3.55)
  tube(chassis,steel,k*.32,.139,-.19,.041,4.39,'z',12)
  tube(chassis,dark,k*.32,.155,-1.9,.108,.65,'z',18)
  for(let i=-3;i<4;i++)box(chassis,steel,k*.49,.185,i*.38,.27,.046,.048)
 }
 bake(chassis)
 window.pan7=chassis.children.length
 // Road contact patch, left on the road even when the car rolls.
 const shadow=shape(s,new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.001,.002,.004,.78*(1.-smoothstep(.17,.5,length(v-.5))));}'}),0,.017,0)
 shadow.rotation.x=-Math.PI/2
 box(cheap,paint,0,.61,0,1.91,.735,4.92,.17)
 box(cheap,0x132236,0,arm?1.52:1.15,-.26,1.754,arm?1.79:.674,arm?4.6:2.52,.144)
 for(let side of [-1,1])for(let z of [-1.6,1.63])tube(cheap,0x11151c,.91*side,.332,z,.334,.21,'x')
 bake(detail);bake(bar);bake(cheap)
 return (q,g,c)=>{
  root.visible=shadow.visible=!!q;if(!q)return
  const age=g.t-q.destroyed
  root.position.set(q.x,q.body?q.y:0,q.z)
  root.rotation.set(0,q.heading??(i%2?Math.PI:0),0)
  if(q.bump){root.position.y=q.y-.7;root.rotation.x=q.pitch}
  if(q.rot){root.quaternion.copy(q.rot);root.translateY(-.7)}
  if(q.destroyed&&!q.body){
   const f=Math.min(1,age/64)
   root.position.set(q.x-q.dx*(1-f),.7+7*f*(1-f),q.z-q.dz*(1-f));root.rotation.z=f*Math.PI;root.translateY(-.7)
  }
  const d=root.position.distanceTo(c.position)
  root.visible=d<175
  shadow.visible=d<53
  shadow.position.set(q.x,.017,q.z);shadow.scale.set(3.43,6.6,1);shadow.rotation.z=root.rotation.y
  let near=d<(q.destroyed?78:55)
  rig.visible=near&&!q.destroyed;bad.visible=near&&!!q.destroyed
  bar.visible=!q.destroyed;detail.visible=rig.visible&&d<38
  cheap.visible=!near;bad.scale.y=q.crushed?.65:1
  const left=(Math.floor(g.t/8)+i)%2
  red.color.set(left?0xff1409:0x490306).multiplyScalar(left?2.82:1)
  blue.color.set(left?0x06102a:0x006eff).multiplyScalar(left?1:3.64)
 }
}
