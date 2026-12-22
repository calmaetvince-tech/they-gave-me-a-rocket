export const parked=[[9,-31],[-9,-54],[9,-49],[-9,39],[9,74],[-9,-23],[9,27],[-9,66],[9,-88],[-9,-98],[9,118],[-9,134]]
export function traffic(g){
 g.parked??=parked.map(([x,z])=>({x,z}))
 for(let c of [...g.cars,...(g.blocks||[]),...g.parked]){
 if(c.destroyed)continue
 let b=g.blast
 if(b&&g.t===b.t&&!(b.ground&&g.fault==="noWave")&&Math.hypot(c.x-b.x,c.z-b.z,b.y)<12){
 c.escape={x:c.x,z:c.z};c.destroyed=g.t;c.dx=(c.x-b.x)*.55;c.dz=(c.z-b.z)*.55
 if(b.ground){
 const d=Math.hypot(c.x-b.x,c.z-b.z),a=Math.atan2(c.z-b.z,c.x-b.x)
 c.power=1-d/12;c.dx=Math.cos(a)*8*c.power;c.dz=Math.sin(a)*8*c.power
 }
 c.x+=c.dx;c.z+=c.dz
 }
 }
}
