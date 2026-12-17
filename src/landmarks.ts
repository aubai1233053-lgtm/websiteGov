import * as T from 'three'
import {masonry,gold,pi} from './stage'
import {bronze} from './palace'

type Finish=T.Material
export function landmark(index:number,teal:Finish,sand:Finish,brick:Finish,lamp:Finish){
 const b=masonry(),tau=2*pi
 const drum=(m:Finish,x:number,z:number,y:number,r:number,h:number,n=32)=>
   b.cylinder(m,x,y+h/2,z,r,r,h,n)
 const sphere=(m:Finish,x:number,y:number,z:number,w:number,h=w,d=w)=>
   b.add(new T.SphereGeometry(1,20,12).scale(w,h,d),m,x,y,z)
 const trim=(m:Finish,y:number,r:number,w=.014)=>
   b.add(new T.TorusGeometry(r,w,6,48).rotateX(pi/2),m,0,y,0)
 const around=(n:number,fn:(a:number,x:number,z:number,k:number)=>void)=>{
   for(let k=0;k<n;k++){
     const a=k*tau/n
     fn(a,Math.sin(a),Math.cos(a),k)
   }
 }
 // Inlaid stone foundation shared by the eight architectural miniatures.
 drum(bronze,0,0,-.04,.493,.16,16)
 drum(gold,0,0,.12,.49,.037,16)
 drum(brick,0,0,.157,.456,.038,16)
 trim(gold,.196,.418,.009)
 if(index===0){
   // Innovation — a brass armillary sphere on an observatory.
   drum(teal,0,0,.19,.33,.24,12)
   around(12,(_,x,z)=>drum(sand,.337*x,.337*z,.19,.025,.25,8))
   drum(gold,0,0,.43,.385,.045)
   drum(bronze,0,0,.475,.29,.07)
   for(const [tilt,turn,r] of [[.26,0,.39],[1.15,.7,.35],[-.87,-.72,.31]]){
     b.add(new T.TorusGeometry(r,.023,8,56).rotateX(tilt).rotateY(turn),gold,0,.91,0)
   }
   drum(gold,0,0,.5,.017,.85)
   sphere(lamp,0,.91,0,.145)
   sphere(gold,0,1.36,0,.045)
 }else if(index===1){
   // Capital growth — rising stacks of minted gold.
   for(let k=0;k<3;k++){
     const x=(k-1)*.282,z=.13-k*.132,n=4+k*4
     drum(bronze,x,z,.19,.165,n*.092)
     for(let j=0;j<n;j++){
       drum(gold,x,z,.196+j*.092,.187,.073,24)
       drum(sand,x,z,.25+j*.092,.188,.014,24)
     }
     drum(teal,x,z,.19+n*.092,.137,.016)
     drum(gold,x,z,.206+n*.092,.084,.013,8)
   }
 }else if(index===2){
   // Employment — workshop sheds and a toothed flywheel.
   for(let k=-1;k<=1;k++){
     b.box(brick,.25*k,.355,0,.247,.34,.64)
     b.add(new T.BoxGeometry(.29,.044,.66).rotateZ(.42),teal,k*.25,.562,0)
     for(let s=-1;s<=1;s++)b.box(lamp,k*.25+s*.065,.36,.322,.036,.158,.01)
   }
   for(const x of [-.26,-.12]){
     drum(sand,x,-.225,.52,.057,.51)
     drum(gold,x,-.225,1,.072,.054)
   }
   const wheel=(g:T.BufferGeometry,m:Finish)=>b.add(g.rotateX(-.38),m,.08,.854,.087)
   wheel(new T.TorusGeometry(.248,.065,10,48),gold)
   around(12,(a,x,z,k)=>{
     wheel(new T.BoxGeometry(.085,.101,.102).translate(0,.326,0).rotateZ(a),gold)
     if(k%2===0)wheel(new T.BoxGeometry(.038,.24,.057).translate(0,.121,0).rotateZ(a),sand)
   })
   wheel(new T.CylinderGeometry(.084,.084,.144,16).rotateX(pi/2),teal)
 }else if(index===3){
   // Adaptability — a twisting tower with rotating terraces.
   for(let k=0;k<11;k++){
     const w=.61-.019*k,y=.19+.096*k
     b.add(new T.BoxGeometry(w,.08,w).rotateY(.18*k),teal,0,y+.04,0)
     b.add(new T.BoxGeometry(w+.068,.028,w+.068).rotateY(.18*k),gold,0,y+.082,0)
   }
   drum(sand,0,0,1.247,.17,.051,8)
   sphere(teal,0,1.295,0,.143,.117,.143)
 }else if(index===4){
   // Governance — a symmetrical council chamber and colonnade.
   for(let k=0;k<3;k++)b.box(sand,0,.21+k*.045,0,.84-.044*k,.045,.65-.04*k)
   b.box(teal,0,.532,-.035,.62,.426,.352)
   for(const z of [-.245,.245])for(let k=-2;k<=2;k++){
     drum(sand,k*.148,z,.32,.041,.42,12)
     drum(gold,k*.148,z,.688,.059,.062,12)
   }
   b.box(gold,0,.769,0,.82,.066,.632)
   const front=new T.Shape()
   front.moveTo(-.41,0);front.lineTo(.41,0);front.lineTo(0,.222);front.closePath()
   b.add(new T.ExtrudeGeometry(front,{depth:.63,bevelEnabled:false}),sand,0,.8,-.315)
   for(const s of [-1,1])b.add(new T.BoxGeometry(.5,.043,.684).rotateZ(s*-.5),teal,s*.204,.929,0)
   sphere(gold,0,.884,.32,.068,.068,.015)
 }else if(index===5){
   // Community — six linked halls around a shared illuminated court.
   around(6,(a,x,z,k)=>{
     const h=.25+.21*(1-z)/2
     drum(sand,.32*x,.32*z,.19,.143,h,12)
     drum(gold,.32*x,.32*z,.19+h,.156,.039)
     sphere(k%2?teal:brick,.32*x,.23+h,.32*z,.144,.17,.144)
     b.add(new T.BoxGeometry(.062,.164,.012).rotateY(a),bronze,.46*x,.28,.46*z)
   })
   drum(teal,0,0,.19,.16,.108)
   trim(gold,.305,.155)
   sphere(lamp,0,.41,0,.082)
 }else if(index===6){
   // Digital transformation — a luminous processor and vertical data buses.
   const cyan=new T.MeshBasicMaterial({color:0x75f7ff})
   b.box(bronze,0,.648,0,.49,.91,.49)
   for(let side=0;side<4;side++){
     const face=(m:Finish,x:number,y:number,z:number,w:number,h:number,d:number)=>
       b.add(new T.BoxGeometry(w,h,d).translate(x,y,z).rotateY(side*pi/2),m,0,0,0)
     for(let k=-2;k<=2;k++){
       const h=.45+.18*((k+side+2)%3)
       face(teal,k*.093,.65,.257,.074,.89,.031)
       face(cyan,k*.093,.2+h/2,.276,.014,h,.01)
       face(cyan,k*.093,.2+h,.278,.048,.045,.011)
       face(gold,k*.093,1.112,.298,.038,.048,.109)
     }
   }
   b.box(gold,0,1.124,0,.55,.07,.55)
   b.box(teal,0,1.187,0,.434,.062,.434)
   b.box(cyan,0,1.232,0,.267,.04,.267)
 }else{
   // Sustainability — a terraced garden with a spreading tree canopy.
   const green=new T.MeshStandardMaterial({color:0x48a657,roughness:.65})
   for(let k=0;k<3;k++){
     drum(sand,0,0,.19+.105*k,.41-.072*k,.075,12)
     drum(green,0,0,.265+.105*k,.413-.072*k,.038,12)
   }
   b.cylinder(bronze,0,.735,0,.048,.092,.52,10)
   around(9,(a,x,z,k)=>{
     const h=.82+.081*(k%3)
     b.add(new T.CylinderGeometry(.018,.04,.36,8).rotateX(.81).rotateY(a),bronze,.13*x,h-.084,.13*z)
     sphere(k%3?green:teal,.263*x,h+.103,.263*z,.204,.174,.208)
   })
   sphere(green,0,1.182,0,.278,.218,.278)
 }
 const model=b.finish()
 model.rotation.y=.42+(index+1)*.167-.18
 return model
}
