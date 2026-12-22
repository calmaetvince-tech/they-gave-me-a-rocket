export function civilians(g){
 for(let q of g.people){
 if(q.down&&g.t-q.down<85){q.dir=q.z>g.blast.z?1:-1;q.panic=g.t+195;continue}
 let danger=[...g.cars]
 if(g.blast&&g.t-g.blast.t<180)danger.push(g.blast)
 let best=36
 for(let d of danger){let r=Math.hypot(q.x-d.x,q.z-d.z);if(r<best){q.dir=q.z>d.z?1:-1;best=r;q.panic=g.t+120}}
 q.z+=q.dir*(g.t<q.panic?.12:.022)
 if(Math.abs(q.z)>198)q.dir=-Math.sign(q.z)
 }
}
