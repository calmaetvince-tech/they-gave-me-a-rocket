import {posed} from './posed.js'
import * as T from 'three'
import {group,box,tube,oval,pbr,bake,maps,glow} from '../cinematic/kit.js'
export function shoulder(camera,scopeLens){
 const root=group(camera),metal=pbr(0x465138,{roughness:.83,metalness:.18,normalMap:maps.metal.normalMap}),rim=pbr(0x222828,{roughness:.73}),edge=pbr(0x767971,{roughness:.74}),leather=pbr(0x372f29,{roughness:.86,metalness:0}),pad=pbr(0x171a1c,{roughness:.81,metalness:0}),cloth=pbr(0x384033,{roughness:.94,metalness:0,normalMap:maps.metal.normalMap})
 const body=group(root)
 tube(root,metal,0,0,0,.05,.30,'z',64).name='barrel'
 for(const z of [-.149,-.116,-.053,.024,.094,.145]){
 tube(body,rim,0,0,z,.053,.011,'z',48)
 tube(body,edge,0,0,z-.005,.0533,.001,'z',48)
 for(let i=0;i<8;i++)oval(body,edge,.053*Math.cos(i*.785),.053*Math.sin(i*.785),z,.002,.002,.002)
 }
 box(body,rim,-.047,.024,-.065,.03,.014,.032)
 tube(body,rim,-.063,.033,-.067,.014,.052,'z',28)
 tube(body,scopeLens,-.063,.033,-.04,.011,.002,'z',28)
 box(body,rim,0,.055,-.139,.004,.018,.006)
 box(root,rim,0,-.091,-.046,.034,.098,.042,.005).name='grip'
 box(body,edge,0,-.066,-.078,.005,.023,.005).rotation.x=.32
 for(let i=0;i<11;i++)tube(body,pad,0,0,.032+i*.005,.051,.003,"z",48)
 for(let i=0;i<12;i++)tube(body,edge,-.063,.033,-.079+i*.002,.0145,.0006,"z",24)
 const rocket=group(root,0,0,-.15)
 tube(rocket,rim,0,0,-.04,.029,.10,'z',36)
 tube(rocket,metal,0,0,-.115,.063,.071,'z',48,.028)
 tube(rocket,metal,0,0,-.21,.009,.12,'z',48,.063)
 tube(rocket,edge,0,0,-.151,.064,.005,'z',48)
 tube(rocket,rim,0,0,-.28,.009,.024,'z')
 bake(rocket);bake(body)
 const flash=oval(root,glow(0xffdb82),0,0,-.238,.056,.056,.082)
 const pair=posed(),hands=[]
 for(const side of [-1,1]){
 const h=group(root);h.name=side<0?'left':'right'
 const [glove,sleeve]=pair[side<0?0:1]
 h.add(glove);root.add(sleeve)
 hands.push({h,sleeve,side})
 }
 function update(g){
 const t=Math.max(0,g.ready-g.t),kick=Math.max(0,(t-77)/13),reload=Math.sin(Math.PI*t/90)
 const rise=g.sequence?.spec.raiseFrames?1-T.MathUtils.smoothstep(g.sequence.frame,0,g.sequence.spec.raiseFrames):0
 root.position.set(.181+.002*Math.sin(g.t*.034),-.020-.07*rise+.002*Math.cos(g.t*.044),-.213+.008*kick)
 root.position.y+=g.p?.bob||0
 root.rotation.set(.14+.068*kick-.03*reload,.35+.006*Math.sin(g.t*.04),-.035+.08*reload)
 if(!g.sequence&&g.p){root.position.z-=.118;root.position.y-=.064}
 const close=g.p?.close||0;root.position.y-=.036*close;root.rotation.x-=.15*close
 flash.visible=kick>.6
 const lift=T.MathUtils.smoothstep(t,36,60)
 rocket.visible=t<65
 rocket.position.set(-lift*.064,-lift*.12,-.15-lift*.086)
 for(const {h,sleeve,side} of hands){
 if(side<0){
 const reach=T.MathUtils.smoothstep(t,16,45)*(1-T.MathUtils.smoothstep(t,57,84))
 h.position.set(-.032,-.056,-.109).lerp(rocket.position.clone().add(new T.Vector3(-.013,-.038,-.012)),reach)
 }else h.position.set(.022,-.091,-.045)
 sleeve.position.copy(h.position)
 }
 }
 return {root,update}
}
