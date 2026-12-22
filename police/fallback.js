import * as T from 'three'
import {group,bake,tube,box,oval,shape,mat,pbr,glow,decal,maps,rng} from '../cinematic/kit.js'
export function car(parent,i){
 let police=i<5,arm=i===3||i===4
 let root=group(parent),shell=group(root),fine=group(shell),glass=group(shell),cheap=group(root),R=rng(i*100)
 let base=police?0x101b2c:[0x80252a,0x354854,0x9d8b63,0x286174,0x505054][i-5]
 let paint=pbr(base,{roughness:.13,metalness:.37}),white=police&&!arm?pbr(0xc9d1cf):paint
 let trim=pbr(0x121921),alloy=pbr(0x8995ab,{metalness:.75}),rubber=mat(0x101218)
 let lens=glow(police?0xe0f6ff:0x66767d),red=glow(0xfe1b0c),navy=glow(0x115eff)
 let h=arm?.45:0
 box(cheap,base,0,.68,0,2,.8+h,4.7);box(cheap,0x324359,0,1.3+h,-.15,1.7,.58,2.4)
 box(cheap,lens,0,.78,2.38,1.88,.12,.02)
 let bumper=box(root,paint,0,.71,0,2.04,.78+h,4.99,.16)
 box(shell,white,0,.86+h,0,2.066,.51,2.66,.08)
 let window=mat(0x328ea9,{transparent:true,opacity:.36,shininess:80,specular:0xaccdff})
 box(shell,paint,0,1.704+h,-.16,1.79,.11,1.94,.054)
 for(let side of [-1,1]){
 let z=side===1?1.09:-1.41
 box(glass,window,0,1.39+h,z,1.78,.036,.86).rotation.x=.776*side
 for(let x of [-.87,.87])box(shell,trim,x,1.39+h,z,.072,.076,.93).rotation.x=.776*side
 box(glass,window,.92*side,1.39+h,-.14,.022,.57,2.04).rotation.z=side*.16
 box(shell,trim,.928*side,1.39+h,-.12,.074,.63,.084).rotation.z=side*.16
 box(shell,trim,.96*side,1.109+h,-.13,.14,.054,2.7)
 box(fine,alloy,side*1.065,1.2+h,.923,.31,.149,.22,.047)
 box(fine,trim,side*1.226,1.2+h,.923,.023,.11,.18)
 for(let t of [-1,1]){
 box(fine,alloy,side*1.038,1+h,t*.56-.37,.047,.046,.2,.012)
 box(fine,trim,side*1.034,.766+h,t*.69-.66,.012,.62,.016)
 box(fine,0x253040,side*.44,1.16+h,t*.52-.31,.58,.54,.27,.11)
 box(fine,rubber,side*.44,1.48+h,t*.52-.31,.34,.23,.22,.07)
 let wheel=group(shell,side*1.018,.402,t*1.61)
 tube(wheel,rubber,0,0,0,.4,.238,'x',22)
 tube(wheel,alloy,.12*side,0,0,.276,.025,'x',18)
 tube(wheel,trim,.137*side,0,0,.251,.04,'x',18)
 for(let k=0;k<8;k++)box(fine,alloy,side*1.182,.402,t*1.61,.029,.47,.035).rotation.x=k*.3927
 tube(wheel,alloy,.161*side,0,0,.101,.031,'x',12)
 }
 box(shell,lens,.748*side,.834+h,2.49,.43,.143,.05,.024)
 for(let j=0;j<2;j++)tube(fine,lens,side*(.66+j*.17),.84+h,2.525,.067,.054,'z',14)
 box(shell,red,side*.73,.85+h,-2.49,.44,.17,.055)
 if(police){
 let mark=box(fine,decal('N H P D',arm?'#101b2c':'#b9c9cd',arm?'#eeeeee':'#0a1d36'),1.052*side,.8+h,.34,1.06,.27,.014);mark.rotation.y=side*1.571
 box(fine,0x224278,side*1.043,.567+h,0,.022,.082,2.8)
 }
 }
 box(fine,rubber,0,.78+h,2.5,1.05,.34,.041)
 for(let i=0;i<6;i++)box(fine,alloy,0,.65+h+i*.049,2.53,1.02,.014,.026)
 box(fine,decal('NH  7412','#f9ddb4','#18171c'),0,.454,2.5,.51,.133,.044)
 box(fine,trim,0,1.12+h,.68,1.79,.13,.39)
 if(police){
 box(shell,trim,0,1.82+h,0,1.55,.106,.31)
 for(let j=-5;j<=5;j++)box(shell,j>0?red:navy,j*.13,1.93+h,0,.117,.15,.289,.027)
 box(fine,trim,0,.654,2.623,1.17,.102,.114)
 for(let x of [-.51,.51])box(fine,trim,x,.65,2.62,.092,.84,.13)
 tube(shell,trim,.59,2.04+h,-.58,.009,.61)
 }
 if(arm){
 box(shell,paint,0,1.69,-1.64,2,1.54,1.65,.08)
 for(let k=0;k<6;k++)box(shell,trim,0,1.7+k*.079,1.21,.99,.041,.09)
 }
 for(let k=0;k<65;k++)oval(fine,alloy,R()*1.7-.85,1.106+h,1.53+R()*.7,.009,.004,.014)
 bake(glass);bake(shell);bake(fine)
 return (q,g,c)=>{
 root.visible=!!q;if(!q)return
 let age=g.t-q.destroyed
 root.position.set(q.x,q.body?q.y:0,q.z)
 root.rotation.set(0,i%2?Math.PI:0,0)
 // The mesh origin lies on the road. Rapier rotates around the centre of
 // the car, so the fire and the body must use the same local-to-world pivot.
 if(q.rot){root.quaternion.copy(q.rot);root.translateY(-.7)}
 let d=root.position.distanceTo(c.position)
 root.visible=d<170;shell.visible=d<63;cheap.visible=!shell.visible;fine.visible=d<35
 glass.visible=!q.destroyed
 bumper.visible=shell.visible;bumper.rotation.x=q.destroyed?.22:0;bumper.scale.y=q.destroyed?.69:1
 shell.scale.y=q.crushed?.43:1; cheap.scale.y=q.crushed?.55:1; shell.rotation.z=q.destroyed?.12:0
 if(q.destroyed&&!q.body){let f=Math.min(age/52,1);root.position.x-=q.dx*(1-f);root.position.z-=q.dz*(1-f);root.position.y=7*f*(1-f);root.rotation.z=f*2.9}
 if(police){let redOn=(Math.floor(g.t/8)+i)%2
 red.color.set(redOn?0xff2206:0x451014);navy.color.set(redOn?0x111838:0x006aff)}
 }
}
export function helicopter(s){
 const a=group(s),body=mat(0x273342),pane=pbr(0x193d53),white=glow(0xfffce9)
 oval(a,body,0,0,0,1.76,1.48,3.8)
 oval(a,pane,0,.25,1.21,1.73,1.24,2.72)
 tube(a,body,0,.38,-4.76,.94,6.7,'z',14,.22)
 box(a,body,0,1.27,-7.95,.22,2.92,1).rotation.x=-.26
 for(let x of [-1,1]){
 tube(a,body,x*1.42,-1.76,0,.085,5,'z')
 for(let z of [-1,1])tube(a,body,x*1.23,-1.18,z,.09,1.18)
 oval(a,glow(x<0?0xff2211:0x14ffaa),x*1.73,0,0,.09,.08,.08)
 }
 tube(a,body,0,1.6,0,.14,1.3)
 oval(a,white,0,-1.23,1.7,.43,.29,.5)
 bake(a);let rotor=group(a,0,2.11,0)
 for(let k=0;k<2;k++)box(rotor,0x263346,0,0,0,15,.058,.34).rotation.y=k*Math.PI/2
 let l=new T.SpotLight(0xc3ebff,0,82,.16,.68);s.add(l,l.target)
 let cone=shape(s,new T.ConeGeometry(1,1,36,1,true),new T.MeshBasicMaterial({color:0x9fd6ff,transparent:true,opacity:.11,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,0,0)
 return (h,g)=>{
 a.visible=cone.visible=!!h;l.intensity=h?8500:0;if(!h)return
 a.position.set(h.x,h.y,h.z);a.rotation.y=g.t*.16/60-1.6+.97;rotor.rotation.y=g.t*.52
 l.position.copy(a.position);l.position.y-=1.5
 l.target.position.set(g.p.x-4+Math.sin(g.t*.045)*3,0,g.p.z-10)
 let v=l.position.clone().sub(l.target.position),d=v.length()
 cone.position.copy(l.position).lerp(l.target.position,.5);cone.scale.set(d*.129,d,d*.129)
 cone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 }
}
