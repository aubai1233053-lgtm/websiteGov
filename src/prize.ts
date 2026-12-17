import {handheld} from './device'
import {stone} from './stage'
import {brush as finishTrim} from './finishes'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import cues from './cues.json'
import {formation} from './formation'

export async function prize(noise:T.Texture){
 const loader=new GLTFLoader()
 const {scene:model}=await (handheld&&import.meta.env.VITE_PUBLIC
   ?loader.loadAsync('/palm-mobile.glb').catch(()=>loader.loadAsync('/palm.glb'))
   :loader.loadAsync('/palm.glb'))
 const group=new T.Group()
 const marble=stone(noise,0x1d293b)
 marble.roughness=.33;marble.metalness=.42
 const trim=new T.MeshStandardMaterial({color:0xc59250,roughness:.3,metalness:.91})
 finishTrim(trim,noise)
 for(let [y,r,R,h,m] of [[0,1.84,1.89,.055,0],[.055,1.82,1.84,.021,1],[.076,1.71,1.78,.063,0],[.139,1.68,1.71,.012,1],[.151,1.62,1.66,.092,0],[.243,1.61,1.62,.008,1],[.251,1.59,1.61,.043,0]]){
   const ring=new T.Mesh(new T.CylinderGeometry(r,R,h,160),m?trim:marble)
   ring.position.y=y+h/2
   group.add(ring)
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(2.1,1.9),new T.ShaderMaterial({
  uniforms:{strength:{value:1}},
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float strength;varying vec2 st;void main(){vec2 q=max(abs(st-.5)-vec2(.28,.24),0.);gl_FragColor=vec4(.001,.001,.002,.94*strength*exp(-length(q)*15.));}'
 }))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.295
 group.add(shadow)
 model.position.y=.295;group.add(model)
 await document.fonts.load('700 100px Amiri','الوطني')
 const ctx=document.createElement('canvas').getContext('2d')!
 ctx.canvas.width=1024;ctx.canvas.height=434
 const brush=ctx.createLinearGradient(0,0,1024,350)
 for(const [v,col] of [[0,'#bb8643'],[.37,'#ffe4a3'],[.65,'#e3b86e'],[1,'#b87e38']] as const)brush.addColorStop(v,col)
 ctx.fillStyle=brush;ctx.fillRect(0,0,1024,434)
 ctx.strokeStyle='#88602a';ctx.lineWidth=5;ctx.strokeRect(17,17,990,400)
 ctx.lineWidth=2;ctx.strokeRect(26,26,972,382)
 ctx.shadowColor='#fff4c1';ctx.shadowOffsetY=3;ctx.shadowBlur=1
 ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle='#251600'
 ctx.font='700 122px Amiri';ctx.fillText(cues[1].lines![0],512,192)
 ctx.font='700 116px Amiri';ctx.fillText(cues[1].lines![3],512,350)
 const label=new T.CanvasTexture(ctx.canvas)
 label.colorSpace=T.SRGBColorSpace
 const badge=new T.Mesh(new T.BoxGeometry(.85,.361,.012),new T.MeshStandardMaterial({map:label,bumpMap:label,bumpScale:.002,roughness:.38,metalness:.48}))
 badge.rotation.x=-.227;badge.position.set(.04,.589,.462);group.add(badge)
 const {points,phase,returning}=formation(model,badge)
 group.add(points)
 function setPhase(t:number,final=false){
   returning.value=+final
   phase.value=t
   points.visible=t<.96
   model.visible=badge.visible=t>.55
   shadow.material.uniforms.strength.value=T.MathUtils.smoothstep(t,.57,.65)
   shadow.visible=t>.57
 }
 return {group,setPhase}
}
