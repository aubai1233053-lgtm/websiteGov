import {handheld} from './device'
import * as T from 'three'
import {masonry,stone,fire,gold,halo,pi,worldVertex,finishColor} from './stage'
import {Font, type FontData} from 'three/addons/loaders/FontLoader.js'
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js'
import numerals from './numerals.json'
const digits=new Font(numerals as unknown as FontData)
import cues from './cues.json'
import {bloom} from './palace'

export const stride=12
export const stations=cues.filter(c=>c.room==='gallery').map((c,i,a)=>a.findIndex(p=>c.year?p.year===c.year:p.id===c.id))
 .map((v,i,a)=>new Set(a.slice(0,i+1)).size-1)

function coin(year:string,index:number){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=handheld?512:1024
 const c=canvas.getContext('2d')!
 if(handheld)c.scale(.5,.5)
 c.translate(512,512)
 const ground=c.createRadialGradient(-86,-185,28,0,0,578)
 ground.addColorStop(0,['#105457','#173c62','#5b3131'][index%3]);ground.addColorStop(1,'#050e18')
 c.fillStyle=ground;c.fillRect(-512,-512,1024,1024)
 const shine=c.createLinearGradient(-320,-388,270,458)
 for(const [t,h] of [[0,'#805632'],[.22,'#e3ab5f'],[.36,'#855129'],[.55,'#ffe6a5'],[.77,'#a36835'],[1,'#facd76']] as const)shine.addColorStop(t,h)
 c.fillStyle=c.strokeStyle=shine
 for(let r of [487,454,447,367,352,348]){
   c.lineWidth=r===447?6:2
   c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke()
 }
 for(let j=0;j<72;j++){
   c.rotate(pi/36)
   c.beginPath();c.moveTo(0,375);c.lineTo(11,406);c.lineTo(0,438);c.lineTo(-11,406);c.closePath()
   if(j%3===0)c.fill();else c.stroke()
   c.fillRect(-1,462,2,16)
 }
 for(let y of year?[-202,202]:[]){
   c.save();c.translate(0,y)
   for(let i=0;i<12;i++){
     c.rotate(pi/6)
     c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(16,26,0,52);c.quadraticCurveTo(-16,26,0,8);c.fill()
   }
   c.restore()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const face=new T.Mesh(new T.CircleGeometry(1.235,96),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.024,roughness:.47,metalness:.48,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.29}))
 if(year){
   const type=new TextGeometry(year,{font:digits,size:.465,depth:.047,curveSegments:9,bevelSegments:3,bevelSize:.006,bevelThickness:.008})
   type.center()
   const raised=new T.Mesh(type,new T.MeshStandardMaterial({color:0xf8c479,roughness:.31,metalness:.78,emissive:0xffae57,emissiveIntensity:.43,transparent:true}))
   raised.position.z=.035
   face.add(raised)
 }
 return face
}

export async function gallery(noise:T.Texture){
 await document.fonts.load('700 296px Amiri','٢٠٢٦')
 const root=new T.Group(),m=masonry(),obsidian=stone(noise,0x080e19),basalt=stone(noise,0x182636)
 const bronze=new T.MeshStandardMaterial({color:0x724220,roughness:.5,metalness:.78})
 const panel=new T.ShaderMaterial({vertexShader:worldVertex,uniforms:{grain:{value:noise}},fragmentShader:`
 varying vec3 wp;
 uniform sampler2D grain;
 void main(){
   vec2 p=wp.xy;
   float x=mod(p.x+6.,12.)-6.;
   float n=texture2D(grain,p*.22).r-.5;
   float s=abs(x);
   float rim=exp(-abs(s-1.83)*2.7);
   vec3 col=vec3(.008,.019,.036)+vec3(.024,.05,.076)*smoothstep(1.,8.,p.y);
   float shadow=1.-smoothstep(1.96,4.67,s);
   float shaft=mod(p.x-.54*p.y+6.,12.)-6.;
   col+=vec3(.044,.076,.106)*exp(-abs(shaft)*1.6)*smoothstep(.5,6.,p.y);
   col+=vec3(.65,.246,.048)*rim*(.19+exp(-abs(p.y-1.)));
   col*=.82+n*.68+.045*sin(p.x*9.);
   col+=vec3(.058,.025,.008)*shadow*exp(-abs(p.y-1.)*.78);
   vec2 joint=abs(fract(p/vec2(1.42,.68)+.5)-.5);
   col*=.69+.31*smoothstep(.0,.008,min(joint.x,joint.y));
   `+finishColor})
 m.box(panel,0,5,-1.95,12,11,.35)
 m.box(obsidian,0,.01,.02,12,.28,6)
 m.box(gold,0,.56,-1.27,12,.026,.032)
 m.box(bronze,0,.72,-1.59,12,.06,.11)
 m.box(bronze,0,.86,-1.59,12,.017,.11)
 for(let j=0;j<3;j++){
   m.box(basalt,0,.17+j*.125,.09-j*.47,12,.135,3,.018)
   m.box(bronze,0,.21+j*.125,1.595-j*.47,12,.026,.032)
 }
 m.box(obsidian,0,4,-.81,3.64,8,1.71,.06)
 m.box(basalt,0,4,.03,2.98,7.7,.36,.055)
 for(let s of [-1,1]){
   m.box(fire,s*1.885,4,-1.495,.036,7.65,.06)
   for(let j=0;j<7;j++){
     const x=s*(1.53+j*.048)
     m.cylinder(j===0||j===6?gold:bronze,x,4,.065,.036,.036,7.9,10)
   }
   for(let x of [1.405,1.358])m.box(gold,s*x,4,.227,.015,7.8,.022)
   for(let q=0;q<6;q++){
     const x=s*(2.04+.118*q)
     m.box(obsidian,x,4,-1.55,.075,8,.35)
   }
   m.box(gold,s*1.93,.54,-.54,.36,.052,1.56,.015)
   m.box(fire,s*1.93,.57,-.42,.094,.022,1.1)
 }
 for(let j=0;j<5;j++){
   const w=3.88-j*.164
   m.box(j===2?bronze:obsidian,0,.57+j*.121,-.285,w,.13,1.58-j*.091,.027)
 }
 for(let y of [1.175,1.248,5.16,5.23,5.48])m.box(gold,0,y,.238,2.81,.019,.025)
 for(let j=-10;j<=10;j++){
   const x=.12*j
   for(let s of [-1,1]){
     const len=.36+Math.pow(Math.abs(j)/10,3)*.75+(s===1?2.24:0)
     m.box(bronze,x,s===1?7.8-len/2:1.29+len/2,.22,.043,len,.041)
   }
 }
 m.add(new T.CylinderGeometry(1.339,1.339,.193,96).rotateX(pi/2),obsidian,0,3.21,.278)
 for(let [r,w] of [[1.32,.021],[1.278,.01],[1.25,.029]])m.add(new T.TorusGeometry(r,w,10,96),gold,0,3.21,.39)
 for(let i=0;i<48;i++)m.add(new T.BoxGeometry(.028,.068,.025).translate(0,1.292,0).rotateZ(i*pi/24),bronze,0,3.21,.413)
 const pier=m.finish(),seen=new Set<number>()
 const frames:T.Group[]=[]
 cues.filter(c=>c.room==='gallery').forEach((c,i)=>{
   const j=stations[i]
   if(seen.has(j))return
   seen.add(j)
   const frame=pier.clone(),face=coin(c.year||'',j)
   const trim=masonry()
   // Mark the distance travelled through the archive on a chased outer dial.
   for(let k=0;k<=Math.max(...stations);k++){
     const a=(k/Math.max(...stations)-.5)*pi*.79
     const x=1.416*Math.sin(a),y=3.21+1.416*Math.cos(a)
     trim.add(new T.TorusGeometry(.057,.01,6,20),gold,x,y,.431)
     trim.add(new T.OctahedronGeometry(k===j?.081:.038),k<=j?fire:bronze,x,y,.448)
   }
   trim.add(new T.TorusGeometry(1.416,.008,6,96,pi*.79).rotateZ(.105*pi),gold,0,3.21,.405)
   for(const s of [-1,1]){
     for(let k=0;k<8;k++){
       const a=.108+k*.116
       const x=s*1.388*Math.sin(a),y=3.21-1.388*Math.cos(a)
       trim.add(new T.OctahedronGeometry(1).scale(.041,.119,.041).rotateZ(-s*(1.19-a)),gold,x,y,.427)
     }
   }
   if(!c.year){
     if(c.id==='impact')bloom(trim,0,3.21,.465,.764,16)
     else for(let n=-5;n<=5;n++){
       const h=1.063-.017*n*n
       trim.add(new T.OctahedronGeometry(1).scale(.061,h*.5,.068).translate(0,h*.5,0).rotateZ(.16*n),gold,0,2.739,.466)
     }
   }
   // A skyline in shallow relief beneath the dated pier.
   for(let k=-10;k<=10;k++){
     const x=k*.111,h=.12+.21*(.5+.5*Math.sin(k*7.32+j))**2
     trim.box(obsidian,x,1.284+h*.5,.304,.101,h,.105)
     trim.box(gold,x,1.284+h,.306,.108,.016,.109)
     for(let row=.051;row<h-.02;row+=.066)trim.box(k%3?gold:fire,x,1.284+row,.364,.048,.018,.01)
   }
   trim.add(new T.SphereGeometry(.185,26,16).scale(1,1.18,1),gold,0,1.495,.388)
   trim.box(obsidian,0,1.404,.392,.39,.201,.327)
   trim.cylinder(gold,0,1.733,.388,.008,.024,.124)
   for(const s of [-1,1]){
     trim.cylinder(gold,.326*s,1.539,.414,.029,.041,.49)
     trim.cylinder(bronze,.326*s,1.811,.414,.005,.052,.103)
   }
   frame.add(trim.finish())
   face.position.set(0,3.21,.38)
   face.name='date'
   face.material.transparent=true
   frame.add(face)
   for(let s of [-1,1]){
     halo(frame,1.93*s,.71,.6,1.96,2.4,.92)
     halo(frame,1.92*s,1.67,.55,.44,4.7,.6)
     halo(frame,1.92*s,3,-1,.69,8,.38)
   }
   frame.position.x=j*stride
   frames.push(frame);root.add(frame)
 })
 for(let j of [-1,frames.length,frames.length+1]){
   const border=pier.clone();border.position.x=j*stride;root.add(border)
 }
 const pavement=new T.Mesh(new T.PlaneGeometry(204,17),new T.ShaderMaterial({
   vertexShader:worldVertex,uniforms:{grain:{value:noise}},fragmentShader:`
    varying vec3 wp;
    uniform sampler2D grain;
    void main(){
      float n=texture2D(grain,wp.xz*vec2(.2,1.4)).r-.5;
      float s=abs(mod(wp.x+6.,12.)-6.);
      vec3 col=vec3(.01,.021,.033)*(1.+n);
      col+=vec3(.7,.28,.064)*exp(-abs(s-1.94+n*.38)*3.9-wp.z*.29)*(.9+n*2.);
      float d=abs(wp.z-3.2);
      float mark=abs(fract(wp.x*2.)-.5);
      float stop=1.-smoothstep(.11,.14,abs(length(vec2(s,d))-.31));
      col+=vec3(.67,.32,.086)*(.54*stop+.48*(1.-smoothstep(.024,.065,mark))*(1.-smoothstep(.12,.16,d)));
      col+=vec3(.58,.3,.105)*(1.-smoothstep(.018,.041,d))*(.55+n);
      `+finishColor
 }))
 pavement.position.set(54,.155,7);pavement.rotation.x=-pi/2;root.add(pavement)
 const lamp=new T.PointLight(0xffbc72,14,6),wash=new T.PointLight(0xffdea7,4,3.6)
 root.add(lamp,wash)
 return {root,track:(x:number)=>{
   lamp.position.set(x-1.72,4.93,1.76)
   wash.position.set(x+.63,1.81,1.69)
   for(const frame of frames){
     frame.visible=Math.abs(frame.position.x-x)<24
     const face=frame.getObjectByName('date') as T.Mesh<T.CircleGeometry,T.MeshStandardMaterial>
     face.material.opacity=1-T.MathUtils.smoothstep(Math.abs(frame.position.x-x),stride*.23,stride*.79)
     for(const raised of face.children)(raised as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material.opacity=face.material.opacity
   }
 }}
}
