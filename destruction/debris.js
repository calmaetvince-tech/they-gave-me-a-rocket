import {mark} from './scar15.js'
import {assembly,strikes} from './structure.js'
import {heat} from '../wanted/heat.js'
// Separate impact fragments and buckling structure. A floor's swept drop is
// bounded by the current compression front, so intact floors don't cross.
function wake(g,p,b,blast){
 if(g.active.length>=1500){let a=g.active.shift();a.y=.64;a.sleep=true}
 let rand=g.rand
 p.loose=true;p.born=g.t;p.spin=rand()-.5;p.angle=0
 p.shape=rand();p.side=b.side
 p.vx=blast? -b.side*(4+rand()*9):(rand()-.5)*2-b.side*1.1
 p.vz=blast?(p.z-blast.z)*.7+rand()*6-3:(rand()-.5)*3
 p.vy=blast?-rand()*3:0
 p.stop=.25+rand()*.65+(!blast?p.f*.112:0)
 p.structural=!blast
 g.active.push(p)
}
export function impact(g,b,r){
 mark(b,r,g.t)
 b.first??=g.t
 let count=0
 for(let p of b.parts){
 let d=Math.hypot(p.x-r.x,p.y-r.y,p.z-r.z)
 if(!p.loose&&d<13){wake(g,p,b,r);count++}
 }
 if(count&&(!g.report||g.report<g.t))g.report=g.t+60
 if(r.y<10&&++b.hit>=3&&!b.fall&&!g.disable){
 b.fall=g.t;b.damage=r;heat(g,Math.min(5,2+ ++g.falls))
 }
}
export function physics(g){
 for(let b of g.city)if(b.fall&&!b.gone){
 if(b.h===3.5){assembly(g,b);continue}
 const age=g.t-b.fall
 if(age%6===0){
 let f=b.floors-1-age/6
 for(let p of b.parts)if(p.f===f&&!p.loose)wake(g,p,b,null)
 if(!f)b.gone=true
 }
 }
 for(let p of g.active){
 if(p.body||p.deck||g.rigid&&p.kind)continue
 let t=(g.t-p.born)/60
 p.x+=p.vx/60;p.z+=p.vz/60
 p.vy-=9.81/60
 p.y+=p.vy/60
 if(p.structural){
 let inward=(40-Math.abs(p.X))/24
 p.y=Math.max(p.y,p.Y-(1.4+inward)*t-4*t*t)
 p.angle=(p.spin*.16+p.side*.05)*t
 }else p.angle+=p.spin*.05
 if(p.y<=p.stop){p.y=p.stop;p.sleep=true}
 }
 strikes(g)
 g.rigid?.tick(g)
 if(g.fault==="erase")for(let p of [...g.city[0].parts,...g.extra])if(p.sleep)p.erased=true
 g.active=g.active.filter(p=>!p.sleep)
}
