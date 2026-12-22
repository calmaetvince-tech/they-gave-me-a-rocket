import {batch,mat} from '../cinematic/kit.js'
import {CapsuleGeometry} from 'three'
export function humans(s){
 let geo=new CapsuleGeometry(.33,.45,2,6)
 const groups=[0x141b27,0x3e4955,0x7d5140,0x876457,0x132544].map(m=>batch(s,mat(m),400,geo))
 return (g,c)=>{
 groups.forEach(a=>a.reset())
 function human(x,z,i,run){
 let d=Math.hypot(c.position.x-x,c.position.z-z)
 if(d>105)return
 if(d>47)return groups[i].put(x,1,z,.69,1.56,.76)
 let y=Math.abs(x)>11?.16:0,swing=run?.68:.27,w=swing*Math.sin(g.t*(run?.27:.14)+i)
 groups[i].put(x,1.16+y,z,.79,.69,.59,run?.19:0)
 groups[3].put(x,1.69+y,z,.46,.31,.48)
 groups[0].put(x,1.8+y,z,.49,.18,.49)
 for(let k of [-1,1]){
 groups[0].put(x+.122*k,.49+y,z+.24*w*k,.31,.77,.34,w*k)
 groups[i].put(x+.28*k,1.1+y,z-.22*w*k,.24,.63,.27,-k*w)
 }
 }
 g.people.forEach((q,i)=>human(q.x,q.z,i%3,g.t<q.panic))
 g.cars.forEach((q,i)=>{if(q.exit&&!q.destroyed)human(q.x+(i%2?1:-1)*q.exit*2.7,q.z,4,false)})
 }
}
