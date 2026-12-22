// Upright capsule footprint against nearby vertical prisms, metres.
const radius=.38
export function move(g,x,z){
 const p=g.p,near=[]
 const feet=p.lift||0
 const y=p.airborne?feet+p.vy/60-9/3600:feet
 if(p.airborne)p.vy-=.3
 const limit=Math.max(y,feet)+.4
 function box(a,b,w,d,top=10,bottom=0,wall=false){
  if(bottom>1.8+feet||top<=0||Math.abs(x-a)>w+2||Math.abs(z-b)>d+2)return
  near.push({a,b,w,d,top,wall})
 }
 function rubble(q){
  if(!q.sleep)return
  const [w,h,d]=q.dim||[.5+(q.shape||0),.26,.88]
  box(q.x,q.z,w,d,q.y+h,q.y-h)
 }
 for(const b of g.city){
  if(!b.gone)box(28*b.side,b.z,12,20,Infinity,0,true)
  if(b.fall||b.first)for(const q of b.parts)if(q.loose)rubble(q)
 }
 for(const q of g.extra)rubble(q)
 for(const q of [...g.parked,...g.cars,...(g.blocks||[])]){
  const sideways=Math.abs(Math.sin(q.heading||0))>.7
  const w=q.arm?1.32:1.07,d=q.arm?3:2.55
  box(q.x,q.z,sideways?d:w,sideways?w:d,(q.y??.76)+(q.arm?1.7:.72),(q.y||0)-1)
 }
 for(const q of g.props)box(q.x,q.z,.34,q.item==='bench'?1:.34,q.y+q.height,q.y-q.height)
 if(g.level>=3)for(const k of [-1,1])box(0,k*12,8,.64)
 const clamp=(a,b)=>Math.max(-b,Math.min(b,a))
 for(let i=0;i<8;i++){
  let changed=false
  for(const {a,b,w,d,top,wall} of near){
   if(top<=limit)continue
   const dx=x-a,dz=z-b,u=dx-clamp(dx,w),v=dz-clamp(dz,d),l=Math.hypot(u,v)
   if(l>=radius-1e-8)continue
   if(l){x+=u*(radius/l-1);z+=v*(radius/l-1)}
   else if(w-Math.abs(dx)<d-Math.abs(dz))x=a+(Math.sign(dx)||1)*(w+radius)
   else z=b+(Math.sign(dz)||1)*(d+radius)
   changed=true
  }
  if(!changed)break
 }
 p.x=clamp(x,95);p.z=clamp(z,199)
 let step=0
 p.close=0
 for(const {a,b,w,d,top,wall} of near){
  const gap=Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(z-b)-d))
  if(gap<radius-1e-6&&top<=limit)step=Math.max(step,top)
  if(wall)p.close=Math.max(p.close,Math.min(1,(1.2-gap)/.65))
 }
 p.bob=(p.bob||0)*.82
 if(p.airborne||feet>step+.4){
  if(y<=step+1e-7&&(p.vy||0)<=0){
   p.airborne=false;p.lift=step;p.vy=0;p.bob=-.017
  }else{
   p.airborne=true;p.lift=y;p.vy??=0
  }
 }else p.lift=feet*.7+step*.3
}
