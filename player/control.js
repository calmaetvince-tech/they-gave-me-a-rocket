import {move} from './contact.js'
export function control(g){
 let p=g.p,k=g.keys
 for(let e of g.events.get(g.t)||[]){
 let [,code,a,b]=e
 if(code==='mouse'){p.yaw-=a*.002;p.pitch=Math.max(-1.45,Math.min(1.45,p.pitch-b*.002))}
 else {if(code==='Space'&&a&&!k.Space&&!p.airborne){p.airborne=true;p.vy=6.3;p.bob=-.012}k[code]=a;if(code==='Mouse0'&&a)g.fire=true}
 }
 let u=(k.KeyD||0)-(k.KeyA||0),v=(k.KeyW||0)-(k.KeyS||0),s=(k.ShiftLeft||k.ShiftRight?9:5)/60/Math.max(1,Math.hypot(u,v))
 let x=p.x+s*(u*Math.cos(p.yaw)-v*Math.sin(p.yaw)),z=p.z-s*(v*Math.cos(p.yaw)+u*Math.sin(p.yaw))
 move(g,x,z)
}
