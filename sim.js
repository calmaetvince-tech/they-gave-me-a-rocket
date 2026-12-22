import {recover} from './player/health.js'
import {furniture} from './destruction/ground.js'
import {bodies} from './destruction/rigid.js'
import {traffic,parked} from './destruction/traffic.js'
import {towers} from './city/map.js'
import {control} from './player/control.js'
import {weapons} from './weapons/rocket.js'
import {physics} from './destruction/debris.js'
import {patrol} from './police/pursuit.js'
import {civilians} from './crowd/walk.js'
import {update} from './wanted/heat.js'
export function start({stage,seed=1899,particleSeed=4283,inputs=[],disable=false,fault=""}={}){
 let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let g={particleSeed,paving:[],props:furniture(),impacts:[],parked:parked.map(([x,z])=>({x,z})),rigid:bodies(fault),fault,extra:[],contacts:[],fractures:[],rand,disable,events:new Map(),city:towers(),active:[],p:{x:0,z:14,yaw:-Math.atan(1/3),pitch:.065},hp:100,keys:{},cars:[],rockets:[],smoke:[],air:[],level:0,t:0,falls:0,ready:0,hidden:0}
 g.add=e=>{if(!g.events.has(e[0]))g.events.set(e[0],[]);g.events.get(e[0]).push(e)}
 inputs.forEach(g.add)
 g.people=Array.from({length:64},(_,i)=>({x:(i%2?1:-1)*(12+rand()*3),z:rand()*390-195,dir:rand()<.5?1:-1}))
 if(stage){
  Object.assign(g.p,stage.player);g.level=stage.level||0
  if(stage.patrol)g.cars=stage.patrol.map(([x,z])=>({x,z,station:true}))
  stage.crowd?.forEach(([x,z],i)=>Object.assign(g.people[i],{x,z,dir:-1,panic:600}))
 }
 g.safe={...g.p};return g
}
export function step(g){
 if(g.hp<=0){
  if(++g.t-g.caught>=150){
   Object.assign(g.p,g.safe)
   g.hp=100;g.level=0;g.cars=[];g.air=[];g.keys={};g.traces=[]
   g.caught=g.lastHit=undefined
  }
  return
 }
 g.t++;control(g);weapons(g);traffic(g);physics(g);patrol(g);update(g);civilians(g);recover(g)
 if(g.blast?.t===g.t){
  g.impacts.push({...g.blast})
  if(g.impacts.length>96)g.impacts.shift()
  // Keep hot fragments and the latest pavement beds. The structural ruins
  // are independent, and are never recycled by the pavement pool.
  let retire=g.paving.length-1300
  if(retire>0)g.paving=g.paving.filter(p=>!(p.sleep&&retire-->0))
 }
 for(let c of [...g.cars,...(g.blocks||[]),...g.parked])if(c.destroyed===g.t)c.ignition={x:c.x,z:c.z}
}
