import {handheld} from './device'
import * as T from 'three'
import atlas from './atlas.json'
import {masonry,seeded,halo,worldVertex,finishColor,flat,pi} from './stage'

// The R channel cuts the terrain to the border. G/B are independent water and bank masks.
function engraving(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=handheld?1024:2048
 const c=canvas.getContext('2d')!
 if(handheld)c.scale(.5,.5)
 c.fillStyle='black';c.fillRect(0,0,2048,2048)
 c.translate(1024,1024);c.scale(204.8,204.8)
 c.lineCap=c.lineJoin='round'
 const trace=(a:number[][])=>{
   c.beginPath()
   for(const [x,z] of a)c.lineTo(x,z)
 }
 trace(atlas.border);c.closePath()
 c.fillStyle='red';c.fill()
 c.globalCompositeOperation='lighter'
 const stroke=(w:number,color:string)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 stroke(.046,'#780000')
 for(const a of [atlas.tigris,atlas.euphrates,atlas.outlet]){
   trace(a)
   for(let j=10;j>=1;j--)stroke(.062+j*j*.009,'#00000b')
   stroke(.084,'#005000');stroke(.056,'#00ae00')
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 return map
}
function hill(x:number,z:number){
 const ramp=T.MathUtils.smoothstep(x-z*.89,-.4,4.2)
 let h=0
 for(let j=0;j<5;j++){
   const u=x*2.1+Math.sin(z*1.9),v=z*1.7+.51*Math.sin(x*2.9)
   h+=Math.pow(1-Math.abs(Math.sin(u+v*.5)*Math.cos(v)),3)*.46**j
   x=u*.82-v*.58;z=v*.82+u*.58
 }
 return (.024+.25*ramp)*h
}
export function rivers(noise:T.Texture){
 const root=new T.Group(),m=masonry(),random=seeded(91)
 const face=new T.PlaneGeometry(10,10,300,300).rotateX(-pi/2)
 const pos=face.attributes.position
 for(let j=0;j<pos.count;j++)pos.setY(j,hill(pos.getX(j),pos.getZ(j)))
 face.computeVertexNormals()
 const head={value:new T.Vector2()},tail={value:new T.Vector2()},sweep={value:0}
 // Encode distance along each winding channel independently of latitude.
 const paths=[atlas.tigris,atlas.euphrates].map(a=>{
   const path=new T.CatmullRomCurve3([...a,...atlas.outlet.slice(1)].map(([x,z])=>new T.Vector3(x,0,z)))
   path.arcLengthDivisions=1500
   return path
 })
 const progress=document.createElement('canvas')
 progress.width=progress.height=1024
 const pen=progress.getContext('2d')!
 pen.translate(512,512);pen.scale(102.4,102.4);pen.lineCap='round';pen.lineWidth=.26
 for(const path of paths){
   const points=path.getSpacedPoints(450)
   for(let j=1;j<points.length;j++){
     pen.beginPath();pen.moveTo(points[j-1].x,points[j-1].z);pen.lineTo(points[j].x,points[j].z)
     pen.strokeStyle='rgb('+Math.round(j*255/450)+',0,0)';pen.stroke()
   }
 }
 const journey={value:0}
 const terrain=new T.Mesh(face,new T.ShaderMaterial({
   uniforms:{grain:{value:noise},ink:{value:engraving()},distanceMap:{value:new T.CanvasTexture(progress)},journey,head,tail,sweep},
   vertexShader:'varying vec3 nn;'+worldVertex.replace('wp=','nn=normal;wp='),
   fragmentShader:`
   varying vec3 wp,nn;
   uniform sampler2D ink,grain,distanceMap;
   uniform float journey;
   uniform vec2 head,tail;
   uniform float sweep;
   void main(){
     vec2 p=wp.xz;
     vec3 mask=texture2D(ink,vec2(.5)+p*vec2(.1,-.1)).rgb;
     if(mask.r<.42)discard;
     float g=texture2D(grain,p*.4).r;
     float k=max(0.,dot(normalize(nn),normalize(vec3(-.65,.57,-.6))));
     vec3 gold=vec3(1.,.51,.14);
     float strata=wp.y*27.+g*.25;
     float edge=1.-smoothstep(.013,.04+fwidth(strata),abs(fract(strata)-.5));
     vec3 col=vec3(.008,.038,.06)+vec3(.076,.23,.28)*k*k;
     col+=gold*.46*pow(k,6.)*smoothstep(.09,.29,wp.y);
     col+=vec3(.12,.29,.3)*edge*.24;
     col*=.43+g*.88;
     float f=min(length(p-head),length(p-tail));
     float hot=exp(-f*2.3);
     float pulse=pow(.5+.5*cos(6.*(p.y+.46*p.x)-sweep*4.),5.);
     col+=vec3(.005,.46,.59)*pow(mask.b,2.)*(.62+hot);
     float along=texture2D(distanceMap,vec2(.5)+p*vec2(.1,-.1)).r;
     float passed=1.-smoothstep(journey-.016,journey+.016,along);
     vec3 water=mix(vec3(.045,.98,1.32),vec3(2.4,1.06,.19),passed);
     col+=mask.g*water*(1.+pulse*.51);
     col+=gold*(.32+mask.g*5.)*hot;
     col+=gold*1.68*(1.-smoothstep(.035,.054,abs(mask.g-.31)));
     `+finishColor
 }))
 root.add(terrain)
 const shape=new T.Shape(atlas.border.map(([x,z])=>new T.Vector2(x,-z)))
 const relief=new T.ExtrudeGeometry(shape,{depth:.245,bevelEnabled:false}).rotateX(-pi/2)
 m.add(relief,flat(0x59412a),0,-.25,0)
 const rim=flat(0xffcf76),dark=flat(0x815331),light=flat(0xfff4bb)
 // Join the contoured lip to the solid brass edge.
 const skirt:number[]=[]
 for(let j=1;j<atlas.border.length;j++){
   const [x,z]=atlas.border[j-1],[u,v]=atlas.border[j]
   const a=hill(x,z),b=hill(u,v)
   skirt.push(x,a,z,x,-.01,z,u,b,v,u,b,v,x,-.01,z,u,-.01,v)
 }
 const wall=new T.BufferGeometry()
 wall.setAttribute('position',new T.Float32BufferAttribute(skirt,3))
 root.add(new T.Mesh(wall,new T.MeshBasicMaterial({color:0x936432,side:T.DoubleSide})))
 const border=atlas.border.map(([x,z])=>new T.Vector3(x,0,z))
 for(const [y,r,mat] of [[-.227,.016,dark],[-.166,.009,rim],[0,.022,rim]] as const){
   const loop=border.slice(0,-1).map(v=>new T.Vector3(v.x,y===0?hill(v.x,v.z)+.019:y,v.z))
   m.add(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),1600,r,5,true),mat,0,0,0)
 }
 const ring=flat(0x876844),fine=flat(0x385566)
 for(const r of [4.81,4.85,5.09,5.15,5.66,7.8,9.9]){
   m.add(new T.TorusGeometry(r,r===5.09?.013:.006,5,256).rotateX(pi/2),r<5.2?ring:fine,0,-.34,0)
 }
 for(let i=0;i<360;i++){
   const h=i%15===0?.2:i%5===0?.13:.053
   m.add(new T.BoxGeometry(.012,.011,h).translate(0,0,5.07-h/2).rotateY(i*pi/180),i%5===0?rim:ring,0,-.335,0)
   if(i%45===0)m.add(new T.OctahedronGeometry(.1).scale(.8,.48,2).translate(0,0,5.39).rotateY(i*pi/180),rim,0,-.31,0)
 }
 const ground=new T.PlaneGeometry(64,48).rotateX(-pi/2)
 root.add(new T.Mesh(ground.translate(0,-.38,0),new T.ShaderMaterial({
   uniforms:{grain:{value:noise}},vertexShader:worldVertex,fragmentShader:`
   varying vec3 wp;
   uniform sampler2D grain;
   void main(){
     vec2 p=wp.xz;
     float g=texture2D(grain,p*.098).r;
     float line=length(p)*3.+sin(p.x*1.4+p.y)*.44+g*.41;
     float r=exp(-abs(length(p)-4.5)*.65);
     vec3 col=vec3(.004,.012,.026)+vec3(.012,.055,.079)*r*(.28+g);
     col+=vec3(.025,.05,.06)*r*(1.-smoothstep(.0,.11,abs(fract(line)-.5)));
     `+finishColor
 })))
 const curves=paths.map(path=>{
   for(let j=0;j<1050;j++){
     const v=path.getPointAt(random()),r=.045+.64*random()**3,angle=2*pi*random()
     const x=v.x+r*Math.cos(angle),z=v.z+r*Math.sin(angle)
     if(v.x>3.38||v.z>3.04)continue 
     m.add(new T.OctahedronGeometry(.006+.016*random()**3),j%3?rim:light,x,hill(x,z)+.018,z)
   }
   return path
 })
 root.add(m.finish())
 const lights=curves.map(()=>[halo(root,0,0,0,1.64,1.64,.89),halo(root,0,0,0,.42,.42,1,0xfff3bf)])
 return {root,track:(p:number,camera:T.PerspectiveCamera,aspect:number)=>{
   const u=T.MathUtils.clamp(p/11,0,1)
   const close=T.MathUtils.smootherstep(p,0,2)*(1-T.MathUtils.smootherstep(p,9,11))
   sweep.value=p
   journey.value=u
   curves.forEach((curve,i)=>{
     const v=curve.getPointAt(.011+.975*u)
     ;(i?tail:head).value.set(v.x,v.z)
     for(const lamp of lights[i]){
       lamp.position.set(v.x,hill(v.x,v.z)+.105,v.z)
       lamp.material.opacity=.16+.75*T.MathUtils.smootherstep(p,0,1)
     }
   })
   const narrow=aspect<1.1,scale=Math.min(1,aspect/1.78)
   const h=(11.67-close*1.54)/(narrow?aspect*.74:scale)
   const focus=new T.Vector3((head.value.x+tail.value.x)*.22*close,0,(head.value.y+tail.value.y)*.34*close)
   const tilt=.34+.16*close,dist=h/(2*Math.tan(.26))
   camera.position.copy(focus).add(new T.Vector3(0,dist*Math.cos(tilt),dist*Math.sin(tilt)))
   camera.lookAt(focus)
   camera.fov=.52*180/pi
   camera.setViewOffset(aspect,1,narrow?0:.415*scale,narrow?-.146:0,aspect,1)
 }}
}
