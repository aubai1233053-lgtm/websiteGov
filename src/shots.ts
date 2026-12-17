import {brush} from './finishes'
import {gold} from './stage'
import {bronze} from './palace'
import * as T from 'three'
import {protocol} from './protocol'
import {journey,end} from './journey'
import {haze} from './haze'
import {court} from './court'
import {lights} from './lighting'
import {pavement} from './floor'
import {prize} from './prize'
import {closingCourt} from './recognition'
import {opening} from './opening'

const blend=T.MathUtils.lerp
export const ease=(p:number,a=0,b=1)=>T.MathUtils.smootherstep(p,a,b)
export async function assemble(scene:T.Scene,camera:T.PerspectiveCamera){
 const noise=await new T.TextureLoader().loadAsync('/basalt.jpg')
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.anisotropy=4
 brush(gold,noise);brush(bronze,noise)
 const rig=lights(scene),courtSet=court(noise), ground=pavement(noise)
 const [official,award,chapters]=await Promise.all([protocol(scene),prize(noise),journey(scene,camera,noise)])
 const mist=haze()
 scene.add(mist)
 scene.background=new T.Color(0x071426)
 const closing=closingCourt(noise),intro=opening()
 scene.add(courtSet.root,ground.floor,award.group,closing.root,intro.root)
 return (time:number,aspect:number,pulse:number,passage?:{door:number,progress:number})=>{
   const away=chapters(time,aspect,passage)
   intro.root.visible=!away&&time<end-.5
   if(intro.root.visible)intro.set(time)
   closing.root.visible=!away&&time>=end-.5
   courtSet.root.visible=ground.floor.visible=mist.visible=!away
   scene.environmentIntensity=away?.285:1
   rig.key.intensity=away?.45:1.65
   rig.edge.intensity=away?.41:1.8
   if(away){
     official(1,0,0)
     award.group.visible=false
     rig.back.intensity=rig.fill.intensity=0
     rig.key.position.x=-4
     return
   }
   const returning=time>=end-.5
   const home=(time-end+.5)*2
   if(returning)closing.pose(ease(home,.04,.72))
   if(returning)time=2.43+.57*home
   const gate=ease(time,.19,.92)
   const hero=ease(time,1.07,1.18)
   const macro=ease(time,1.17,1.615)
   const finish=ease(time,2.4,2.97)
   const lift=ease(time,2.02,2.46)-ease(time,2.51,2.99)
   let zoom=blend(24,11.6,gate),h=blend(2.36,2.22,gate),aim=blend(2.48,2.77,gate)
   let fov=blend(36,38,gate),angle=0,dx=0
   if(time>=1.105){
     zoom=blend(2.04,9,macro)-lift*6.2+finish*2.25
     h=blend(4.48,2.85,macro)+lift*12.6+finish*.17
     aim=blend(4.17,2.46,macro)-lift*2.31+finish*.08
     angle=(1-macro)*.29+lift*.12
     dx=finish*(aspect<1.1?0:2.48)
     fov=34+finish*2+lift*5
     if(!returning){
       zoom+=1.36*macro*(1-lift)
       aim+=.029*macro*(1-lift)
     }
     if(aspect<1.1){aim+=finish*1.96;zoom+=finish*5}
   }
   if(aspect<1.1)fov+=Math.min(28,(1.1-aspect)*38)*(1-hero*.64)
   if(aspect<=1.1)aim+=(1-gate)*4.7
   camera.position.set(dx+zoom*Math.sin(angle),h,zoom*Math.cos(angle))
   camera.fov=fov
   camera.lookAt(dx,aim,0)
   if(returning&&aspect>1.1){
     camera.fov+=finish*Math.max(0,1.77-aspect)*23
     camera.setViewOffset(aspect,1,.069*finish*Math.min(1,aspect/1.75),0,aspect,1)
   }
   camera.updateProjectionMatrix()
   courtSet.gate.visible=time<.47
   courtSet.hall.visible=time>=.47
   courtSet.sweep.value=pulse
   const wings=ease(time,2.31,2.58)
   courtSet.hall.position.x=aspect<1.1?0:2.48*wings
   courtSet.hall.scale.x=1.16+wings*.37
   mist.position.x=courtSet.hall.position.x
   courtSet.gate.scale.x=1.31
   mist.scale.x=time<.47?courtSet.gate.scale.x:courtSet.hall.scale.x
   mist.children.forEach(p=>p.visible=(p.position.z>10)===(time<.47))
   courtSet.drama.value=hero*(1-finish*.25)
   award.group.visible=time>=1.105
   award.setPhase(returning?.14+.86*ease(home,.018,.853):T.MathUtils.clamp(time-1,0,1),returning)
   rig.fill.intensity=3+4*Math.sin(macro*Math.PI)
   rig.key.position.x=-4+Math.sin(macro*Math.PI)*3
   rig.back.intensity=78+lift*85
   ground.uniforms.palace.value=gate
   ground.uniforms.closing.value=Math.min(1,lift+finish)
   ground.uniforms.reveal.value=returning?lift:0
   official(time,pulse*.19,returning?lift:0)
 }
}
