import {ground} from '../destruction/ground.js'
import {inside} from '../city/map.js'
import {heat} from '../wanted/heat.js'
import {impact} from '../destruction/debris.js'
export function weapons(g){
 for(const h of g.air||[])if(h.down&&!h.landed){
  const u=Math.min(1,(g.t-h.down)/135)
  h.spin=u*11;h.x=h.from*(1-u)+Math.sign(h.from)*6*u
  h.y=h.alt-(h.alt-1.6)*u*u
  if(u===1){
   h.landed=g.t
   g.blast={x:h.x,y:0,z:h.z,t:g.t,ground:true}
   ground(g,g.blast)
  }
 }
 let p=g.p
 if(g.fire&&g.t>=g.ready){
 let c=Math.cos(p.pitch)
 g.rockets.push({x:p.x,y:1.75+(p.lift||0),z:p.z,u:-Math.sin(p.yaw)*c,v:Math.sin(p.pitch),w:-Math.cos(p.yaw)*c})
 const {x,z,u,v,w}=g.rockets.at(-1)
 for(let i=0;i<36;i++){
  const d=.32+i*.09
  g.smoke.push({x:x-.45*w-u*d,y:1.55-v*d+i*.009,z:z+.45*u-w*d,t:g.t,back:true})
 }
 g.ready=g.t+90;heat(g,1)
 }
 g.fire=false
 g.rockets=g.rockets.filter(r=>{
 r.x+=r.u*1.6;r.y+=r.v*1.6;r.z+=r.w*1.6
 g.smoke.push({...r,t:g.t})
 for(const h of g.air||[]){
  if(h.down)continue
  const x=h.x-r.x,y=h.y-r.y,z=h.z-r.z
  const t=Math.max(-1.6,Math.min(0,x*r.u+y*r.v+z*r.w))
  if(Math.hypot(x-t*r.u,y-t*r.v,z-t*r.w)<2.3){
   Object.assign(h,{down:g.t,from:h.x,alt:h.y,spin:0})
   heat(g,5);g.blast={...r,t:g.t};return false
  }
 }
 let b=g.city.find(b=>inside(b,r.x,r.z)&&r.y<=b.h*b.floors)
 let car=[...g.cars,...(g.blocks||[])].some(c=>!c.destroyed&&sweep(c,r))||(g.parked||[]).some(c=>!c.destroyed&&Math.abs(c.x-r.x)<1.02&&Math.abs(c.z-r.z)<2.35&&r.y<1.6)
 const floor=Math.abs(r.x)>11&&Math.abs(r.z)>14?.16:0
 if(car||b||r.y<=floor){
 if(!car&&!b){r.ground=true;r.y=floor;ground(g,r)}
 g.blast={...r,t:g.t};if(b)impact(g,b,r)
 return false
 }
 return Math.hypot(r.x,r.y,r.z)<350
 })
 g.smoke=g.smoke.filter(s=>g.t-s.t<38)
}

function sweep(c,r){
 const a=c.heading||0,u=Math.cos(a),v=Math.sin(a),x=r.x-c.x,z=r.z-c.z
 let lo=-1.6,hi=0
 for(const [p,d,w] of [[u*x-v*z,u*r.u-v*r.w,c.arm?1.32:1.08],[v*x+u*z,v*r.u+u*r.w,c.arm?3:2.5],[r.y-(c.arm?1.25:.81),r.v,c.arm?1.33:.89]]){
  if(Math.abs(d)<1e-8){if(Math.abs(p)>w)return false;continue}
  const a=(-w-p)/d,b=(w-p)/d
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
 }
 return lo<=hi
}
