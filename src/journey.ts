import {shaft} from './motes'
import * as T from 'three'
import {grove as nursery} from './botanical'
import {garden} from './garden'
import {gallery,stations,stride} from './gallery'
import {rivers} from './rivers'
import {portal,civic,stoneFloor} from './palace'
import {oasis} from './landscapes'
import {bazaar} from './baghdad'
import {council} from './council'
import {terraces} from './recognition'
import cues from './cues.json'

export const end=cues.length-1
const [court,hall,water]=['garden','gallery','rivers'].map(r=>cues.findIndex(c=>c.room===r))
export const rooms=['gateway','civic','bazaar','oasis','council','terrace']
export const stops=rooms.map(r=>cues.findIndex(c=>c.room===r))
export const keys=[0,1,2,court,hall,water,end,cues.findIndex(c=>c.id==='preparations'),stops[0]]
// Give the last move a brief exit, then leave time for the overhead shot and casting.
export function stageTime(t:number){
 if(t<=end-1)return t
 const q=t-end+1
 return end-1+(q<.24?.5*q/.24:.5+.5*(q-.24)/.76)
}
export const threshold=(t:number)=>[court,hall,water,...stops,end].some(i=>Math.abs(t-i+.5)<.5)?
 T.MathUtils.smootherstep(Math.abs(t%1-.5),t>end-1?.008:.025,t>end-1?.105:.33)*-1+1:0
const path=(t:number)=>Math.floor(t)+T.MathUtils.smootherstep(t%1,0,1)
export async function journey(scene:T.Scene,camera:T.PerspectiveCamera,stone:T.Texture){
 const plant=await nursery(stone)
 await document.fonts.load('500 232px "Markazi Text"','القيادة الإدارية')
 const grove=garden(stone,plant),archive=await gallery(stone),relief=rivers(stone)
 const gate=portal(stone),work=civic(stone),market=bazaar(stone),palm=oasis(stone,plant),bench=council(stone),rank=terraces(stone)
 const sets=[gate,work.root,market.root,palm.root,bench.root,rank.root],floor=stoneFloor(stone)
 const sun=shaft(work.root,-2.23,.8,-.25,71)
 const north=shaft(archive.root,0,1.76,.37,72,true)
 const motes=[sun,north,shaft(gate,-6.37,1.08,-.32,73),shaft(gate,6.37,1.08,.32,74,true),
   shaft(bench.root,-2.33,-.31,-.36,75),shaft(rank.root,-5.16,1.1,-.39,76),shaft(rank.root,5.16,1.1,.39,77,true)]
 scene.add(grove,archive.root,relief.root,...sets,floor.plane)
 return (t:number,aspect:number,passage?:{door:number,progress:number})=>{
   if(camera.view?.enabled)camera.clearViewOffset()
   const n=Math.round(t),portrait=aspect<1.1
   grove.visible=n>=court&&n<hall
   archive.root.visible=n>=hall&&n<water
   relief.root.visible=n>=water&&n<stops[0]
   for(const a of motes)a.phase.value=passage?stops[0]+passage.progress*2:t
   const room=cues[n].room,idx=rooms.indexOf(room||'')
   sets.forEach((g,j)=>g.visible=j===idx)
   floor.plane.visible=idx>=0&&idx!==2
   floor.pool.value=idx===3?1:0
   if(n<court||n>=end)return false
   if(idx>=0){
     const a=cues[Math.floor(t)],b=cues[Math.ceil(t)],u=T.MathUtils.smootherstep(t%1,0,1)
     let i=cues[n].station!,d=cues[n].detail!
     if(a.room===b.room){
       i=T.MathUtils.lerp(a.station!,b.station!,u)
       d=T.MathUtils.lerp(a.detail!,b.detail!,u)
     }
     if(idx===0){
       const p=passage?.progress||0,door=passage?.door||0
       const pan=T.MathUtils.smootherstep(p,.015,.47),push=T.MathUtils.smootherstep(p,.06,.8)
       const target=door===4?0:(2-door)*4.6
       const x=target*pan,y=2.51+.39*push
       const z=15-(door===4?-5:20.85)*push-Math.min(0,t-n)*7
       camera.position.set(x,y,z)
       camera.lookAt(x+target*(T.MathUtils.smootherstep(p,0,.38)-pan)*.69,y+.84*(1-pan),z-10)
       camera.fov=2*Math.atan(Math.tan(.297)*Math.max(1,1.74/aspect))*180/Math.PI
     }
     if(idx===1){sun.root.position.z=.8-i*4.24;work.set(i,d,aspect,camera)}
     if(idx===2)market.set(i,d,aspect,camera)
     if(idx===3){
       palm.set(i,camera)
       if(portrait){
         camera.position.z+=5
         camera.lookAt(0,2.68,camera.position.z-10)
         camera.fov=Math.max(47,2*Math.atan(.341/aspect)*180/Math.PI)
       }
     }
     // Council exhibits ease independently as they enter and leave the dais.
     if(idx===4)bench.set(T.MathUtils.clamp(t-stops[4],0,stops[5]-stops[4]-1),camera,aspect)
     if(idx===5){
       rank.set(i,camera)
       if(portrait){
         camera.fov=Math.max(44,2*Math.atan(.367/aspect)*180/Math.PI)
         camera.setViewOffset(aspect,1,0,-.063,aspect,1)
       }
     }
   }else if(grove.visible){
     const p=path(t)-court,z=11.45-p*1.61
     camera.position.set(.13*Math.sin(p*1.3),1.77-.061*p,z)
     camera.lookAt(0,camera.position.y+.92,z-10)
     camera.fov=portrait?Math.max(57,2*Math.atan(.361/aspect)*180/Math.PI):39
   }else if(archive.root.visible){
     const i=n-hall,j=Math.min(stations.length-1,Math.max(0,i+Math.sign(t-n)))
     const x=stride*T.MathUtils.lerp(stations[i],stations[j],Math.abs(path(t)-n))
     const arc=Math.sin((t-n)*Math.PI)**2
     north.root.position.x=x-1.37
     archive.track(x)
     const offset=portrait?0:Math.min(1,aspect/1.65)
     const distance=portrait?15:10.45+arc*1.66
     camera.position.set(x+3.52*offset,2.55+arc*.37,distance)
     camera.lookAt(x+2.61*offset,portrait?1.04:2.97,0)
     camera.fov=portrait?47:36
   }else{
     relief.track(path(t)-water,camera,aspect)
   }
   camera.updateProjectionMatrix()
   return true
 }
}
