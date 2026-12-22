import {hit} from '../player/health.js'
import {inside} from '../city/map.js'
function visible(g,c){
 let n=Math.ceil(Math.hypot(g.p.x-c.x,g.p.z-c.z))
 for(let i=1;i<n;i+=2)if(g.city.some(b=>inside(b,c.x+(g.p.x-c.x)*i/n,c.z+(g.p.z-c.z)*i/n)&&b.floors*b.h>(c.y||2)*(1-i/n)))return false
 return true
}
export function patrol(g){
 let p=g.p,n=[0,1,3,3,3,5][g.level]
 g.blocks=g.level>=3?(g.blocks?.length?g.blocks:[-1,1].map(k=>({x:k*5,z:k*12,heading:Math.PI*.48}))):[]
 g.seen=false
 while(g.cars.length<n){let i=g.cars.length;g.cars.push({x:[4,-4,8,-8,0][i],z:[-95,110,-145,160,-175][i],arm:i>=3})}
 g.cars.length=n
 g.cars.forEach((c,i)=>{
 if(c.destroyed)return
 let dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)
 if(i===4&&!c.bump){
  const rubble=[...g.city[0].parts,...g.extra].find(p=>p.sleep&&p.y>.31&&p.y<1.6&&Math.abs(p.x-c.x)<1.17&&p.z>=c.z&&p.z<c.z+2.42)
  if(rubble)c.bump=g.t
 }
 if(c.bump){
  const dt=(g.t-c.bump)/60
  c.y=.7+.49*Math.abs(Math.sin(dt*6.6))*Math.exp(-dt*2.1)
  c.pitch=.31*Math.sin(dt*7.6)*Math.exp(-dt*1.7)
  c.z+=.13*Math.exp(-dt*5)
 }else if(!c.station&&d>13+i*2){
 let cross=Math.abs(p.x)>15&&Math.abs(p.z)<14
 let tx=cross&&Math.abs(c.z)<10?p.x:Math.abs(c.x)>11?0:[4,-4,8,-8,0][i],tz=cross?0:p.z
 let f=Math.min(1,.32/Math.max(.01,Math.hypot(tx-c.x,tz-c.z)))
 c.x+=(tx-c.x)*f;c.z+=(tz-c.z)*f
 }
 if(d<26)c.exit=Math.min(1,(c.exit||0)+.022)
 if(d<65&&visible(g,c)){
 g.seen=true
 
 }
 })
 shoot(g)
 g.air=Array.from({length:Math.max(0,g.level-3)},(_,i)=>{
 const old=g.air[i];if(old?.down&&g.t-old.down<600)return old
 let a=g.t*.16/60-1.6+i*Math.PI
 let h={x:p.x+24*Math.sin(a),z:p.z-24*Math.cos(a),y:15+i*6}
 if(visible(g,h))g.seen=true
 return h
 })
}

export function units(g){
 const squad=[]
 function add(x,z,id,cover){
  const long=g.level>=3&&id%3===0,los=visible(g,{x,z})
  const aim=Math.atan2(g.p.x-x,g.p.z-z)
  squad.push({x,z,id,long,los,aim,role:cover||!los?2:1})
 }
 function flee(c,id,k){
  if(!c?.destroyed)return false
  const age=g.t-c.destroyed
  if(age<210&&c.escape)squad.push({x:c.escape.x+k*(1+age*.04),z:c.escape.z+k*age*.08,id,long:false,los:false,aim:Math.atan2(k,2*k),role:0})
  return true
 }
 g.cars.forEach((p,i)=>{
  if(flee(p,i,i%2?1:-1))return
  if(p.exit>.34&&!p.destroyed)add(p.x+(i%2?1:-1)*(.84+p.exit*.9),p.z-.51,i,i%2)
 })
 if(g.level>=3)for(let k of [-1,1]){
  if(flee(g.blocks?.[(k+1)/2],10+k,k)){flee(g.blocks[(k+1)/2],15+k,-k);flee(g.blocks[(k+1)/2],18+k,k);continue}
  add(k*3.59,k*13.39,10+k,(g.t+107-330%107+13*(1+k))%107>12&&(g.t+107-330%107+13*(1+k))%107<88);add(k*2.08,k*12.98,15+k,false);add(k*7.7,k*12.69,18+k,true)
 }
 return squad
}
function shoot(g){
 g.traces=(g.traces||[]).filter(s=>g.t-s.t<12)
 for(let p of units(g)){
  const d=Math.hypot(p.x-g.p.x,p.z-g.p.z)
  if(!p.los||d>42||(g.t-330+13*(p.id-9))%(p.long?107:76))continue
  const side=Math.sin(g.t+13*p.id)
  g.traces.push({...p,t:g.t,to:[g.p.x+side*1.83,.07,g.p.z-1.6]})
  if(Math.abs(side)<.78)hit(g,p.long)
 }
}
