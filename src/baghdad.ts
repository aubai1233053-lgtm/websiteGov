import {contact,brush} from './finishes'
import {landmark} from './landmarks'
import * as T from 'three'
import {masonry,stone,gold,fire,halo,pi,seeded,worldVertex,finishColor} from './stage'
import {bronze,spot} from './palace'

// Ceremonial model inspired by the plan of al-Mansur's Baghdad.
// The eight lit workshop sectors are presentation cues, not historical districts.
export function bazaar(noise:T.Texture){
 const root=new T.Group(),m=masonry(),random=seeded(762),quarters:T.Group[]=[]
 const dark=stone(noise,0x111927),court=stone(noise,0x352224)
 const metal=(color:number)=>new T.MeshStandardMaterial({color,metalness:.66,roughness:.41,bumpMap:noise,bumpScale:.003})
 const brick=metal(0xb67242),sand=metal(0xe2ae6e),teal=metal(0x198078),umber=metal(0x713920)
 for(const mat of [brick,sand,teal,umber])brush(mat,noise)
 contact(root,-.27,.021,0,.79,.77)
 const water=metal(0x12515c)
 water.roughness=.245;water.bumpScale=.017
 const lamp=new T.MeshBasicMaterial({color:new T.Color(2.6,.93,.18)})
 const tau=2*pi
 const radial=(b:ReturnType<typeof masonry>,mat:T.Material,a:number,r:number,x:number,y:number,w:number,h:number,d:number)=>{
   b.add(new T.BoxGeometry(w,h,d).translate(x,0,r).rotateY(a),mat,0,y,0)
 }
 const ring=(r:number,y:number,w:number,mat:T.Material=gold)=>m.add(new T.TorusGeometry(r,w,6,200).rotateX(pi/2),mat,0,y,0)
 const table=new T.Mesh(new T.PlaneGeometry(160,160),new T.ShaderMaterial({
   uniforms:{grain:{value:noise}},vertexShader:worldVertex,fragmentShader:`
    varying vec3 wp;
    uniform sampler2D grain;
    void main(){
      vec2 p=wp.xz;
      float r=length(p);
      float n=texture2D(grain,p*.17).r-.5;
      float v=texture2D(grain,p*.029+n*.034).r-.5;
      float light=exp(-.44*abs(r-5.4));
      vec3 col=vec3(.007,.016,.035)+vec3(.025,.069,.112)*light;
      col*=1.+n*.75+v*.71;
      float river=abs(p.x-6.67-.67*sin(p.y*1.11)-.29*sin(p.y*2.57)-.41*v);
      float line=abs(fract(river*2.8+v*.71)-.5);
      col+=vec3(.17,.33,.39)*exp(-river*1.12)*(.125+.34*(1.-smoothstep(.015,.1,line)));
      col+=vec3(.41,.205,.061)*exp(-river*16.)*(.58+n);
      col*=.24+.76*smoothstep(5.09,5.54,r);
      `+finishColor}))
 table.rotation.x=-pi/2;table.position.y=-.43;root.add(table)
 for(const [r,y,h,mat] of [[5.18,-.33,.21,dark],[5.14,-.213,.026,gold],[5.05,-.161,.092,dark],[4.97,-.105,.018,gold],[4.91,-.083,.026,water],[4.56,-.062,.125,court]] as const)
   m.cylinder(mat,0,y,0,r,r+.028,h,192)
 for(const r of [4.59,4.88,4.99,5.07,5.14,5.46,5.56,6.4,6.48])ring(r,r>5.2?-.427:-.071,r<5?.015:.009)
 for(let j=0;j<180;j++)radial(m,bronze,j*tau/180,5.86,0,-.428,.014,.012,j%5?.13:.48)
 function cupola(x:number,z:number,y:number,r:number,finish:T.Material){
   m.cylinder(bronze,x,y+.1*r,z,r*1.035,r*1.08,.2*r,40)
   m.cylinder(gold,x,y+.22*r,z,r*1.07,r*1.07,.057*r,40)
   m.add(new T.SphereGeometry(r,40,20,0,tau,0,pi/2).scale(1,1.19,1),finish,x,y+.24*r,z)
   for(let j=0;j<12;j++)m.add(new T.TorusGeometry(r*1.002,.014*r,5,24,pi).scale(1,1.19,1).rotateY(j*pi/12),gold,x,y+.24*r,z)
   m.cylinder(gold,x,y+1.61*r,z,.01*r,.084*r,.46*r,12)
   m.add(new T.SphereGeometry(.064*r,10,6),sand,x,y+1.76*r,z)
 }
 function tower(a:number,r:number,h:number,w:number){
   const x=r*Math.sin(a),z=r*Math.cos(a)
   m.cylinder(brick,x,h*.5,z,w*.84,w,h,12)
   m.cylinder(gold,x,h,z,w,w,.053,12)
   m.cylinder(umber,x,h+.03,z,w*.76,w*.76,.021,12)
   for(let k=0;k<8;k++)m.add(new T.BoxGeometry(.043,.056,.042).translate(0,0,w*.8).rotateY(k*pi/4),sand,x,h+.047,z)
 }
 // Concentric fortifications. All four gates cut through each enceinte.
 for(const [r,h,w,count] of [[4.45,.34,.18,48],[3.94,.49,.25,40],[1.87,.223,.115,24]]){
   const gap=Math.asin(.257/r)
   for(let j=0;j<4;j++){
     const a=j*pi*.5
     for(const [y,height,width,mat] of [[0,h,w,brick],[h*.75,.025,w+.03,bronze],[h,.035,w+.027,gold]] as const){
       const shape=new T.Shape()
       shape.absarc(0,0,r+width/2,a+gap,a+pi/2-gap,false)
       shape.absarc(0,0,r-width/2,a+pi/2-gap,a+gap,true)
       shape.closePath()
       m.add(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:36}).rotateX(-pi/2),mat,0,y,0)
     }
     for(let k=1;k<count/4;k++)tower(a+k*tau/count,r+.036,h+.075,w*.81)
     for(let k=0;k<count*1.5;k++)radial(m,sand,a+gap+(pi/2-2*gap)*(k+.5)/(count*1.5),r,0,h+.062,.059,.079,w*.74)
     for(const s of [-1,1]){
       tower(a+s*gap,r,h+.235,w*.9)
       radial(m,gold,a,r,s*.179,h*.52,.041,h*1.04,w+.117)
     }
     m.add(new T.TorusGeometry(.177,.027,7,24,pi).translate(0,h*.99,r+w*.55).rotateY(a),gold,0,0,0)
     radial(m,brick,a,r,0,h+.21,.503,.1,w+.153)
     if(r>3){
       cupola(Math.sin(a)*r,Math.cos(a)*r,h+.26,.168,teal)
       for(const side of [-1,1]){
         radial(m,gold,a,r+.198,.215*side,.185,.038,.37,.046)
         radial(m,fire,a,r+.198,.215*side,.409,.043,.091,.046)
       }
       halo(root,Math.sin(a)*(r+.24),.312,Math.cos(a)*(r+.24),1.28,1.04,.85)
     }
   }
 }
 for(let j=0;j<4;j++){
   const a=j*pi/2
   radial(m,bronze,a,3.29,0,.012,.331,.03,3.99)
   for(let s of [-1,1]){
     radial(m,lamp,a,3.26,.148*s,.034,.02,.018,4.05)
     for(let k=0;k<11;k++){
       const r=2.07+k*.155
       radial(m,gold,a,r,.213*s,.124,.064,.24,.032)
       radial(m,k%3?brick:sand,a,r,.255*s,.24,.177,.06,.153)
       if(k%3===0)radial(m,fire,a,r,.19*s,.174,.036,.041,.047)
     }
   }
   for(let k=0;k<9;k++)radial(m,sand,a,4.59+k*.058,0,-.008*k,.38,.032,.05)
   halo(root,Math.sin(a)*3,.32,Math.cos(a)*3,1.6,1.1,.36)
 }
 // Dense courtyard houses, roof parapets and lanes radiating from the centre.
 for(let j=0;j<8;j++){
   const b=masonry(),axis=(j+.5)*pi/4
   const cx=2.88*Math.sin(axis),cz=2.88*Math.cos(axis)
   const hall=landmark(j,teal,sand,brick,lamp)
   hall.position.set(cx,0,cz)
   contact(hall,0,.003,0,.52)
   quarters.push(hall);root.add(hall)
   for(let band=0;band<4;band++){
     const r=2.21+band*.435,inner=.334/r,outer=.025/r
     const start=j*pi/4+(j%2?outer:inner),span=pi/4-inner-outer
     const n=Math.floor(span*r/.189)
     for(let k=0;k<n;k++){
       const a=start+(k+.5)*span/n,w=span*r/n*.88,h=.08+.27*random()**1.41
       const mat=[brick,bronze,sand,umber][Math.floor(random()*4)]
       if(Math.abs(a-axis)*r<.59 && (band===1||band===2))continue
       radial(b,mat,a,r,0,h*.5-.03,w,h+.06,.371)
       radial(b,gold,a,r,0,h,w+.009,.019,.38)
       radial(b,mat,a,r,0,h+.012,w*.86,.016,.34)
       radial(b,court,a,r,0,h+.023,w*.47,.008,.157)
       if(random()>.55)radial(b,brick,a,r-.119,0,h+.056,w*.76,.096,.096)
       if(random()>.48)radial(b,lamp,a,r+.188,0,h*.6,.032,.049,.012)
       if(k%3===0)radial(b,lamp,a,r+.09,w*.49,h+.022,.018,.016,.074)
     }
   }
   root.add(b.finish())
 }
 // Palace of the Golden Gate and the adjoining courtyard mosque.
 m.cylinder(brick,0,.009,0,1.78,1.78,.021,128)
 for(const r of [1.55,1.64,1.73])ring(r,.022,.012)
 for(let j=0;j<48;j++){
   const a=(j+.5)*tau/48
   if(j%12===0||j%12===11)continue
   radial(m,bronze,a,1.43,0,.07,.153,.115,.26)
   radial(m,sand,a,1.43,0,.14,.161,.031,.27)
 }
 m.box(umber,-.27,.097,0,1.39,.164,1.37,.027)
 m.box(gold,-.27,.19,0,1.415,.042,1.4)
 m.box(brick,-.27,.441,0,1.15,.482,1.16,.032)
 m.box(gold,-.27,.686,0,1.2,.055,1.2)
 for(let j=0;j<4;j++){
   const a=j*pi*.5
   for(let k=-3;k<=3;k++){
     const face=(g:T.BufferGeometry,mat:T.Material)=>m.add(g.translate(k*.153,.459,.599).rotateY(a),mat,-.27,0,0)
     face(new T.BoxGeometry(.104,.225,.038),k?umber:lamp)
     face(new T.CylinderGeometry(.052,.052,.038,14).rotateX(pi/2).translate(0,.11,0),k?umber:lamp)
     face(new T.TorusGeometry(.059,.009,5,16,pi).translate(0,.11,.022),gold)
   }
   const x=-.27+.52*Math.sin(a+pi/4)*1.414,z=.52*Math.cos(a+pi/4)*1.414
   m.cylinder(sand,x,.52,z,.094,.114,.68,12)
   cupola(x,z,.856,.09,gold)
 }
 m.cylinder(sand,-.27,.815,0,.46,.49,.22,12)
 cupola(-.27,0,.922,.463,teal)
 m.box(umber,.835,.049,0,.735,.08,1.08)
 for(let s of [-1,1]){
   for(let k=-4;k<=4;k++){
     m.cylinder(sand,.835+s*.283,.197,k*.11,.023,.034,.245,8)
     m.box(sand,.835+s*.285,.362,k*.11,.134,.011,.013)
   }
   m.box(gold,.835+s*.285,.33,0,.147,.053,1.05)
   for(let k=-3;k<=3;k++)m.cylinder(sand,.835+k*.103,.197,s*.465,.023,.029,.245,8)
   m.box(gold,.835,.34,s*.465,.735,.04,.16)
   for(let k=-2;k<=2;k++)m.box(sand,.835+k*.119,.364,s*.465,.013,.011,.158)
 }
 const focus=spot(0,1,0,0,3.6),glow=halo(root,0,.55,0,2.34,1.82,.47)
 const rim=new T.Mesh(new T.TorusGeometry(.48,.012,8,80).rotateX(pi/2),lamp)
 root.add(rim)
 root.add(m.finish(),focus,spot(-4,5,3,55,13),spot(3,5,-4,56,14,0xa7e8ff),spot(0,3,0,15,6),spot(4,2,4,17,7))
 halo(root,-.27,.72,.55,2,1.8,.26)
 return {root,set:(i:number,d:number,aspect:number,c:T.PerspectiveCamera)=>{
   // The cue clock already eases i and d. Derive the entire shot from it
   // so rewinding, jumping and pausing all land on the same composition.
   const active=Math.min(1,i),a=(Math.max(1,i)-.5)*pi/4
   const transfer=Math.sin(pi*Math.max(1,i))**2
   const angle=.42+i*.167+.055*d
   quarters.forEach((q,j)=>{
     const weight=1-T.MathUtils.smoothstep(Math.abs(i-j-1),0,1)
     const size=.89+.77*weight
     q.scale.setScalar(size)
     if(weight>.5){
       rim.position.copy(q.position)
       rim.position.y=.157*size
       rim.scale.setScalar(size)
     }
   })
   rim.visible=active>.5&&transfer<.99
   const x=active*.72*Math.sin(a),z=active*.72*Math.cos(a)
   const distance=T.MathUtils.lerp(16.72,15.1-.12*d+.27*transfer,active)
   const pitch=.793+.012*active+.037*Math.sin(i*1.4)
   const radius=distance*Math.cos(pitch)
   c.position.set(x+radius*Math.sin(angle),distance*Math.sin(pitch),z+radius*Math.cos(angle))
   c.lookAt(x,-.49,z);c.fov=aspect<1.35?Math.max(56,2*Math.atan(.39/aspect)*180/pi):2*Math.atan(Math.tan(21*pi/180)*Math.max(1,1.76/aspect))*180/pi
   c.setViewOffset(aspect,1,aspect<1.35?0:Math.min(.44,aspect*.194),aspect<1.35?-.18:0,aspect,1)
   focus.position.set(2.88*Math.sin(a-.22),2.37,2.88*Math.cos(a-.22));focus.intensity=active*12
   glow.position.copy(focus.position);glow.material.opacity=.6*active
 }}
}
