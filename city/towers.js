import {charcoal} from '../destruction/breach16.js'
import {gravel,fractured} from './fracture.js'
import {structureView} from '../destruction/structure-view.js'
import {frontage} from './architecture/retail.js'
import {escapes} from './architecture/tenement.js'
import {plantDeck} from './architecture/roof.js'
import {exchange} from './architecture/exchange.js'
import * as T from 'three'
import {maps,group,box,tube,glow,decal,bake,batch,mat,pbr} from '../cinematic/kit.js'
// Box projected 3D room behind the facade, evaluated in facade space.
function facade(kind,off){
 let m=mat(0xe3d6c6,{map:maps[kind].map,normalMap:maps[kind].normalMap,normalScale:new T.Vector2(.45,.45)})
 m.onBeforeCompile=s=>{
 s.uniforms.pano={value:maps.sky}
 s.vertexShader='varying vec3 wp,wn,cell;varying vec2 tile;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 wp=(instanceMatrix*vec4(position,1.)).xyz;wn=normalize(mat3(instanceMatrix)*normal);cell=instanceMatrix[3].xyz;tile=uv;`)
 s.fragmentShader='uniform sampler2D pano;varying vec3 wp,wn,cell;varying vec2 tile;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(abs(wn.y)<.2){
 vec2 uv=tile;float seed=fract(dot(floor(cell/4.),vec3(.31731,.7361,.4617))*17.13);
 vec2 p=uv*2.-1.;vec2 edge=abs(p);
 float lit=step(.49,seed)*${off?'0.':'1.'};
 float drip=texture2D(map,vec2(uv.x*2.,uv.y*.19)).r;
 outgoingLight*=.76+.32*smoothstep(.0,.32,uv.y)+.11*sin(uv.x*85.);
 if(uv.y<.16)outgoingLight*=.18+min(.92,drip*5.)+.13*cos(uv.x*90.);
 outgoingLight*=.73+.24*seed+.15*drip-.19*smoothstep(.53,.81,edge.x)*drip;
 if(edge.x<.69+seed*.19&&edge.y<.62+.15*fract(seed*7.)){
 vec3 v=normalize(wp-cameraPosition);
 vec3 ray=vec3(dot(v,vec3(wn.z,0.,-wn.x)),v.y,abs(dot(wn,v))+.001);
 vec3 ori=vec3(p/.84,0.);
 vec3 t=(sign(ray)-ori)/(ray+vec3(.00001));
 vec3 wall=ori+ray*min(t.x,min(t.y,t.z));
 vec3 light=mix(vec3(.35,.68,.94),vec3(1.,.51,.19),step(.64,seed));
 float depth=.45+.45*wall.z;
 if(wall.y>.98)depth=.79+.8*step(.82,wall.z);
 if(wall.y<-.93||abs(wall.x)>.98)depth*=.38;
 if(abs(wall.x-.24)<.04||wall.y<-.55||abs(wall.x+.51)<.17&&wall.y<.18)depth*=.32;
 vec2 furn=ori.xy+ray.xy*.36/ray.z;
 if(abs(furn.x)<.61&&abs(furn.y+.42)<.06||abs(furn.x+.15)<.23&&abs(furn.y+.24)<.15)depth*=.075;
 if(abs(furn.x-.58)<.19&&abs(furn.y-.17)<.13)depth=1.1;
 if(p.y>fract(seed*32.)*1.72-.86)depth*=.25+.18*sin(uv.y*127.);
 if(seed>.89&&abs(p.x)>.45)depth*=.38+.16*sin(uv.x*77.);
 vec3 ref=reflect(v,wn);
 vec3 env=texture2D(pano,vec2(atan(ref.z,ref.x)*.159155+.5,asin(ref.y)*.31831+.5)).rgb;
 vec3 room=light*lit*depth*(.13+fract(35.7*seed))*.61+vec3(.005,.014,.025)+min(env,vec3(.62))*.29*(.19+lit*.81);
 if(min(abs(p.x),abs(p.x-.48))<.022||abs(p.y-.38)<.018||edge.y>.66||edge.x>.78)room*=.085;
 outgoingLight=room+outgoingLight*.1;
 }
 if(uv.y<.12||uv.y>.965)outgoingLight*=.32;
 }
 #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>kind+off
 return m
}

export function towersView(s){
 const wall=[facade('cement',false),facade('brick',false),facade('cement',true)].map(m=>batch(s,m,12000))
 const ledge=batch(s,mat(0x697082),12000),grate=batch(s,mat(0x242c32),4000)
 const concrete=batch(s,charcoal(gravel(0xc8c3bb),true),5600,fractured())
 const iron=batch(s,charcoal(mat(0x443f39)),4400),glass=batch(s,glow(0xb0deff),2000,new T.TetrahedronGeometry())
 for(const layer of [wall[0],wall[1],grate,ledge])layer.userData.staticFacade=true
 for(const layer of [concrete,iron,glass,wall[2]])layer.userData.loose=true
 for(const a of [concrete,iron,wall[2]])a.userData.debris=true
 const frame=structureView(s)
 const ex=exchange(s),details=[]
 const styles=['glass','hotel','brick','glass','glass','brick','glass','brick','glass','hotel','brick','glass','glass','brick']
 return (g,c)=>{
 frame(g,c)
 ex.begin(g)
 for(let a of [...wall,ledge,grate,concrete,iron,glass])a.reset()
 g.city.forEach((b,i)=>{
 let dist=Math.hypot(c.position.x-28*b.side,c.position.z-b.z)
 const corporate=styles[i]==='glass',hotel=styles[i]==='hotel'
 if(corporate)ex.update(b,i,g,c,dist)
 else{
 let d=details[i]??={roof:plantDeck(s,b,i,!hotel),store:frontage(s,b,i,hotel),stairs:hotel?null:escapes(s,b,i)}
 d.roof(b,c,g.t);d.store(b,dist);d.stairs?.(b,dist)
 }
 if(dist>242)return
 for(let [index,p] of b.parts.entries()){
 let {x,y,z,X,Y,Z,f}=p,k=Z-b.z
 let front=Math.abs(X)===18,outer=front||Math.abs(X)===38||Math.abs(k)===18||f>=b.floors-1||i%7%3===2&&k< -5||f>=(b.floors*.72-1)&&i%7%3===1
 if(p.erased)continue
 if(p.deck){if(!b.frame[index].sheet)ex.put(p,b,i,index,c,dist);continue}
 if(!p.loose){
 if(corporate){ex.put(p,b,i,index,c,dist);continue}
 if(!outer&&!b.fall)continue
 if(front&&dist<112&&(f===0||hotel&&f===1&&k*b.side>=-12&&k*b.side<4))continue
 wall[hotel?0:1].put(x,y,z,4,4,4)
 if(dist<95&&front&&f){
 let a=15.88*b.side
 ledge.put(a,y-1.42,z,.56,.14,3.52)
 ledge.put(a,y+1.93,z,.35,.17,4)
 for(let dz of [-1.63,1.63])grate.put(a,y,z+dz,.26,2.76,.11)
 if((Z+f*4)%12===2||((f*19+Z*23)%7===0)){
 ledge.put(a-.25*b.side,y-1,z,.82,.76,1.27)
 for(let j=0;j<5;j++)grate.put(a-.68*b.side,y-1.26+j*.12,z,.04,.044,1)
 }
 }
 continue
 }
 let q=p.shape,r=p.angle,l=p.sleep?.52:1
 if(p.rot){let e=new T.Euler().setFromQuaternion(new T.Quaternion().copy(p.rot));let [w,h,d]=p.dim||[.5+q,.26,.88];concrete.put(x,y,z,2*w,2*h,2*d,e.x,e.y,e.z);if(q>.45)iron.put(x,y+.07,z,.047,.07,2*d+.6,e.x,e.y,e.z);continue}
 if(outer&&!p.sleep&&q>.27){
 let side=Math.abs(k)===18
 wall[2].put(x,y,z,side?3.9:.44,3.71,side?.45:3.85,r,q*.22,r*.55)
 }else if(q<.32)concrete.put(x,y,z,.56,(p.sleep?.62:3.93),.65,r,.17,r*.72)
 else concrete.put(x,y,z,2.5+q*1.5,.29+q*.4,3.9,r,.22*q,r*.6)
 if(!p.sleep){
 concrete.put(x,y-1.5*l,z,3.94,.27,3.94,r,0,r*.5)
 if(q>.37)iron.put(x+.55,y,z,.067,5.35,.067,r+.34,0,r*.45)
 if(outer&&q>.35)glass.put(x-b.side*2,y+q,z,q*.25,.09,.13,r+g.t*.18,q*4,0)
 }
 }
 })
 }
}
