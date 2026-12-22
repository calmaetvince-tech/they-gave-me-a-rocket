import * as T from 'three'
export function shot(c,g,mode,film){
 const n=film?(g.shutterTick??g.t):g.t,t=n/60
 const low=(n>=158&&n<314)||(n>=572)
 const wave=mode==='dust'||(mode==='film'&&n>=364&&n<448)
 const fireOffice=mode==='floor'||(mode==='film'&&n>=84&&n<158)
 const street=mode==='intercept'||mode==='wreck'||wave||fireOffice||low&&mode==='film'||['car','fireball','dust','floor'].includes(mode)
 let lens=street?33:22.6
 let focus=new T.Vector3()
 if(mode==='flight'){
  const h=g.air[0]
  if(!h)throw Error('Flight view needs an active helicopter. Use chase.json at tick 770.')
  c.position.set(h.x+13.2,13.55,h.z+11.65)
  focus.set(h.x+1.6,12.76,h.z)
  lens=25.3
 }else if(mode==='intercept'||mode==='wreck'){
  // Tracking vehicle. Braking starts just before impact, then a short push-in.
  const rel=(g.t-253)/60
  const stop=14.38+Math.max(0,-rel)*19.2
  const orbit=T.MathUtils.smoothstep(rel,.1,5.8)
  const lift=T.MathUtils.smoothstep(rel,-.26,.52)*(1-T.MathUtils.smoothstep(rel,.58,1.94))
  c.position.set(-2.27-2.65*orbit-.83*lift,1.04+.39*orbit+.32*lift,-stop+6.78-7.5*orbit)
  focus.set(4,1.18+lift*1.97+.39*orbit,-stop-1.56*orbit)
  lens=33.5
 }else if(mode==='car'||mode==='fireball'){
  const drift=T.MathUtils.smoothstep(t,0,8)
  const kick=T.MathUtils.smoothstep(t,1.12,2.22)
  c.position.set(-1.85+1.6*drift-kick,1.28+.61*drift,-24.4-4.9*drift)
  focus.set(9,1.52+kick*1.04,-31.25-.82*drift)
  lens=mode==='fireball'?33:34
 }else if(wave){
  c.position.set(-6.2,2.32,6.6);focus.set(10,4.53,-26);lens=31
 }else if(fireOffice){
  c.position.set(2.9,12.85,-32.2);focus.set(16.4,14.67,-40.3);lens=35
 }else if(mode==='columns'){
  c.position.set(19.8,1.44,-17);focus.set(24.48,1.79,-24);lens=36
 }else if(mode==='panels'){
  c.position.set(-5.4,11,-13);focus.set(16,13,-30);lens=39
 }else if(mode==='pile'){
  c.position.set(-12,11,-11);focus.set(19,3.8,-34);lens=27
 }else if(street){
  c.position.set(-5.86,n<314?1.79:2.51,n<314?-35.5:-12.85)
  focus.set(19,n<314?5.56:5.48,n<314?-33:-27)
 }else{
  c.position.set(-12,28,47)
  const fall=T.MathUtils.smoothstep(t,5.75,9.52)
  focus.set(31,28-13.6*fall,-35)
 }
 c.near=.32;c.fov=360/Math.PI*Math.atan(20.25/(2*lens))
 c.updateProjectionMatrix();c.lookAt(focus)
 const dist=c.position.distanceTo(focus)
 if(film){
  let age=g.blast?Math.max(0,(n-g.blast.t)/60):10
  let shake=.019*Math.min(1,32/dist)*Math.exp(-age*5)+.004*Math.exp(-Math.abs(t-9.08)*4)
  c.rotateX(.0016*Math.sin(t*2.7)+.00069*Math.sin(t*6.92)+shake*Math.sin(n*2.39))
  c.rotateY(.0025*Math.sin(t*1.72)+.00071*Math.cos(t*7.42)+shake*.62*Math.cos(n*1.73))
  c.rotateZ(.002*Math.cos(t*3.35)+shake*.31*Math.sin(n))
 }
 return {dist,street}
}
