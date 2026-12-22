export function furniture(){
 const out=[]
 for(const side of [-1,1])for(let z=-174;z<190;z+=48){
  for(const [item,offset,height] of [['bin',0,.56],['cone',2,.35],['sign',5,1.08],['bench',-4,.47]]){
   const x=side*({cone:9.9,bin:12,sign:11.5,bench:13.6}[item])
   out.push({item,x,z:z+offset,y:height+(item==='cone'?0:.16),height})
  }
 }
 return out
}
export function ground(g,r){
 if(g.fault==='noWave')return
 function launch(o,ang,v,up,dim){
  if(g.active.length>=1500)return
  Object.assign(o,{born:g.t,vx:Math.cos(ang)*v,vz:Math.sin(ang)*v,vy:up,spin:g.rand()*6+2,
   dim,stop:dim[1]+.01,angle:0,shape:.2})
  g.active.push(o)
 }
 for(let i=0;i<58;i++){
  const a=g.rand()*6.283,d=g.rand()*1.7,w=.07+g.rand()*.23
  const p={x:r.x+Math.cos(a)*d,y:r.y+.31+g.rand()*.43,z:r.z+Math.sin(a)*d}
  launch(p,a,2+g.rand()*10,3+g.rand()*9,[w,.06,w*.67])
  g.paving.push(p)
 }
 for(let o of g.props){
  const d=Math.hypot(o.x-r.x,o.z-r.z)
  if(d<15&&!o.born)launch(o,Math.atan2(o.z-r.z,o.x-r.x),16-d*.67,10-d*.39,[.3,o.height,.32])
 }
 for(let q of g.people)if(Math.hypot(q.x-r.x,q.z-r.z)<14)q.down=g.t
 for(let b of g.city)if(Math.abs(r.x-16*b.side)<13&&Math.abs(r.z-b.z)<23){
  // The blast can shear the nearest glazing, without counting as a structural hit.
  for(let p of b.parts)if(!p.loose&&Math.abs(p.X)===18&&Math.hypot(p.X-r.x,p.Z-r.z,p.Y)<14){
   p.broken=g.t
  }
 }
}
