// Fixed 60 Hz. A supported slab has a constrained vertical DOF. Curtain
// panels, furnishings and cladding separate into independent bodies.
export const clamp=x=>Math.max(0,Math.min(1,x))
const gravity=9.81
export function prepare(g,b){
 const R=g.rand
 b.nudge=R()*.22
 b.frame=b.parts.map((p,id)=>{
  p.id=id
  const edge=p.X===18||p.X===38||Math.abs(p.Z-b.z)===18
  const r=R(), f=p.f
  const stop=.66+f*.42
  const offset=.073*(p.X-28)+.014*(p.Z-b.z)
  const travel=(f+1)*b.h-stop+offset
  const hit=Math.sqrt(2*travel/(gravity*.46))
  const peel=hit-(edge?.62+.69*r:0)
  return {p,r,edge,offset,stop,hit,peel,skew:R()-.5,crack:R()-.5}
 })
 b.sections=Array.from({length:b.floors},(_,f)=>b.frame.filter(a=>a.p.f===f))
 b.anchor=b.frame.find(a=>a.p.f===15&&a.p.X===26&&a.p.Z===b.z+2)
}
function release(g,p){
 p.born=g.t;p.loose=true;p.sleep=false;p.spin=g.rand()-.5
 p.shape=g.rand();p.angle=0;p.stop=p.dim[1]+.06
 p.vy??=0
 g.extra.push(p);g.active.push(p)
 return p
}
function shed(g,b,a){
 const {p,r,skew}=a,R=g.rand
 const nx=p.X===18?-1:p.X===38?1:0,nz=nx?0:Math.sign(p.Z-b.z)
 const x=p.x+nx*2,z=p.z+nz*2,y=Math.max(.6,p.y)
 // Outward impulse and gravity, tangential offset at mullions.
 const speed=3.3+4.6*r
 const sheet=release(g,{kind:'panel',x,y,z,nx,nz,r,owner:b,dim:nx?[.094,1.52,1.84]:[1.84,1.52,.094],
  vx:nx*speed+nz*skew*1.1,vz:nz*speed+nx*skew,vy:-.8,wx:nz*(.6+r),wz:-nx*(.9+r),wy:skew})
 a.sheet=sheet;g.fractures.push({x,y,z,nx,nz,t:g.t,r,paper:false})
 if(r<.46&&p.f>0){
  let chair=r<.17,light=r>.32
  release(g,{kind:light?'lamp':chair?'chair':'desk',x:x-nx*.48,z:z-nz*.48,y:y+(light?1:-.55),r,owner:b,dim:light?[.66,.08,.17]:chair?[.36,.41,.38]:[.82,.38,.42],
   vx:nx*(3+R()*3),vz:nz*(3+R()*3)+skew*3,wx:R()*3,wy:skew*6,wz:2+r})
  g.fractures.push({x,y,z,nx,nz,t:g.t,r,paper:true})
 }
}
export function assembly(g,b){
 if(!b.frame)prepare(g,b)
 const age=b.age=(g.t-b.fall)/60
 const t=Math.max(0,age-.82)
 const drop=.5*gravity*.46*t*t
 b.drop=drop
 b.bend=clamp((age-.05)/.71)
 for(let a of b.frame){
  const {p,r,stop,offset,hit,edge,peel}=a
  if(p.loose&&!p.deck){a.slab=Math.max(a.stop,(p.f+1)*b.h-drop);continue}
  let f=p.f,h=b.h
  const d=drop*(1-offset/Math.max(4,(f+1)*h)*Math.min(1,t))
  const max=(f+1)*h-stop
  const u=clamp(d/max)
  const phase=clamp((t-hit+.57)/.54)
  a.bow=f===0?b.bend:phase
  a.power=t>hit-.46?0:t<peel-.24?1:Math.sin(47*t+f*3.12)>.12?1:0
  p.x=p.X-u*(1.9+f*.078)+a.skew*u*.77
  p.z=p.Z+u*(.42+a.crack*.93)
  p.y=p.Y-Math.min(max,d)+h*.5*phase
  if(t>0 && !p.deck){
   p.loose=p.deck=true;p.structural=true;p.born=g.t
  }
  if(edge&&!a.sheet&&t>=peel)shed(g,b,a)
  a.roll=clamp(t*.74)*(.042+.006*a.skew)*(1-u)+u*(.016+a.skew*.105)
  a.slab=Math.max(stop,(f+1)*h-d)
  if(d>=max){
    p.y=stop;p.sleep=true
    if(!a.landed){a.landed=g.t;if(a===b.anchor)b.settled=g.t}
  }else if(a===b.anchor&&d>0&&!b.started)b.started=g.t
 }
 if(b.frame.every(a=>a.p.sleep||a.p.loose&&!a.p.deck))b.gone=true
}
// Per-step proximity to individual intact cells and vehicle envelopes. Only
// non-explosive secondary impacts from detached curtain panels count.
export function strikes(g){
 if(g.fault==='noTransfer')return
 for(const q of g.active){
  if(q.kind!=='panel'||q.sleep||q.contact||q.y<.22)continue
  for(let car of [...g.parked,...g.cars]){
   if(car.destroyed||q.y>2.95||Math.abs(q.x-car.x)>2.18||Math.abs(q.z-car.z)>3.3)continue
   car.crushed=true;car.destroyed=g.t
   car.dx=(q.vx||-2)*.57;car.dz=(car.z-q.z)*1.32
   car.x+=car.dx;car.z+=car.dz
   q.contact=true;g.contacts.push({target:'car',tick:g.t,from:q.born,x:q.x,y:q.y,z:q.z})
   break
  }
  if(q.contact||q.y<1)continue
  for(let b of g.city){
   if(b===q.owner||b.fall||q.x*b.side<15.5||q.x*b.side>40.5||Math.abs(q.z-b.z)>20.55||q.y>b.floors*b.h)continue
   let cell=b.parts.find(p=>!p.loose&&Math.abs(q.x-p.x)<2.57&&Math.abs(q.z-p.z)<2.57&&Math.abs(q.y-p.y)<=2)
   if(!cell)continue
   let nz=Math.sign(q.z-b.z)
   q.contact=true;q.bounce={x:-q.vx*.12,z:2.7*nz}
   g.contacts.push({target:'building',id:g.city.indexOf(b),tick:g.t,from:q.born,x:q.x,y:q.y,z:q.z})
   g.fractures.push({x:q.x,y:q.y,z:q.z,nx:0,nz,t:g.t,r:g.rand()})
   Object.assign(cell,{kind:'cladding',dim:[1.58,1.33,.16],loose:true,born:g.t,shape:.81,spin:g.rand()-.5,angle:0,stop:.36,vx:1.9*g.rand()-1,vy:-1,vz:3*nz,z:b.z+nz*20.8})
   g.active.push(cell);break
  }
 }
}
