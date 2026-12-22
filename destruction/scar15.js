import {breach,charcoal} from './breach16.js'
import * as T from 'three'
import {batch,mat,rng} from '../cinematic/kit.js'
import {fractured,gravel} from '../city/fracture.js'

// Local x spans the opening, +z points into the street.
export function mark(b,r,t){
 const end=20-Math.abs(r.z-b.z)<Math.min(Math.abs(r.x)-16,40-Math.abs(r.x))
 const sign=end?Math.sign(r.z-b.z):(Math.abs(r.x)>28?b.side:-b.side)
 const a=end?(sign>0?0:Math.PI):sign*Math.PI/2
 const x=end?r.x:(Math.abs(r.x)>28?40:16)*b.side,z=end?b.z+20*sign:r.z
 b.scars??=[]
 if(b.scars.some(q=>Math.hypot(q.x-x,q.y-r.y,q.z-z)<2))return
 b.scars.push({x,y:r.y,z,a,t,diameter:4.7})
 if(b.scars.length>6)b.scars.shift()
}
export function scars(scene){
 const all=[]
 function layer(m,n,geo){const l=batch(scene,charcoal(m),n,geo);all.push(l);return l}
 const mix=[0x8c8580,0x645f5c,0xaba69c,0x514f4d].map((c,i)=>layer(gravel(c),1800,fractured(119+i)))
 for(const l of mix)l.userData.debris=true
 const metal=layer(mat(0x696969),1800),frame=layer(mat(0x343737),900)
 const soot=layer(mat(0x110e0d),950,new T.BoxGeometry(2,1,1))
 const cuts=new Map(),stone=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 stone.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localRock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalRock=position;')
  s.fragmentShader='varying vec3 localRock;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float grain=fract(sin(dot(floor(localRock*93.),vec3(12.12,78.53,43.2)))*4453.);
   outgoingLight*=.73+.54*grain;
   #include <opaque_fragment>`)
 }
 const dust=layer(mat(0x595450),900,new T.IcosahedronGeometry(1))
 const glass=layer(mat(0x95afb8,{shininess:90}),3600,new T.TetrahedronGeometry())
 return g=>{
  all.forEach(l=>l.reset())
  for(const o of cuts.values())o.visible=false
  for(const b of g.city)for(const h of b.scars||[]){
   const R=rng(h.t*177+g.particleSeed),c=Math.cos(h.a),s=Math.sin(h.a)
   const age=g.t-h.t,fall=b.fall?Math.min(1,(g.t-b.fall)/270):0
   function put(l,u,y,v,w,k,d,roll=0,turn=0,tilt=0){
    l.put(h.x+c*u+s*v,y,h.z-s*u+c*v,w,k,d,tilt,h.a+turn,roll)
   }
   const y=h.y*(1-fall)
   if(!b.gone&&y>.1){
    if(!cuts.has(h)){
     const o=new T.InstancedMesh(breach(h.t*177+g.particleSeed),stone,1)
     scene.add(o);cuts.set(h,o)
    }
    const o=cuts.get(h)
    o.visible=true;o.position.set(h.x,y,h.z);o.rotation.y=h.a
    put(soot,0,y,-3.62,h.diameter/2,2.25,.12)
    for(let i=0;i<8;i++){
     const u=i*.68-2.42
     put(mix[i%4],u,y-.84-R()*.16,-.80,.76+R()*.25,.18+R()*.19,1.56+R()*.78,R()*.23-.11)
     if(R()<.74)put(mix[i%4],u,y+1.35+R()*.34,-.81,.36+R()*.44,.2,.79+R(),R()*.95-.48,0,R()*.72)
    }
    for(let i=0;i<13;i++){
     let u=R()*5.6-2.8,v=y-.76+R()*.15,d=-.39
     const lean=R()-.5
     for(let j=0;j<3;j++){
      const a=lean+(R()-.5)*j*.7,b=(R()-.43)*j*.87,l=.46+R()*.32
      const x=Math.sin(a)*l,z=Math.cos(a)*Math.cos(b)*l,dy=-Math.cos(a)*Math.sin(b)*l
      put(metal,u+x/2,v+dy/2,d+z/2,.049,.049,l+.025,0,a,b)
      u+=x;v+=dy;d+=z
     }
    }
    for(const j of [-1,1]){
     const u=j*(2.32+R()*1.16)
     put(frame,u,y+1.5,.51,.077,1.97+R(),.11,j*R()*.59)
     put(frame,u*.76,y+2.06,.53,1.4+R(),.065,.13,j*(R()-.62))
     put(frame,u*.69,y+1.28,-.48,.044,1.23,.061,.55-R())
    }
   }
   const amount=Math.min(1,age/55)
   for(let i=0;i<Math.floor(85*amount);i++){
    const u=(R()+R()-1)*6,v=.45+R()*4.4,k=.09+1.53*R()**3
    put(mix[i%4],u,.17+k*.22+Math.max(0,1-v*.34-Math.abs(u)*.15)*R(),v,k,k*(.36+.44*R()),k*(.54+.7*R()),R()-.5,R()*6,R()*.54)
    put(glass,u,.21,v+R()*2,.035+R()*.17,.026,.13,R(),R()*5)
    if(i<14)put(dust,u,.17,v,.32+R(),.016,.86+R(),0,R()*5)
   }
  }
  for(const [h,o] of cuts)if(!o.visible){scene.remove(o);o.dispose();o.geometry.dispose();cuts.delete(h)}
 }
}
