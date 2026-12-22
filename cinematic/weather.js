import * as T from 'three'
import {glow,oval,rng} from './kit.js'
import {plumes} from './vfx/plumes.js'
import {rain,residue} from './vfx/embers.js'

const sat=x=>Math.min(1,Math.max(0,x))
const ramp=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function siteList(g,c){
 const sites=[],events=g.impacts.slice()
 let add=(id,x,y,z,r,age,car=false)=>{
  if(age<0)return
  let pulse=.89+.11*Math.sin(id+g.t*.387)+.13*Math.sin(id*5.49+g.t*.237)
  sites.push({id,x,y,z,r,age,car,lumen:r*158*pulse,
   priority:Math.hypot(x-c.position.x,y-c.position.y,z-c.position.z)/r})
 }
 for(let [i,b] of g.city.entries()){
  if(!b.first)continue
  for(const [j,h] of (b.scars||[]).entries())if(!b.fall)add(950+i*10+j,h.x+Math.sin(h.a),Math.max(.35,h.y-1.19),h.z+Math.cos(h.a),.62,(g.t-h.t)/60-.22)
  let a=(g.t-b.first)/60,fall=b.fall?Math.max(0,(g.t-b.fall)/60):0
  let main=(16.26-Math.min(2.26,fall*.58))*b.side
  // Follow the exposed slab. First flash ignites the outer office bays.
  if(!i){
   // Attach each source to a surviving lip on the edge of the opening.
   // Follow the same section onto the stack as the building comes down.
   for(const [id,index,radius,delay,zOffset] of [[11,243,1.79,.19,1.22],[12,182,1.04,.74,1.35],[13,128,1.24,.92,-1.37],[14,305,.96,1.27,-1.16]]){
    const p=b.parts[index]
    if(!p||p.loose&&!p.deck)continue
    const base=(b.frame?.[index]?.slab??((p.f+1)*b.h))-b.h
    add(id,p.x-2.22,Math.max(1.47,base+.14),p.z+zOffset,radius,a-delay)
   }
  }
  if(b.fall)for(let k=0;k<6;k++){
   let y=.63+Math.min(2.6,fall*.53)*(.57+.47*Math.sin(k*2))
   add(310+i*9+k,main-b.side*(2.88+1.23*Math.sin(k*6.86)),y,b.z-17+k*6.2,1.09+.2*(k%3),fall-k*.34)
  }
 }
 for(const [i,h] of g.air.entries())if(h.down)add(780+i,h.x,h.y,h.z,1.35,(g.t-h.down)/60,true)
 for(const [i,q] of [...g.parked,...g.cars,...(g.blocks||[])].entries())if(q.destroyed){
  let a=(g.t-q.destroyed)/60,o=q.ignition||q
  events.push({x:o.x,z:o.z,y:1.04,t:q.destroyed+5,auto:true})
  const socket=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(q.rot||new T.Quaternion()).add(new T.Vector3(q.x,q.y||.76,q.z))
  const engine=socket(0,.05,1.45),tire=socket(.8,-.25,-1.39)
  add(60+i,engine.x,engine.y,engine.z,.91,a-.09,true)
  add(90+i,tire.x,tire.y,tire.z,.61,a-.44,true)
 }
 return {events,sites:sites.sort((a,b)=>a.priority-b.priority)}
}
function burn(g,sites,put,cinema){
 for(let f of sites){
  const rand=rng(g.particleSeed+f.id*271)
  let t=f.age,r=f.id>=950?f.r*.49:f.r,x=f.x,y=f.y,z=f.z
  const alpha=ramp(t,0,.23)
  // Two overlapping, phase-shifted takes keep the inlet continuous.
  const count=cinema?3:2
  for(let j=0;j<count;j++){
   let sc=r*(j===0?1.16:.71+rand()*.23)
   let a=((t*22+f.id*5.33+j*22.2)%50)
   let gain=alpha*ramp(a,0,8)*(1-ramp(a,40,50))
   put(2,x+(j-1)*r*.39,y+sc*1.35,z+Math.sin(j*3.4+f.id)*r*.68,
     sc*2.14,sc*3.85,a+18,gain*1.34,.9+rand()*.34,rand()*.18-.09,-.19-.11*rand(),j===1?-1:1)
  }
  if(f.id>=950)r=f.r*1.76
  let dark=f.id>=950?3.65:f.car?2.21:1.94
  for(let j=0;j<(cinema?3:2);j++){
   const k=((t+j*1.14+f.id*.921)%3.52)
   const size=(f.car?3.14+k*1.52:2.08+k*1.26)*r
   const opacity=ramp(k,0,.48)*(1-ramp(k,1.53,3.52))*ramp(t,0,.72)
   put(3,x-.52*k*k-(f.car||f.id>=950?0:.94),y+size*.36+1.86*k+1.25,z+.51*k,
    size*.79,size*1.40,Math.min(54,k*9.3+4),dark*opacity,f.car?.41:.87,.12,-.14-.13*rand(),j%2?-1:1)
  }
  if(y<3.6){
   const cycle=(t+f.id*.68)%2.4
   put(4,x+.92-cycle*.7,.86+cycle*.49,z+.76,2.1+cycle*1.34,2.3+cycle*.87,cycle*21,
     .54*alpha*ramp(cycle,0,.23)*(1-ramp(cycle,1.44,2.4)),1.28,.19,-.36)
  }
 }
}
function detonate(g,b,put,cinema){
 let a=(g.t-b.t)/60
 if(a<0||a>=4.8)return
 const size=b.auto?.52:b.y<1.6?.75:1
 let x=b.x,z=b.z,y=b.y
 let random=rng(g.particleSeed+b.t*177)
 const t=a/(b.auto?.84:1)
 const w=size*(3.41+ramp(t,0,.22)*3.56+Math.min(t,1)*1.58)
 const progress=Math.min(63,5+t*40)
 if(t<.68){
  const opacity=1-ramp(t,.21,.65)
  for(let j=0;j<(cinema?3:2);j++){
   const s=w*(j?.62+random()*.15:1)
   const offset=(j?j===1?-1:1:0)*s*.23
   put(1,x+offset,y+s*.209+t*1.13,z-j*.66,s,s,Math.max(0,progress+j*1.35),
       opacity*(j?.85:1.24),j?.74:1.28,offset*.099,-.064,j===1?-1:1)
  }
 }
 for(let j=0;j<(cinema?3:2);j++){
  let k=(t-j*.135)
  if(k<=0||k>3.32)continue
  const d=size*(4.5+k*3.47)
  put(3,x+(j-1)*1.41-k*1.37,y+d*.37+k*1.09,z+j*.95,d,d*1.06,Math.min(55,4+k*11),
    1.65*ramp(k,.075,.39)*(1-ramp(k,1.65,3.32)),.47,.19,-.14)
 }
 if(a>1.91)return
 // Cylindrical shock front, individual billows follow the expanding radius.
 let spread=size*(1+12.9*(1-Math.exp(-a*2.62)))
 let n=cinema?15:9
 for(let j=0;j<n;j++){
  const theta=(j+random()*.28)*6.283/n
  let d=spread*(.88+.23*random()),u=2.1+random()*1.57+a*2.61
  put(0,x+Math.sin(theta)*d,u*.32,z+Math.cos(theta)*d,u*1.86,u*.79,Math.min(63,5+a*32),
    .46*ramp(a,0,.103)*(1-ramp(a,.23,1.49)),1,0,Math.sin(theta)*.33,j%2?-1:1)
 }
}
function avalanche(g,c,b,put,cinema){
 let t=(g.t-b.fall)/60-1.4
 if(t<=0||t>13.6)return
 let rand=rng(g.particleSeed+5329)
 // Phase-offset ground releases followed by slower, taller entrainment.
 // Coordinates and random draws are independent of frame order.
 const n=cinema?11:7
 for(let wave=0;wave<(cinema?4:3);wave++){
  for(let j=0;j<n;j++){
   let side=(j+wave)%3!==1
   let s=rand(),v=rand(),l=rand(),w=rand(),e=rand(),yaw=rand()
   const age=t-wave*1.06-.22*s-(wave===3?.32:0)
   if(age<=0||age>6.7)continue
   const distance=(10+4.95*v)*Math.min(age,2.26+e*.54)
   const range=distance*(wave===0?1:wave===1?.79:wave===2?.55:.31)
   const half=side?b.side*(16.25-range):b.side*(15.9+19*v)
   const z=side?b.z-19+40*((j+v)/n)+age*1.16:b.z+18.96+range
   let x=half-Math.max(0,age-1.22)*1.23
   let size=Math.min(17.5,4.4+age*(6.3+2*w))*(.87+.34*e)
   let high=size*(.72+wave*.151+.21*s)
   let y=high*.416+Math.max(0,age-1.16)*(.96+s)
   let opacity=ramp(age,0,.28)*(1-ramp(age,1.8,4.2))*(wave===0?1.88:1.09-.13*wave)
   let frame=71*(1-Math.exp(-age*(.57+.17*w)))
   let dist=Math.hypot(c.position.x-x,c.position.z-z)
   const thick=.68+.64*(1-ramp(dist,9,65))
   put(0,x,y,z,size*1.31,high,frame,opacity*thick,.73+.44*l,.26*(yaw-.5),-.12-.1*w,yaw<.5?-1:1)
  }
 }
 for(let j=0;j<(cinema?14:7);j++){
  const u=rand(),v=rand(),w=rand(),q=rand()
  let age=t-1.36-2.53*u
  if(age<=0||age>8.3)continue
  const size=Math.min(29,6+age*5.1)
  const x=b.side*(14+w*13)-age*1.43,z=b.z-18+36*q
  put(0,x,size*.53+age*(.94+1.82*v),z,size,size*1.28,Math.min(71,age*10+3),
    .74*ramp(age,0,.52)*(1-ramp(age,2.8,5.2)),.92+.19*w,.22*(u-.5),-.17,v>.5?1:-1)
 }
 // A second release at street level is driven by the final deck impact.
 // Low, fast rolling lobes sit in front of the older rising veil.
 if(b.settled){
  let dt=(g.t-b.settled)/60
  for(let i=0;i<(cinema?12:8);i++){
   const j=i/(cinema?11:7),theta=-.37+j*1.92
   const age=dt-.19*rand()
   const speed=11+rand()*3.32,spin=rand()-.5
   if(age<=0||age>4.8)continue
   let reach=(1-Math.exp(-.4*age))*speed*2.5
   let width=(6.92+Math.min(age,2.3)*5.62)*(.87+rand()*.32)
   let h=width*(.63+.3*rand()),y=h*.414
   let x=b.side*(14.7-Math.cos(theta)*reach),z=b.z-5+22*j+Math.sin(theta)*reach
   put(0,x,y,z,width*1.36,h,5+Math.min(65,age*14.1),
     ramp(age,0,.32)*(1-ramp(age,1.54,4.19))*1.89,1.03+.35*spin,spin*.31,-.23,i%2?1:-1)
  }
 }
 const wait=t-Math.max(0,Math.hypot(c.position.x-16*b.side,c.position.z-b.z)-4)/12
 return ramp(wait,0,.82)*(1-ramp(wait,1.85,4.35))
}

export async function weather(s,cinema){
 const clouds=await plumes(s,cinema),embers=residue(s,cinema),rainfall=rain(s,cinema)
 const put=clouds.put
 const flash=new T.PointLight(0xffb76a,0,19),firelight=new T.PointLight(0xff5d14,0,26)
 s.add(flash,firelight)
 const officeLights=Array.from({length:4},()=>{const l=new T.PointLight(0xff782e,0,7);s.add(l);return l})
 const rocket=oval(s,glow(0xffcd6c),0,0,0,.17,.17,.36)
 const update=(g,c,external)=>{
  const {events,sites}=siteList(g,c)
  clouds.begin(g,c,sites)
  const q=g.rockets[0]
  rocket.visible=!!q;if(q)rocket.position.set(q.x,q.y,q.z)
  let intensity=0
  for(let b of events){
   let a=(g.t-b.t)/60
   if(a<0)continue
   let k=(b.auto?870:3450)*Math.exp(-a*(b.auto?11.3:12.4))
   if(k>intensity){
    intensity=k;flash.position.set(b.x-Math.sign(b.x)*1.21,b.y+.68,b.z)
   }
   detonate(g,b,put,cinema)
  }
  officeLights.forEach((l,i)=>{
   const f=sites.find(p=>p.id===11+i)
   l.intensity=f?f.lumen*.76:0
   if(f)l.position.set(f.x+.58,f.y+1.81,f.z)
  })
  const fire=sites[0]
  firelight.intensity=fire?fire.lumen*(fire.id>=950?.09:1):0
  if(fire)firelight.position.set(fire.x-1.33,fire.y+1.12,fire.z)
  if(intensity<10&&sites[1]){
   const f=sites[1];flash.position.set(f.x-.59,f.y+1,f.z);intensity=f.lumen*.93
  }
  flash.intensity=intensity
  let veil=0
  for(let b of g.city)if(b.fall){
   const reveal=g.sequence?.spec.id==='S07'&&g.sequence.frame<288
   const controlled=reveal?(kind,x,y,z,w,h,frame,opacity,...rest)=>put(kind,x,y,z,w,h,frame,opacity*.045,...rest):put
   veil=Math.max(veil,(avalanche(g,c,b,controlled,cinema)||0)*(reveal?.045:1))
  }
  burn(g,sites,put,cinema)
  embers(g,events,sites,put)
  for(let [j,a] of g.smoke.entries())if(!(j%(cinema?2:4))){
   const dt=g.t-a.t
   let sc=.3+dt*.042
   put(4,a.x,a.y,a.z,sc,sc,11+Math.max(dt,0),.82*(1-sat(dt/38)),.96,j*.52)
  }
  let dt=g.t-g.ready+90
  if(!external&&dt>=0&&dt<28){
   let p=new T.Vector3(.58,-.34,-.67).applyMatrix4(c.matrixWorld)
   put(4,p.x,p.y,p.z,.59+dt*.05,.59+dt*.05,dt+5,.67*(1-dt/28),1)
  }
  for(let x of [-7.37,7.37])for(let z=-173;z<187;z+=26)if(Math.abs(z)>17&&Math.hypot(c.position.x-x,c.position.z-z)<51){
   const f=(g.t/74+Math.abs(z))%1
   put(4,x-.52*f,.6+f,z,1.6+f,2.1+f,f*46,.4*Math.sin(f*3.14159),1.2,.04,-.11)
  }
  clouds.end();rainfall(g,c,fire)
  c.userData.fire=fire
  return external?0:Math.min(.18,veil*.2)
 }
 update.clouds=clouds.mesh
 return update
}
